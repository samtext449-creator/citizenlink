import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const authUrl = process.env.AUTH_ENGINE_URL
    if (!dbUrl || !dbKey || !authUrl) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_CONFIGURED', message: 'Server is not configured.' } },
        { status: 500 }
      )
    }

    const session = req.cookies.get('xeco_session')?.value
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_LOGGED_IN', message: 'Please log in again.' } },
        { status: 401 }
      )
    }

    const me = await fetch(`${authUrl}/v1/auth/taxflow/me`, {
      headers: { Cookie: `xeco_session=${session}` },
      cache: 'no-store',
    })
    const merchantId = (await me.json().catch(() => null))?.data?.merchant_id
    if (!me.ok || !merchantId) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_LOGGED_IN', message: 'Please log in again.' } },
        { status: 401 }
      )
    }

    const id = String(merchantId)
    const db = createClient(dbUrl, dbKey)

    const { data: row } = await db
      .from('service_tokens')
      .select('balance, updated_at')
      .eq('merchant_id', id)
      .maybeSingle()

    const { data: txs } = await db
      .from('service_token_transactions')
      .select('id, amount, type, balance_after, service, reference, description, created_at')
      .eq('merchant_id', id)
      .order('created_at', { ascending: false })
      .limit(50)

    return NextResponse.json({
      success: true,
      balance: Number(row?.balance ?? 0),
      updatedAt: row?.updated_at ?? null,
      transactions: txs ?? [],
    })
  } catch (e) {
    console.error('[api/taxflow/tokens]', e)
    return NextResponse.json(
      { success: false, error: { code: 'PORTAL_ERROR', message: 'Something went wrong.' } },
      { status: 500 }
    )
  }
}
