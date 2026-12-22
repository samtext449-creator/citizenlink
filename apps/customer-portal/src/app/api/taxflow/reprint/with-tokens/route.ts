// src/app/api/taxflow/reprint/with-tokens/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_COST = 19

// TEMPORARY: shows the engine's reply in the popup. Set to false once it works.
const SHOW_ENGINE_ERROR = true

function fail(status: number, code: string, message: string) {
  return NextResponse.json({ success: false, error: { code, message } }, { status })
}

export async function POST(req: NextRequest) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const payBase = (process.env.XECOFLOW_PAY_URL || 'https://xecoflow-pay-lgb7.onrender.com').replace(/\/+$/, '')
    const engineSecret = process.env.KRATAX_TOKEN_SECRET || ''

    if (!dbUrl || !dbKey || !engineSecret) {
      console.error('[with-tokens] missing env', { dbUrl: !!dbUrl, dbKey: !!dbKey, engineSecret: !!engineSecret })
      return fail(500, 'CONFIG_ERROR', 'Token payment is unavailable.')
    }

    const body = await req.json()
    const { token, email, kraPin, whatsapp } = body || {}

    if (!token || !email || !kraPin || !whatsapp) {
      return fail(400, 'INVALID_REQUEST', 'All fields are required.')
    }

    const db = createClient(dbUrl, dbKey)
    const tokenUp = String(token).toUpperCase()

    const { data: tokenRow } = await db
      .from('user_tokens')
      .select('merchant_id, is_active, used_count')
      .eq('token', tokenUp)
      .maybeSingle()

    if (!tokenRow || !tokenRow.is_active) {
      return fail(404, 'INVALID_TOKEN', 'Invalid or inactive token ID.')
    }
    const merchantId = String(tokenRow.merchant_id)

    const { data: balRow } = await db
      .from('service_tokens')
      .select('balance')
      .eq('merchant_id', merchantId)
      .maybeSingle()

    const balance = Number(balRow?.balance ?? 0)
    if (balance < TOKEN_COST) {
      return fail(402, 'INSUFFICIENT_TOKENS', 'Not enough tokens. Please top up.')
    }

    const charged = await db.rpc('adjust_tokens', { p_merchant: merchantId, p_delta: -TOKEN_COST })
    if (charged.error || charged.data === null) {
      console.error('[with-tokens] deduction failed', charged.error)
      return fail(500, 'TOKEN_ERROR', 'Could not deduct tokens.')
    }
    const newBalance = Number(charged.data)
    const ref = `user-token:${tokenUp}-${Date.now()}`

    const ledger = (type: 'deduction' | 'refund', amount: number, balanceAfter: number, description: string) =>
      db.from('service_token_transactions').insert([{
        merchant_id: merchantId,
        amount,
        type,
        balance_after: balanceAfter,
        service: 'reprint_certificate',
        reference: ref,
        description,
      }])

    await ledger('deduction', -TOKEN_COST, newBalance, 'Token-paid KRA PIN certificate reprint')

    const refund = async (reason: string) => {
      const back = await db.rpc('adjust_tokens', { p_merchant: merchantId, p_delta: TOKEN_COST })
      if (back.error) {
        console.error('[with-tokens] REFUND FAILED', { ref, merchantId, error: back.error })
        return false
      }
      await ledger('refund', TOKEN_COST, Number(back.data), reason)
      return true
    }

    let payRes: Response
    let raw = ''
    try {
      payRes = await fetch(`${payBase}/v1/kratax/reprint/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-token-pay-secret': engineSecret,
        },
        body: JSON.stringify({
          fullName: 'KRA PIN Customer',
          idOrPin: String(kraPin).trim().toUpperCase(),
          email: String(email).trim(),
          whatsapp,
          deliveryMethod: 'whatsapp',
          paymentMethod: 'tokens',
        }),
      })
      raw = await payRes.text()
    } catch (err) {
      console.error('[with-tokens] engine unreachable', payBase, err)
      const ok = await refund('Refund for failed token-paid reprint (network)')
      return fail(502, 'BACKEND_UNREACHABLE', ok
        ? 'Could not reach the reprint service. Your tokens were refunded.'
        : 'Could not reach the reprint service. Contact support about your tokens.')
    }

    let payData: any = {}
    try { payData = JSON.parse(raw) } catch {}

    if (!payRes.ok || !payData?.success) {
      console.error('[with-tokens] initiate failed', payRes.status, payBase, raw.slice(0, 500))
      const ok = await refund('Refund for failed token-paid reprint')
      const friendly = ok
        ? 'Could not process reprint. Tokens refunded.'
        : 'Could not process reprint. Contact support about your tokens.'
      const detail = `Engine ${payRes.status} from ${payBase}: ${payData?.error?.message || raw.slice(0, 150)}`
      return fail(502, 'REPRINT_FAILED', SHOW_ENGINE_ERROR ? detail : friendly)
    }

    await db
      .from('user_tokens')
      .update({
        last_used_at: new Date().toISOString(),
        used_count: Number((tokenRow as any).used_count || 0) + 1,
      })
      .eq('token', tokenUp)

    return NextResponse.json({
      success: true,
      requestId: payData?.data?.request_id || null,
      charged: TOKEN_COST,
      whatsapp,
      message: `Request sent. You'll receive the certificate on ${whatsapp}.`,
    })
  } catch (e) {
    console.error('[reprint-with-tokens]', e)
    return fail(500, 'PORTAL_ERROR', 'Something went wrong.')
  }
}