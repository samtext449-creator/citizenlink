import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const API = process.env.XECOFLOW_PAY_URL || process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL || 'https://xecoflow-pay.onrender.com'
const COST = 0.95
const ALLOWED = ['pin/fetch', 'pin/verify', 'pin/obligations', 'tcc/verify', 'itexemption/verify', 'station/verify']
// Services that are free (no token deduction)
const FREE = new Set(['pin/fetch'])

const fail = (status: number, code: string, message: string, extra: object = {}) =>
  NextResponse.json({ success: false, error: { code, message }, ...extra }, { status })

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

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const path = (await params).path.join('/')
    if (!ALLOWED.includes(path)) return fail(404, 'UNKNOWN_SERVICE', 'Unknown service.')

    const key = process.env.INTERNAL_API_KEY
    const dbUrl = process.env.SUPABASE_URL
    const dbKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const authUrl = process.env.AUTH_ENGINE_URL
    if (!key || !dbUrl || !dbKey || !authUrl) return fail(500, 'NOT_CONFIGURED', 'Server is not configured.')

    const session = req.cookies.get('xeco_session')?.value
    if (!session) return fail(401, 'NOT_LOGGED_IN', 'Please log in again.')
    const me = await fetch(`${authUrl}/v1/auth/taxflow/me`, {
      headers: { Cookie: `xeco_session=${session}` },
      cache: 'no-store',
    })
    const merchantId = (await me.json().catch(() => null))?.data?.merchant_id
    if (!me.ok || !merchantId) return fail(401, 'NOT_LOGGED_IN', 'Please log in again.')

    const db = createClient(dbUrl, dbKey)
    const id = String(merchantId)

    const isFree = FREE.has(path)
    const effectiveCost = isFree ? 0 : COST

    let balanceAfterCharge: number | null = null
    let requestRef: string | null = null

    if (!isFree) {
      // Take tokens first (one safe step)
      const charged = await db.rpc('adjust_tokens', { p_merchant: id, p_delta: -COST })
      if (charged.error) return fail(500, 'TOKEN_ERROR', 'Could not check your tokens. Please try again.')
      if (charged.data === null) {
        const { data: row } = await db.from('service_tokens').select('balance').eq('merchant_id', id).maybeSingle()
        return fail(402, 'INSUFFICIENT_TOKENS', `You need ${COST} tokens for this request. Please top up to continue.`, {
          tokens: { balance: Number(row?.balance ?? 0), cost: COST },
        })
      }

      balanceAfterCharge = Number(charged.data)
      requestRef = `${path}-${Date.now()}`

      await logTransaction(db, {
        merchant_id: id,
        amount: -COST,
        type: 'deduction',
        balance_after: balanceAfterCharge,
        service: path,
        reference: requestRef,
        description: `KRA ${path}`,
      })
    }

    const refund = async () => {
      if (isFree || balanceAfterCharge === null) return 0
      const r = await db.rpc('adjust_tokens', { p_merchant: id, p_delta: COST })
      const newBalance = Number(r.data ?? balanceAfterCharge)

      await logTransaction(db, {
        merchant_id: id,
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
        body: JSON.stringify({ ...(await req.json()), turnstileToken: key }),
        signal: AbortSignal.timeout(45000),
      })
    } catch {
      return fail(502, 'BACKEND_UNREACHABLE', 'Could not reach the KRA service. You were not charged.', {
        tokens: { balance: await refund(), charged: 0 },
      })
    }

    const data = await res.json().catch(() => ({ success: false }))
    if (!res.ok || !data.success) {
      return NextResponse.json({ ...data, tokens: { balance: await refund(), charged: 0 } }, { status: res.status })
    }

    if (isFree) {
      // No tokens involved; return a null balance like the pay service does
      return NextResponse.json({ ...data, tokens: { balance: null, charged: 0 } })
    }

    return NextResponse.json({ ...data, tokens: { balance: balanceAfterCharge, charged: effectiveCost } })
  } catch (e) {
    console.error('[api/kra]', e)
    return fail(500, 'PORTAL_ERROR', 'Something went wrong. Please try again.')
  }
}
