import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PAY_BASE =
  process.env.XECOFLOW_PAY_URL ||
  process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL ||
  'https://xecoflow-pay-lgb7.onrender.com'

// price × 2 = tokens
const PACKAGES: Record<string, { tokens: number; amount: number }> = {
  p25:   { tokens: 50,   amount: 25 },
  p50:   { tokens: 100,  amount: 50 },
  p100:  { tokens: 200,  amount: 100 },
  p250:  { tokens: 500,  amount: 250 },
  p500:  { tokens: 1000, amount: 500 },
  p1000: { tokens: 2000, amount: 1000 },
}

function normalizeKenyanPhone(input: string): string {
  const digits = input.replace(/\D/g, '')
  if (digits.startsWith('254')) return digits
  if (digits.startsWith('0')) return '254' + digits.slice(1)
  if (digits.length === 9) return '254' + digits
  return digits
}

// Stable stringify matching payment-engine's canonicalization
function stableStringify(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj)
  }
  if (Array.isArray(obj)) {
    return '[' + obj.map(stableStringify).join(',') + ']'
  }
  const sortedKeys = Object.keys(obj as Record<string, unknown>).sort()
  const parts: string[] = []
  for (const key of sortedKeys) {
    if (key === 'signature' || key === 'x-signature') continue
    parts.push(JSON.stringify(key) + ':' + stableStringify((obj as Record<string, unknown>)[key]))
  }
  return '{' + parts.join(',') + '}'
}

async function getIdentity(req: NextRequest): Promise<{ id: string; email: string | null } | null> {
  const authUrl = process.env.AUTH_ENGINE_URL
  const session = req.cookies.get('xeco_session')?.value
  if (!authUrl || !session) return null
  const me = await fetch(`${authUrl}/v1/auth/taxflow/me`, {
    headers: { Cookie: `xeco_session=${session}` },
    cache: 'no-store',
  })
  const json = await me.json().catch(() => null)
  const id = json?.data?.merchant_id
  const email = json?.data?.email ?? null
  return me.ok && id ? { id: String(id), email } : null
}

export async function POST(req: NextRequest) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!dbUrl || !dbKey) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_CONFIGURED', message: 'Server is not configured.' } },
        { status: 500 }
      )
    }

    const ident = await getIdentity(req)
    if (!ident) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_LOGGED_IN', message: 'Please log in again.' } },
        { status: 401 }
      )
    }
    const merchantId = ident.id

    const body = await req.json().catch(() => ({}))
    const pkgKey = String(body.package ?? '')
    const pkg = PACKAGES[pkgKey]
    if (!pkg) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_PACKAGE', message: 'Choose a valid token package.' } },
        { status: 400 }
      )
    }

    const phoneRaw = String(body.phone || '').replace(/\D/g, '')
    if (phoneRaw.length < 9) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_PHONE', message: 'Enter a valid M-Pesa number.' } },
        { status: 400 }
      )
    }
    const whatsapp = normalizeKenyanPhone(phoneRaw)

    const email = String(body.email || ident.email || '').trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_EMAIL', message: 'A valid email is required for the payment receipt.' } },
        { status: 400 }
      )
    }

    const db = createClient(dbUrl, dbKey)

    // ── Fetch active API key for this merchant ──────────────────────────
    const { data: keyRow, error: keyErr } = await db
      .from('api_keys')
      .select('api_key, api_secret')
      .eq('merchant_id', Number(merchantId))
      .eq('is_active', true)
      .is('revoked_at', null)
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .eq('environment', 'production')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (keyErr || !keyRow?.api_key) {
      console.error('[topup] no active api key for merchant', merchantId, keyErr)
      return NextResponse.json(
        { success: false, error: { code: 'NO_API_KEY', message: 'Payment credentials not configured for this account.' } },
        { status: 400 }
      )
    }

    const reference = `TOK-${merchantId}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`

    const { data: created, error: createErr } = await db
      .from('service_token_topups')
      .insert([{ merchant_id: merchantId, tokens: pkg.tokens, amount_kes: pkg.amount, status: 'pending', reference }])
      .select()
      .single()

    if (createErr || !created) {
      console.error('[topup] create failed', createErr)
      return NextResponse.json(
        { success: false, error: { code: 'DB_ERROR', message: 'Could not create top-up request.' } },
        { status: 500 }
      )
    }

    // ── Prepare payload & auth headers for payment-engine ───────────────
    const payload = {
      reference,
      merchantId,
      amount: pkg.amount,
      phoneNumber: whatsapp, // normalized phone (payment-engine expects phoneNumber)
      phone: whatsapp,       // also include `phone` for compatibility
      userId: merchantId,
      idempotencyKey: reference, // min 10 chars, unique per topup
      businessShortcode: String(process.env.XECOFLOW_MPESA_SHORTCODE || ''),
    }

    const timestamp = Math.floor(Date.now() / 1000).toString()
    const nonce = crypto.randomBytes(24).toString('base64url') // 32 chars, matches [A-Za-z0-9_-]{16,128}
    const bodyString = stableStringify(payload)
    const canonicalString = `${timestamp}.${nonce}.POST./v1/kratax/tokens/initiate.${bodyString}`

    const signature = crypto
      .createHmac('sha256', keyRow.api_secret || '')
      .update(canonicalString)
      .digest('hex')

    let payRes: Response
    try {
      payRes = await fetch(`${PAY_BASE}/v1/kratax/tokens/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': keyRow.api_key,
          'x-timestamp': timestamp,
          'x-nonce': nonce,
          'x-signature': signature,
        },
        body: JSON.stringify(payload),
      })
    } catch (e) {
      console.error('[topup] pay unreachable', e)
      await db.from('service_token_topups').update({ status: 'failed' }).eq('id', created.id)
      return NextResponse.json(
        { success: false, error: { code: 'PAY_UNREACHABLE', message: 'Could not reach the payment service.' } },
        { status: 502 }
      )
    }

    const payData = await payRes.json().catch(() => ({}))
    const requestId = payData?.data?.transaction_id

    if (!payRes.ok || !payData?.success || !requestId) {
      await db.from('service_token_topups').update({ status: 'failed' }).eq('id', created.id)
      console.error('[topup] pay service rejected', payRes.status, JSON.stringify(payData).slice(0, 400))
      return NextResponse.json(
        { success: false, error: { code: 'PAY_FAILED', message: payData?.error?.message || 'Payment could not be initiated.' } },
        { status: 502 }
      )
    }

    await db
      .from('service_token_topups')
      .update({ payment_request_id: requestId })
      .eq('id', created.id)

    return NextResponse.json({
      success: true,
      reference,
      paymentRequestId: requestId,
      topupId: created.id,
      tokens: pkg.tokens,
      amount: pkg.amount,
      message: 'Check your phone and enter your M-Pesa PIN to complete the payment.',
    })
  } catch (e) {
    console.error('[api/taxflow/tokens/topup]', e)
    return NextResponse.json(
      { success: false, error: { code: 'PORTAL_ERROR', message: 'Something went wrong.' } },
      { status: 500 }
    )
  }
}