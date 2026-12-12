'use client'

import { useEffect, useRef, useState } from 'react'

export type PaymentFlow = 'idle' | 'processing' | 'pending' | 'success' | 'error' | 'unconfirmed'
type View = Exclude<PaymentFlow, 'idle'>

interface SuccessInfo {
  amount: number
  receipt: string | null
  deliveryDestination: string
  method: string
}

interface Props {
  flow: PaymentFlow
  amount: number
  elapsedSeconds?: number
  success?: SuccessInfo | null
  error?: string
  onDone: () => void
  onRetry: () => void
  onCheckAgain: () => void
  onClose: () => void
}

const COLORS: Record<View, string> = {
  processing: '#3d8ae3',
  pending: '#3d8ae3',
  success: '#33b983',
  error: '#e0584f',
  unconfirmed: '#b7740c',
}

const HEADINGS: Record<View, [title: string, headline: string]> = {
  processing: ['Sending Payment', 'Sending…'],
  pending: ['Confirm Payment', 'Check your phone'],
  success: ['Payment Success', 'Thank you for your payment.'],
  error: ['Payment Failed', 'It didn’t go through'],
  unconfirmed: ['Still Confirming', 'Don’t pay again yet'],
}

const BADGES: Partial<Record<View, string>> = {
  success: 'M26 43.5 L37.5 55 L59 31',
  error: 'M30 30 L54 54 M54 30 L30 54',
  unconfirmed: 'M42 24 L42 44 L55 52',
}

// Popup 1 = progress. Popup 2 = result.
const groupOf = (v: View) => (v === 'processing' || v === 'pending' ? 'progress' : 'result')

export default function PaymentStatusModal({
  flow,
  amount,
  elapsedSeconds = 0,
  success,
  error,
  onDone,
  onRetry,
  onCheckAgain,
  onClose,
}: Props) {
  const open = flow !== 'idle'
  const [mounted, setMounted] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [view, setView] = useState<View>('processing')
  const [cardLeaving, setCardLeaving] = useState(false)

  // Keep the last real values so the card can animate out with its content intact
  const lastSuccess = useRef<SuccessInfo | null>(null)
  const lastError = useRef('')
  if (success) lastSuccess.current = success
  if (error) lastError.current = error

  useEffect(() => {
    if (flow === 'idle') return
    if (mounted && groupOf(flow) !== groupOf(view)) {
      setCardLeaving(true)
      const t = setTimeout(() => {
        setView(flow)
        setCardLeaving(false)
      }, 380)
      return () => clearTimeout(t)
    }
    setCardLeaving(false)
    setView(flow)
  }, [flow]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (open) {
      setMounted(true)
      setLeaving(false)
      return
    }
    if (mounted) {
      setLeaving(true)
      const t = setTimeout(() => {
        setMounted(false)
        setLeaving(false)
      }, 380)
      return () => clearTimeout(t)
    }
  }, [open, mounted])

  if (!mounted) return null

  const info = lastSuccess.current
  const [title, headline] = HEADINGS[view]
  const badge = BADGES[view]

  const text = {
    processing: 'We are now processing your payment. Almost done!',
    pending: `Enter your M-Pesa PIN to pay KES ${amount}. We’ll confirm it here automatically.`,
    success: info
      ? `Your certificate is on its way to ${info.deliveryDestination} via ${info.method}.`
      : 'Your certificate is on its way.',
    error: lastError.current || 'Something went wrong. Please try again.',
    unconfirmed:
      'We haven’t received M-Pesa’s confirmation. Check your messages, then tap Check again. If no money left your account, you can refresh the page and retry.',
  }[view]

  return (
    <>
      <style>{CSS}</style>
      <div
        className={`pm-backdrop ${leaving ? 'pm-backdrop-out' : ''}`}
        onClick={() => {
          if (view === 'success') onDone()
          if (view === 'error') onRetry()
        }}
        role="dialog"
        aria-modal="true"
        aria-live="polite"
        aria-label={title}
      >
        <div
          key={groupOf(view)}
          className={`pm-card ${leaving || cardLeaving ? 'pm-card-out' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="pm-title">{title}</div>
          <div className="pm-body" style={{ background: COLORS[view] }}>
            <div className="pm-content" key={view}>
              {badge ? (
                <svg className="pm-badge" viewBox="0 0 84 84" aria-hidden="true">
                  <circle className="pm-badge-circle" cx="42" cy="42" r="37" />
                  <path className="pm-badge-tick" d={badge} />
                </svg>
              ) : (
                <div className="pm-spinner" aria-hidden="true">
                  <span className="pm-spinner-ring" />
                  <span className="pm-spinner-arc" />
                </div>
              )}

              <h2 className="pm-headline">{headline}</h2>
              <p className="pm-text">{text}</p>

              {view === 'pending' && <p className="pm-meta">{elapsedSeconds}s elapsed</p>}
              {view === 'success' && info && (
                <p className="pm-meta">
                  KES {info.amount}
                  {info.receipt ? ` · Receipt ${info.receipt}` : ''}
                </p>
              )}

              {view === 'success' && (
                <button type="button" className="pm-btn" onClick={onDone}>Done</button>
              )}
              {view === 'error' && (
                <button type="button" className="pm-btn" onClick={onRetry}>Try again</button>
              )}
              {view === 'unconfirmed' && (
                <>
                  <button type="button" className="pm-btn" onClick={onCheckAgain}>Check again</button>
                  <button type="button" className="pm-btn" style={{ marginTop: 10 }} onClick={onClose}>Close</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

const CSS = `
.pm-backdrop{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:pm-fade-in .3s ease-out both}
.pm-backdrop-out{animation:pm-fade-out .38s ease-in both}
.pm-card{width:100%;max-width:400px;max-height:100%;overflow-y:auto;border-radius:6px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:pm-rise .35s cubic-bezier(.22,1,.36,1) both}
.pm-card-out{animation:pm-drop .38s cubic-bezier(.5,0,.75,0) both}
.pm-title{padding:16px 20px;text-align:center;font-size:15px;font-weight:500;color:#5b6573;background:#fff}
.pm-body{transition:background-color .55s ease;min-height:300px;display:flex;align-items:center;justify-content:center;padding:32px 28px 30px;text-align:center;color:#fff}
.pm-content{display:flex;flex-direction:column;align-items:center;width:100%;animation:pm-content-in .5s .08s cubic-bezier(.22,1,.36,1) both}
.pm-spinner{position:relative;width:84px;height:84px;margin-bottom:22px}
.pm-spinner::before{content:"";position:absolute;inset:0;border-radius:50%;background:rgba(255,255,255,.14);animation:pm-halo 1.8s ease-in-out infinite}
.pm-spinner-ring,.pm-spinner-arc{position:absolute;inset:14px;border-radius:50%;box-sizing:border-box}
.pm-spinner-ring{border:4px solid rgba(255,255,255,.35)}
.pm-spinner-arc{border:4px solid transparent;border-top-color:#fff;animation:pm-spin .9s linear infinite}
.pm-badge{width:84px;height:84px;margin-bottom:22px;animation:pm-pop .6s .12s cubic-bezier(.34,1.56,.64,1) both}
.pm-badge-circle{fill:rgba(255,255,255,.12);stroke:rgba(255,255,255,.55);stroke-width:3;stroke-dasharray:233;stroke-dashoffset:233;animation:pm-draw .55s .1s ease-out forwards}
.pm-badge-tick{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:80;stroke-dashoffset:80;animation:pm-draw .45s .5s ease-out forwards}
.pm-headline{margin:0;font-size:30px;line-height:1.15;font-weight:400;letter-spacing:-.01em}
.pm-text{margin:14px 0 0;max-width:290px;font-size:17px;line-height:1.4;opacity:.96}
.pm-meta{margin:14px 0 0;font-size:13px;opacity:.8;font-variant-numeric:tabular-nums}
.pm-btn{margin-top:24px;min-width:160px;height:44px;padding:0 24px;border:2px solid rgba(255,255,255,.85);border-radius:999px;background:transparent;color:#fff;font-size:15px;font-weight:500;cursor:pointer;transition:background-color .2s,color .2s,transform .15s}
.pm-btn:hover{background:#fff;color:#1f2937}
.pm-btn:active{transform:scale(.97)}
.pm-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}
@keyframes pm-fade-in{from{opacity:0}to{opacity:1}}
@keyframes pm-fade-out{from{opacity:1}to{opacity:0}}
@keyframes pm-rise{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}
@keyframes pm-drop{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.5)}}
@keyframes pm-content-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes pm-spin{to{transform:rotate(360deg)}}
@keyframes pm-halo{0%,100%{transform:scale(.9);opacity:.7}50%{transform:scale(1.08);opacity:1}}
@keyframes pm-draw{to{stroke-dashoffset:0}}
@keyframes pm-pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){
  .pm-card,.pm-card-out,.pm-backdrop,.pm-backdrop-out,.pm-content,.pm-badge,.pm-badge-circle,.pm-badge-tick{animation-duration:.01s!important;animation-delay:0s!important}
  .pm-spinner::before{animation:none}
}
.pm-spinner::before,.pm-spinner-ring,.pm-spinner-arc{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid #fff;background:none;box-sizing:border-box;opacity:0;animation:pm-ripple 1.8s ease-out infinite}
.pm-spinner-ring{animation-delay:.6s}
.pm-spinner-arc{animation-delay:1.2s}
@keyframes pm-ripple{0%{transform:scale(.15);opacity:1}100%{transform:scale(1.5);opacity:0}}
@media (prefers-reduced-motion:reduce){.pm-spinner-ring{animation:none;opacity:1}}
`