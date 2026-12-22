// src/app/api/taxflow/reprint/with-tokens/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_COST = 19

export async function POST(req: NextRequest) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const payBase = process.env.XECOFLOW_PAY_URL || 'https://xecoflow-pay.onrender.com'
    const engineSecret = process.env.KRATAX_TOKEN_SECRET || ''

    if (!dbUrl || !dbKey) return NextResponse.json({ success: false }, { status: 500 })

    const body = await req.json()
    const { token, email, kraPin, whatsapp } = body || {}

    if (!token || !email || !kraPin || !whatsapp) {
      return NextResponse.json({ success: false, error: { code: 'INVALID_REQUEST', message: 'All fields are required.' } }, { status: 400 })
    }

    const db = createClient(dbUrl, dbKey)
    const tokenUp = String(token).toUpperCase()

    const { data: tokenRow } = await db
      .from('user_tokens')
      .select('merchant_id, is_active, used_count')
      .eq('token', tokenUp)
      .maybeSingle()

    if (!tokenRow || !tokenRow.is_active) {
      return NextResponse.json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Invalid or inactive token ID.' } }, { status: 404 })
    }
    const merchantId = String(tokenRow.merchant_id)

    const { data: balRow } = await db
      .from('service_tokens')
      .select('balance')
      .eq('merchant_id', merchantId)
      .maybeSingle()

    const balance = Number(balRow?.balance ?? 0)
    if (balance < TOKEN_COST) {
      return NextResponse.json({
        success: false,
        error: { code: 'INSUFFICIENT_TOKENS', message: `You need ${TOKEN_COST} tokens. You have ${balance.toFixed(2)}.` },
        tokens: { balance, cost: TOKEN_COST },
      }, { status: 402 })
    }

    const charged = await db.rpc('adjust_tokens', { p_merchant: merchantId, p_delta: -TOKEN_COST })
    if (charged.error || charged.data === null) {
      return NextResponse.json({ success: false, error: { code: 'TOKEN_ERROR', message: 'Could not deduct tokens.' } }, { status: 500 })
    }
    const newBalance = Number(charged.data)

    // ─── Write the DEDUCTION row immediately (we already deducted) ───
    const ref = `user-token:${tokenUp}-${Date.now()}`
    await db.from('service_token_transactions').insert([{
      merchant_id: merchantId,
      amount: -TOKEN_COST,
      type: 'deduction',
      balance_after: newBalance,
      service: 'reprint_certificate',
      reference: ref,
      description: 'Token-paid KRA PIN certificate reprint',
    }])

    // ─── Call kratax-engine reprint with paymentMethod='tokens' + secret header ──
    let payRes: Response
    try {
      payRes = await fetch(`${payBase}/v1/kratax/reprint/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-token-pay-secret': engineSecret,   // ← secret header required by engine
        },
        body: JSON.stringify({
          fullName: 'KRA PIN Customer',
          idOrPin: kraPin.trim().toUpperCase(),
          email: email.trim(),
          whatsapp,
          deliveryMethod: 'whatsapp',
          paymentMethod: 'tokens',
        }),
      })
    } catch (err) {
      // ─── Refund + matching ledger row ──────────────────────
      await db.rpc('adjust_tokens', { p_merchant: merchantId, p_delta: TOKEN_COST })
      await db.from('service_token_transactions').insert([{
        merchant_id: merchantId,
        amount: TOKEN_COST,
        type: 'refund',
        balance_after: balance,
        service: 'reprint_certificate',
        reference: ref,
        description: 'Refund for failed token-paid reprint (network)',
      }])
      return NextResponse.json({ success: false, error: { code: 'BACKEND_UNREACHABLE', message: 'Could not reach the reprint service. Your tokens were refunded.' } }, { status: 502 })
    }

    const raw = await payRes.text()
    let payData: any = {}
    try { payData = JSON.parse(raw) } catch {}
    if (!payRes.ok || !payData?.success) {
      // ─── Refund + matching ledger row ──────────────────────
      await db.rpc('adjust_tokens', { p_merchant: merchantId, p_delta: TOKEN_COST })
      await db.from('service_token_transactions').insert([{
        merchant_id: merchantId,
        amount: TOKEN_COST,
        type: 'refund',
        balance_after: balance,
        service: 'reprint_certificate',
        reference: ref,
        description: 'Refund for failed token-paid reprint',
      }])
      console.error('[with-tokens] initiate failed', payRes.status, raw.slice(0, 500))
      return NextResponse.json({
        success: false,
        error: payData?.error || { code: 'REPRINT_FAILED', message: 'Could not process reprint. Tokens refunded.' },
      }, { status: 502 })
    }

    // ─── Update token usage ───────────────────────────────
    await db
      .from('user_tokens')
      .update({
        last_used_at: new Date().toISOString(),
        used_count: (tokenRow as any).used_count ? (tokenRow as any).used_count + 1 : 1,
      })
      .eq('token', tokenUp)

    return NextResponse.json({
      success: true,
      requestId: payData?.data?.request_id || null,
      balance: newBalance,
      charged: TOKEN_COST,
      whatsapp,
      message: `Request sent. You'll receive the certificate on ${whatsapp}. ${TOKEN_COST} tokens deducted.`,
    })
  } catch (e) {
    console.error('[reprint-with-tokens]', e)
    return NextResponse.json({ success: false, error: { code: 'PORTAL_ERROR', message: 'Something went wrong.' } }, { status: 500 })
  }
}
