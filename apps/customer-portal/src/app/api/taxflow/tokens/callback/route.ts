import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!dbUrl || !dbKey) return NextResponse.json({ success: false }, { status: 500 })

    const body = await req.json().catch(() => ({}))
    const reference = body.reference || body.accountReference || body.BillRefNumber
    const receipt = body.receipt || body.mpesa_receipt || body.TransID || null
    const status = String(body.status || body.ResultCode || '').toLowerCase()

    if (!reference) return NextResponse.json({ success: false, error: 'Missing reference' }, { status: 400 })

    const db = createClient(dbUrl, dbKey)

    const { data: topup } = await db
      .from('service_token_topups')
      .select('*')
      .eq('reference', reference)
      .maybeSingle()

    if (!topup) return NextResponse.json({ success: false, error: 'Top-up not found' }, { status: 404 })

    if (topup.status === 'paid') {
      return NextResponse.json({ success: true, message: 'Already paid' })
    }

    const failed = ['failed', 'cancelled', '0', 'false'].includes(status) || body.success === false
    if (failed) {
      await db.from('service_token_topups').update({ status: 'failed' }).eq('id', topup.id)
      return NextResponse.json({ success: true, message: 'Marked as failed' })
    }

    // Credit tokens atomically
    const credit = await db.rpc('adjust_tokens', { p_merchant: topup.merchant_id, p_delta: topup.tokens })
    if (credit.error || credit.data === null) {
      console.error('[topup callback] adjust_tokens failed', credit.error)
      return NextResponse.json({ success: false, error: 'Token credit failed' }, { status: 500 })
    }

    const newBalance = Number(credit.data)

    // Ledger row (unique index on reference prevents double credit)
    const { error: ledgerErr } = await db.from('service_token_transactions').insert([{
      merchant_id: topup.merchant_id,
      amount: topup.tokens,
      type: 'topup',
      balance_after: newBalance,
      service: null,
      reference: reference,
      description: `Token top-up (${topup.tokens} tokens)`,
    }])

    if (ledgerErr) {
      // Roll back the credit if ledger insert failed (duplicate)
      await db.rpc('adjust_tokens', { p_merchant: topup.merchant_id, p_delta: -topup.tokens })
      console.error('[topup callback] ledger insert failed', ledgerErr)
      return NextResponse.json({ success: false, error: 'Duplicate or ledger error' }, { status: 409 })
    }

    await db
      .from('service_token_topups')
      .update({ status: 'paid', mpesa_receipt: receipt, paid_at: new Date().toISOString() })
      .eq('id', topup.id)

    return NextResponse.json({ success: true, balance: newBalance })
  } catch (e) {
    console.error('[api/taxflow/tokens/callback]', e)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
