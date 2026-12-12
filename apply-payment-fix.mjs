// Usage: node apply-payment-fix.mjs <page.tsx> <PaymentStatusModal.tsx>
import { readFileSync, writeFileSync } from 'node:fs'

const [pagePath, modalPath] = process.argv.slice(2)
if (!pagePath || !modalPath) {
  console.error('Usage: node apply-payment-fix.mjs <page.tsx> <PaymentStatusModal.tsx>')
  process.exit(1)
}
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
const pageOld = read(pagePath)
const modalOld = read(modalPath)
let page = pageOld
let modal = modalOld

if (page.includes('openPaymentRef')) {
  console.log('Already applied. Nothing changed.')
  process.exit(0)
}

function swap(src, find, make) {
  if (!src.includes(find)) throw new Error('Could not find: ' + find)
  return src.replace(find, () => make(find))
}
const after = (src, find, text) => swap(src, find, (f) => f + text)
const before = (src, find, text) => swap(src, find, (f) => text + f)

/* ---------- PAGE ---------- */

if (!page.includes("import PaymentStatusModal")) {
  page = after(page, "import PricingModal from '@/components/PricingModal'",
    "\nimport PaymentStatusModal from '@/components/PaymentStatusModal'")
}
page = after(page, "type ReprintFlowState = 'idle' | 'processing' | 'pending' | 'success' | 'error'", " | 'unconfirmed'")
page = after(page, 'const reprintPollRef = useRef<ReturnType<typeof setInterval> | null>(null)', `
  // A charge we have started but M-Pesa has not yet confirmed or rejected
  const openPaymentRef = useRef<{ requestId: string; destination: string } | null>(null)`)

page = after(page, 'const startReprintPolling = (requestId: string, deliveryDestination: string) => {',
  '\n    openPaymentRef.current = { requestId, destination: deliveryDestination }')

// Timing out is not a failure
const timeout = /setReprintFlow\('error'\)\s*setReprintError\('Payment is taking longer[^\n]*\s*setReprintOnlyError\('Payment is taking longer[^\n]*/
if (!timeout.test(page)) throw new Error('Could not find the polling timeout block')
page = page.replace(timeout, "setReprintFlow('unconfirmed')")

page = after(page, "if (status === 'paid') {", '\n          openPaymentRef.current = null')
page = after(page, "} else if (status === 'failed') {", '\n          openPaymentRef.current = null')

// Never start a second charge while one is unconfirmed
const busy = "if (reprintFlow === 'processing' || reprintFlow === 'pending') return"
if (!page.includes(busy)) throw new Error('Could not find the double-submit guard')
page = page.split(busy).join(busy + `
    if (openPaymentRef.current) {
      setReprintFlow('unconfirmed')
      return
    }`)

let handlers = `const handleCheckAgain = () => {
    const open = openPaymentRef.current
    if (!open) return
    setReprintFlow('pending')
    startReprintPolling(open.requestId, open.destination) // status check only, no new charge
  }

  `
if (!page.includes('const handlePaymentRetry')) {
  handlers += `const handlePaymentRetry = () => {
    setReprintFlow('idle')
    setReprintError('')
    setReprintOnlyError('')
    setReprintPollCount(0)
  }

  `
}
page = before(page, 'const resetPinForm = () => {', handlers)

// Remove the old inline status cards
const cards = /^([ \t]*)\{reprintFlow === '(?:processing|pending|success|error)'(?: && \w+)? && \(\n[\s\S]*?^\1\)\}\n/gm
const found = (page.match(cards) || []).length
if (found !== 0 && found !== 7) throw new Error('Expected 7 (or 0) inline cards, found ' + found)
page = page.replace(cards, '')

// Replace any earlier copy of the modal, then render the new one
page = page.replace(/[ \t]*\{\/\* -+ PAYMENT STATUS MODAL -+ \*\/\}\n/, '')
page = page.replace(/[ \t]*<PaymentStatusModal[\s\S]*?\/>\n\n?/, '')
page = before(page, '{/* ---------------- PRICING MODAL', `{/* ---------------- PAYMENT STATUS MODAL ---------------- */}
      <PaymentStatusModal
        flow={reprintFlow}
        amount={REPRINT_FEE}
        elapsedSeconds={Math.floor(reprintPollCount * 2.5)}
        success={reprintSuccess}
        error={reprintOnlyError || reprintError}
        onDone={resetReprintForm}
        onRetry={handlePaymentRetry}
        onCheckAgain={handleCheckAgain}
        onClose={handlePaymentRetry}
      />

      `)

/* ---------- MODAL ---------- */
// Skipped if you have already pasted in the new modal file
if (!modal.includes('unconfirmed')) {

modal = after(modal, "'pending' | 'success' | 'error'", " | 'unconfirmed'")
modal = after(modal, "type Tone = 'blue' | 'green' | 'red'", " | 'amber'")
modal = after(modal, "  error: 'red',\n", "  unconfirmed: 'amber',\n")
modal = after(modal, "  red: '#e0584f',\n", "  amber: '#b7740c',\n")
modal = swap(modal, "v === 'success' || v === 'error' ? 'result'", () => "v === 'success' || v === 'error' || v === 'unconfirmed' ? 'result'")
modal = after(modal, '  onRetry: () => void\n', '  onCheckAgain: () => void\n  onClose: () => void\n')
modal = after(modal, '  onRetry,\n', '  onCheckAgain,\n  onClose,\n')
modal = before(modal, '    setShownView(flow)\n  }, [flow])', '    setCardLeaving(false)\n')
modal = before(modal, "    : 'Payment Failed'", "    : view === 'unconfirmed' ? 'Still Confirming'\n")

modal = before(modal, '              <h2 className="pm-headline">', `              {view === 'unconfirmed' && (
                <svg className="pm-badge" viewBox="0 0 84 84" aria-hidden="true">
                  <circle className="pm-badge-circle" cx="42" cy="42" r="37" />
                  <path className="pm-badge-tick" d="M42 24 L42 44 L55 52" />
                </svg>
              )}

`)
modal = before(modal, '              </h2>', "                {view === 'unconfirmed' && 'Don’t pay again yet'}\n")
modal = before(modal, "                {view === 'error' && errMsg}", "                {view === 'unconfirmed' &&\n                  'We haven’t received M-Pesa’s confirmation. Check your messages, then tap Check again. If no money left your account, you can refresh the page and retry.'}\n")
modal = before(modal, "              {view === 'error' && (\n                <button", `              {view === 'unconfirmed' && (
                <>
                  <button type="button" className="pm-btn" onClick={onCheckAgain}>
                    Check again
                  </button>
                  <button type="button" className="pm-btn" style={{ marginTop: 10 }} onClick={onClose}>
                    Close
                  </button>
                </>
              )}

`)
}

// Everything matched, so save (with backups)
writeFileSync(pagePath + '.bak', pageOld)
writeFileSync(modalPath + '.bak', modalOld)
writeFileSync(pagePath, page)
writeFileSync(modalPath, modal)
console.log('Done. Updated both files; originals saved as .bak')