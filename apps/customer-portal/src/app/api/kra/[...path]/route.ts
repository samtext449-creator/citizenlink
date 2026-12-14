import { NextRequest, NextResponse } from 'next/server'

const API = process.env.XECOFLOW_PAY_URL || 'https://xecoflow-pay.onrender.com'
const ALLOWED = [
  'pin/fetch', 'pin/verify', 'pin/obligations',
  'tcc/verify', 'itexemption/verify', 'station/verify',
]
const fail = (status: number, message: string, extra?: unknown) =>
  NextResponse.json({ success: false, error: { message }, extra }, { status })

export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  try {
    const { path: segments } = await ctx.params
    const path = segments.join('/')
    console.log('[api/kra] path =', path)

    if (!ALLOWED.includes(path)) return fail(404, `Unknown service: ${path}`)

    const key = process.env.INTERNAL_API_KEY
    if (!key) return fail(500, 'INTERNAL_API_KEY is not set in the portal env')

    let body: any = {}
    try { body = await req.json() } catch (e: any) {
      return fail(400, `Invalid JSON body: ${e?.message}`)
    }

    const meRes = await fetch(new URL('/api/auth/me', req.url), {
      headers: { cookie: req.headers.get('cookie') ?? '' },
      cache: 'no-store',
    })
    const meText = await meRes.text()
    let user: any = null
    try { user = JSON.parse(meText) } catch {}
    console.log('[api/kra] auth/me', meRes.status, meText.slice(0, 200))
    if (!meRes.ok || !user?.success) return fail(401, 'Please log in again.')

    const upstream = await fetch(`${API}/v1/kratax/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, turnstileToken: key }),
    })
    const text = await upstream.text()
    console.log('[api/kra] upstream', path, upstream.status, text.slice(0, 300))

    let json: any
    try { json = JSON.parse(text) } catch {
      return fail(502, `Backend returned non-JSON (status ${upstream.status})`, text.slice(0, 200))
    }
    return NextResponse.json(json, { status: upstream.status })
  } catch (err: any) {
    console.error('[api/kra] unhandled:', err)
    return fail(500, `Route error: ${err?.message || String(err)}`)
  }
}