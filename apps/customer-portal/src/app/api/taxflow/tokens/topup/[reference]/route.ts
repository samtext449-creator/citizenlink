import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PAY_BASE =
  process.env.XECOFLOW_PAY_URL ||
  process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL ||
  'https://xecoflow-pay-lgb7.onrender.com'

export async function GET(_: NextRequest, { params }: { params: Promise<{ reference: string }> }) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!dbUrl || !dbKey) return NextResponse.json({ success: false }, { status: 500 })

    const { reference } = await params
    const db = createClient(dbUrl, dbKey)

    const { data: topup } = await db
      .from('service_token_topups')
      .select('*')
      .eq('reference', reference)
      .maybeSingle()

    if (!topup) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })

    // Already done?
    if (topup.status === 'paid') {
      const { data: row } = await db
        .from('service_tokens')
        .select('balance')
        .eq('merchant_id', String(topup.merchant_id))
        .maybeSingle()
      return NextResponse.json({ success: true, topup: { status: 'paid' }, balance: Number(row?.balance ?? 0) })
    }

    if (topup.status === 'failed') {
      return NextResponse.json({ success: true, topup: { status: 'failed' } })
    }

    // Ask the pay service for the current status of this request
    const requestId = topup.payment_request_id
    if (!requestId) {
      return NextResponse.json({ success: true, topup: { status: topup.status } })
    }

    let payStatus: string | undefined
    let payData: any = null
    try {
      const res = await fetch(`${PAY_BASE}/v1/kratax/tokens/status/${requestId}`, { cache: 'no-store' })
      payData = await res.json().catch(() => ({}))
      payStatus = payData?.data?.status
    } catch {
      return NextResponse.json({ success: true, topup: { status: 'pending' } })
    }

    if (payStatus === 'failed') {
      await db.from('service_token_topups').update({ status: 'failed' }).eq('id', topup.id)
      return NextResponse.json({ success: true, topup: { status: 'failed' } })
    }

    if (payStatus === 'paid') {
      // Credit tokens atomically once
      const credit = await db.rpc('adjust_tokens', { p_merchant: String(topup.merchant_id), p_delta: topup.tokens })
      if (credit.error || credit.data === null) {
        console.error('[topup status] adjust_tokens failed', credit.error)
        return NextResponse.json({ success: false, error: 'Token credit failed' }, { status: 500 })
      }
      const newBalance = Number(credit.data)

      const { error: ledgerErr } = await db.from('service_token_transactions').insert([{
        merchant_id: String(topup.merchant_id),
        amount: topup.tokens,
        type: 'topup',
        balance_after: newBalance,
        service: null,
        reference: topup.reference,
        description: `Token top-up (${topup.tokens} tokens)`,
      }])

      if (ledgerErr) {
        // Roll back the credit (most likely duplicate reference)
        await db.rpc('adjust_tokens', { p_merchant: String(topup.merchant_id), p_delta: -topup.tokens })
        console.error('[topup status] ledger insert failed', ledgerErr)
      }

      await db
        .from('service_token_topups')
        .update({
          status: 'paid',
          mpesa_receipt: payData?.data?.mpesa_receipt || null,
          paid_at: new Date().toISOString(),
        })
        .eq('id', topup.id)

      return NextResponse.json({ success: true, topup: { status: 'paid' }, balance: newBalance })
    }

    return NextResponse.json({ success: true, topup: { status: 'pending' } })
  } catch (e) {
    console.error('[topup status]', e)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}

