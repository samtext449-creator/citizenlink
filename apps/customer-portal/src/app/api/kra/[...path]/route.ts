import { NextRequest, NextResponse } from 'next/server'

const API = process.env.XECOFLOW_PAY_URL || 'https://xecoflow-pay.onrender.com'
const ALLOWED = ['pin/fetch', 'pin/verify', 'pin/obligations', 'tcc/verify', 'itexemption/verify']
const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, error: { message } }, { status })

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join('/')
  const key = process.env.INTERNAL_API_KEY
  if (!ALLOWED.includes(path)) return fail(404, 'Unknown service.')
  if (!key) return fail(500, 'Server is not configured.')

  const me = await fetch(new URL('/api/auth/me', req.url), {
    headers: { cookie: req.headers.get('cookie') ?? '' },
    cache: 'no-store',
  })
  const user = await me.json().catch(() => null)
  if (!me.ok || !user?.success) return fail(401, 'Please log in again.')

  const res = await fetch(`${API}/v1/kratax/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...(await req.json()), turnstileToken: key }),
  })
  return NextResponse.json(await res.json().catch(() => ({ success: false })), { status: res.status })
}