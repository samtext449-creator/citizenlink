import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!dbUrl || !dbKey) return NextResponse.json({ success: false }, { status: 500 })

    const { token } = await params
    const db = createClient(dbUrl, dbKey)
    const tokenUp = String(token || '').trim().toUpperCase()
    if (!tokenUp) return NextResponse.json({ success: false, error: 'Missing token' }, { status: 400 })

    const { data: row } = await db
      .from('user_tokens')
      .select('token, merchant_id, label, is_active, used_count')
      .eq('token', tokenUp)
      .maybeSingle()

    if (!row || !row.is_active) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_TOKEN', message: 'Invalid or inactive token ID.' } },
        { status: 404 }
      )
    }

    const { data: bal } = await db
      .from('service_tokens')
      .select('balance')
      .eq('merchant_id', row.merchant_id)
      .maybeSingle()

    return NextResponse.json({
      success: true,
      token: row.token,
      label: row.label,
      balance: Number(bal?.balance ?? 0),
      usedCount: row.used_count,
    })
  } catch (e) {
    console.error('[user-token]', e)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
