import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const API =
  process.env.XECOFLOW_PAY_URL ||
  process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL ||
  'https://xecoflow-pay.onrender.com'

const COST = 0.95
const ALLOWED = [
  'pin/fetch',
  'pin/verify',
  'pin/obligations',
  'tcc/verify',
  'itexemption/verify',
  'station/verify',
]
const FREE = new Set(['pin/fetch'])

// ─── Simple in-memory rate limiter for anonymous calls (per IP) ────
const RL_WINDOW_MS = 60 * 60 * 1000 // 1 hour
const RL_MAX = 20                    // 20 requests / hour / IP
const rateMap = new Map<string, { count: number; resetAt: number }>()

function hitRateLimit(ip: string): boolean {
  const now = Date.now()
  const rec = rateMap.get(ip)
  if (!rec || rec.resetAt < now) {
    rateMap.set(ip, { count: 1, resetAt: now + RL_WINDOW_MS })
    return true
  }
  if (rec.count >= RL_MAX) return false
  rec.count += 1
  return true
}

const fail = (
  status: number,
  code: string,
  message: string,
  extra: object = {}
) =>
  NextResponse.json(
    { success: false, error: { code, message }, ...extra },
    { status }
  )

type TxRow = {
  merchant_id: string
  amount: number
  type: 'deduction' | 'refund' | 'topup' | 'adjustment'
  balance_after: number
  service?: string | null
  reference?: string | null
  description?: string | null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function logTransaction(db: any, row: TxRow) {
  try {
    await db.from('service_token_transactions').insert([row])
  } catch (err) {
    console.error('[token-ledger] insert failed', err)
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const path = (await params).path.join('/')
    if (!ALLOWED.includes(path)) {
      return fail(404, 'UNKNOWN_SERVICE', 'Unknown service.')
    }

    const key = process.env.INTERNAL_API_KEY
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const authUrl = process.env.AUTH_ENGINE_URL
    if (!key || !dbUrl || !dbKey || !authUrl) {
      return fail(500, 'NOT_CONFIGURED', 'Server is not configured.')
    }

    // ── Optional identity: anonymous visitors allowed ─────────────
    const session = req.cookies.get('xeco_session')?.value
    let merchantId: string | null = null

    if (session) {
      const me = await fetch(`${authUrl}/v1/auth/taxflow/me`, {
        headers: { Cookie: `xeco_session=${session}` },
        cache: 'no-store',
      })
      const mid = (await me.json().catch(() => null))?.data?.merchant_id
      if (me.ok && mid) merchantId = String(mid)
    }

    // ── Rate limit anonymous calls by IP ──────────────────────────
    if (!merchantId) {
      const ip =
        (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
        req.headers.get('x-real-ip') ||
        'unknown'
      if (!hitRateLimit(ip)) {
        return fail(
          429,
          'RATE_LIMITED',
          'Too many requests. Please try again later.'
        )
      }
    }

    const db = createClient(dbUrl, dbKey)

    // Anonymous callers: all six allowed, but no tokens to charge.
    // Logged-in callers: pin/fetch free; other five cost 0.95 tokens.
    const isFree = !merchantId || FREE.has(path)
    const effectiveCost = isFree ? 0 : COST

    let balanceAfterCharge: number | null = null
    let requestRef: string | null = null

    if (!isFree && merchantId) {
      const charged = await db.rpc('adjust_tokens', {
        p_merchant: merchantId,
        p_delta: -COST,
      })
      if (charged.error) {
        return fail(
          500,
          'TOKEN_ERROR',
          'Could not check your tokens. Please try again.'
        )
      }
      if (charged.data === null) {
        const { data: row } = await db
          .from('service_tokens')
          .select('balance')
          .eq('merchant_id', merchantId)
          .maybeSingle()
        return fail(
          402,
          'INSUFFICIENT_TOKENS',
          `You need ${COST} tokens for this request. Please top up to continue.`,
          {
            tokens: { balance: Number(row?.balance ?? 0), cost: COST },
          }
        )
      }

      balanceAfterCharge = Number(charged.data)
      requestRef = `${path}-${Date.now()}`

      await logTransaction(db, {
        merchant_id: merchantId,
        amount: -COST,
        type: 'deduction',
        balance_after: balanceAfterCharge,
        service: path,
        reference: requestRef,
        description: `KRA ${path}`,
      })
    }

    const refund = async () => {
      if (isFree || !merchantId || balanceAfterCharge === null) return 0
      const r = await db.rpc('adjust_tokens', {
        p_merchant: merchantId,
        p_delta: COST,
      })
      const newBalance = Number(r.data ?? balanceAfterCharge)

      await logTransaction(db, {
        merchant_id: merchantId,
        amount: COST,
        type: 'refund',
        balance_after: newBalance,
        service: path,
        reference: requestRef,
        description: `Refund for failed KRA ${path}`,
      })

      return newBalance
    }

    let res: Response
    try {
      res = await fetch(`${API}/v1/kratax/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(await req.json()),
          turnstileToken: key,
        }),
        signal: AbortSignal.timeout(45000),
      })
    } catch {
      return fail(
        502,
        'BACKEND_UNREACHABLE',
        'Could not reach the KRA service. You were not charged.',
        {
          tokens: { balance: await refund(), charged: 0 },
        }
      )
    }

    const data = await res.json().catch(() => ({ success: false }))
    if (!res.ok || !data.success) {
      return NextResponse.json(
        { ...data, tokens: { balance: await refund(), charged: 0 } },
        { status: res.status }
      )
    }

    if (isFree) {
      // No tokens involved
      return NextResponse.json({
        ...data,
        tokens: { balance: null, charged: 0 },
      })
    }

    return NextResponse.json({
      ...data,
      tokens: { balance: balanceAfterCharge, charged: effectiveCost },
    })
  } catch (e) {
    console.error('[api/kra]', e)
    return fail(500, 'PORTAL_ERROR', 'Something went wrong. Please try again.')
  }
}
