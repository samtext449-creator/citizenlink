import { NextRequest, NextResponse } from 'next/server'

const API =
  process.env.XECOFLOW_PAY_URL ||
  process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL ||
  'https://xecoflow-pay.onrender.com'
const ALLOWED = ['pin/fetch', 'pin/verify', 'pin/obligations', 'tcc/verify', 'itexemption/verify', 'station/verify']
const fail = (status: number, message: string, code: string) =>
  NextResponse.json({ success: false, error: { code, message } }, { status })

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const path = (await params).path.join('/')
    if (!ALLOWED.includes(path)) return fail(404, 'Unknown service.', 'UNKNOWN_SERVICE')

    const key = process.env.INTERNAL_API_KEY
    if (!key) return fail(500, 'The portal has no INTERNAL_API_KEY.', 'NO_PORTAL_KEY')

    // Check the login using the public address of this site
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
    const proto =
      req.headers.get('x-forwarded-proto') ?? (host?.startsWith('localhost') ? 'http' : 'https')
    const me = await fetch(`${proto}://${host}/api/auth/me`, {
      headers: { cookie: req.headers.get('cookie') ?? '' },
      cache: 'no-store',
    })
    const user = await me.json().catch(() => null)
    if (!me.ok || !user?.success) return fail(401, 'Please log in again.', 'NOT_LOGGED_IN')

    let res: Response
    try {
      res = await fetch(`${API}/v1/kratax/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...(await req.json()), turnstileToken: key }),
        signal: AbortSignal.timeout(45000),
      })
    } catch {
      return fail(502, 'Could not reach the KRA service. Please try again.', 'BACKEND_UNREACHABLE')
    }
    const data = await res.json().catch(() => ({ success: false }))
    return NextResponse.json(data, { status: res.status })
  } catch (e) {
    console.error('[api/kra]', e)
    return fail(500, 'Portal error: ' + (e as Error).message, 'PORTAL_ERROR')
  }
}