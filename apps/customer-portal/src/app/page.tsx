'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ChevronRight,
  FileText,
  X,
  CheckCircle,
  Download,
  Search,
  AlertCircle,
  Clock as ClockIcon,
  MapPin,
  Navigation,
  ExternalLink,
  Smartphone,
  ShieldCheck,
  ChevronLeft,
  FileCheck,
  Home,
  UserCheck,
  Receipt,
  ChevronDown,
  Award,
  ShieldAlert,
  Mail,
  MessageCircle
} from 'lucide-react'
import { getKraErrorMessage } from '@/lib/krataxErrors'

import Navbar from '@/components/Navbar'
import PaymentStatusModal from '@/components/PaymentStatusModal'

// --- Config -------------
const XECOFLOW_PAY_BASE = process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL || 'https://xecoflow-pay.onrender.com'

const TAXPAYER_TYPES = [
  { label: 'Kenyan Citizen', code: 'KE' },
  { label: 'Kenyan Resident', code: 'NKE' },
  { label: 'Non-Resident', code: 'NKENR' },
  { label: 'Company', code: 'COMP' },
]

// Support WhatsApp number (digits only, international format, no + or spaces)
const SUPPORT_WHATSAPP = '254184790476'
const SUPPORT_MESSAGE = 'Hello Taxflow Support, I need help with...'
const SUPPORT_URL = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`

const REPRINT_FEE = 25
const REPRINT_WINDOW = { startHour: 8, startMin: 0, endHour: 18, endMin: 30 }

function isReprintWindowOpen(): boolean {
  const now = new Date()
  const minutesNow = now.getHours() * 60 + now.getMinutes()
  const startMinutes = REPRINT_WINDOW.startHour * 60 + REPRINT_WINDOW.startMin
  const endMinutes = REPRINT_WINDOW.endHour * 60 + REPRINT_WINDOW.endMin
  return minutesNow >= startMinutes && minutesNow <= endMinutes
}

// Normalise a Kenyan phone number to 2547XXXXXXXX / 2541XXXXXXXX format
function normalizeKenyanPhone(input: string): string {
  const digits = input.replace(/\D/g, '')
  if (digits.startsWith('254')) return digits
  if (digits.startsWith('0')) return '254' + digits.slice(1)
  if (digits.length === 9) return '254' + digits
  return digits
}

interface PinResult {
  kraPin: string
  taxpayerName: string
  taxpayerType: string
  taxpayerId: string
}

interface VerifyResult {
  kraPin: string
  taxpayerName: string
  taxpayerType: string
  status: string
}

interface Obligation {
  id: string
  name: string
  type: string
}

interface ExemptionResult {
  response_message: string
  response_code: string
  cert_no?: string
  cert_expiry_date?: string
  cert_eff_date?: string
  cert_issue_date?: string | number
}

type ReprintFlowState = 'idle' | 'processing' | 'pending' | 'success' | 'error' | 'unconfirmed'

export default function Taxflow() {
  const [activeCard, setActiveCard] = useState<number | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false)

  // Location
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null)
  const [locationError, setLocationError] = useState('')
  const [isLocating, setIsLocating] = useState(false)

  // Modals
  const [showKRAPopup, setShowKRAPopup] = useState(false)
  const [showCheckStatus, setShowCheckStatus] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showComingSoon, setShowComingSoon] = useState(false)
  const [comingSoonTitle, setComingSoonTitle] = useState('')
  const [showFindPINForm, setShowFindPINForm] = useState(false)
  const [showNearestCyberForm, setShowNearestCyberForm] = useState(false)

  // Find KRA PIN
  const [pinId, setPinId] = useState('')
  const [taxpayerType, setTaxpayerType] = useState('KE')
  const [isLoadingPin, setIsLoadingPin] = useState(false)
  const [showPinResult, setShowPinResult] = useState(false)
  const [pinResult, setPinResult] = useState<PinResult | null>(null)
  const [pinError, setPinError] = useState('')
  const [copied, setCopied] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  // Verify KRA PIN
  const [showVerifyForm, setShowVerifyForm] = useState(false)
  const [verifyPin, setVerifyPin] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null)
  const [verifyError, setVerifyError] = useState('')

  // Check Obligations
  const [showObligationsForm, setShowObligationsForm] = useState(false)
  const [obligationsPin, setObligationsPin] = useState('')
  const [isFetchingObligations, setIsFetchingObligations] = useState(false)
  const [obligationsResult, setObligationsResult] = useState<Obligation[] | null>(null)
  const [obligationsError, setObligationsError] = useState('')

  // Verify Certificate & Licenses
  const [showVerifyCertForm, setShowVerifyCertForm] = useState(false)
  const [certType, setCertType] = useState('tcc')
  const [certNumber, setCertNumber] = useState('')
  const [certPin, setCertPin] = useState('')
  const [isVerifyingCert, setIsVerifyingCert] = useState(false)
  const [certResult, setCertResult] = useState<any>(null)
  const [certError, setCertError] = useState('')

  // Tax Exemption Status
  const [showExemptionForm, setShowExemptionForm] = useState(false)
  const [exemptionPin, setExemptionPin] = useState('')
  const [isFetchingExemption, setIsFetchingExemption] = useState(false)
  const [exemptionResult, setExemptionResult] = useState<ExemptionResult | null>(null)
  const [exemptionError, setExemptionError] = useState('')

  // My Tax Station
  const [showStationForm, setShowStationForm] = useState(false)
  const [stationPin, setStationPin] = useState('')
  const [isFetchingStation, setIsFetchingStation] = useState(false)
  const [stationResult, setStationResult] = useState<{ kraPin: string; stationName: string } | null>(null)
  const [stationError, setStationError] = useState('')




  // -- Lookup mode: 'id' = fetch PIN (free), 'pin' = request cert (KES 25) --
  const [lookupMode, setLookupMode] = useState<'id' | 'pin'>('id')

  // -- Reprint Form (modal flow) --
  const [showReprintForm, setShowReprintForm] = useState(false)
  const [reprintFullName, setReprintFullName] = useState('')
  const [reprintIdOrPin, setReprintIdOrPin] = useState('')
  const [reprintWhatsApp, setReprintWhatsApp] = useState('')
  const [reprintPaymentNo, setReprintPaymentNo] = useState('')
  const [reprintError, setReprintError] = useState('')

  // -- Reprint-only form (KRA PIN mode) -- WhatsApp delivery only
  const [reprintOnlyWhatsApp, setReprintOnlyWhatsApp] = useState('')
  const [reprintOnlyEmail, setReprintOnlyEmail] = useState('')
  const [reprintOnlyPaymentNo, setReprintOnlyPaymentNo] = useState('')
  const [reprintOnlyError, setReprintOnlyError] = useState('')

  // -- Reprint Flow State Machine --
  const [reprintFlow, setReprintFlow] = useState<ReprintFlowState>('idle')
  const [reprintPollCount, setReprintPollCount] = useState(0)
  const [reprintSuccess, setReprintSuccess] = useState<{
    amount: number
    receipt: string | null
    deliveryDestination: string
    method: string
  } | null>(null)

  // --- Pay with Tokens state ---
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [tokenPayOpen, setTokenPayOpen] = useState(false)
  const [tokenInput, setTokenInput] = useState('')
  const [tokenPayEmail, setTokenPayEmail] = useState('')
  const [tokenPayWhatsApp, setTokenPayWhatsApp] = useState('')
  const [tokenPayPin, setTokenPayPin] = useState('')
  const [tokenBalance, setTokenBalance] = useState<number | null>(null)
  const [tokenChecking, setTokenChecking] = useState(false)
  const [tokenPaying, setTokenPaying] = useState(false)
  const [tokenPayError, setTokenPayError] = useState('')
  const [tokenPaySuccess, setTokenPaySuccess] = useState<{ amount: number; balance: number | null; whatsapp: string } | null>(null)
  const TOKEN_REPRINT_COST = 19

  const reprintPollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // A charge we have started but M-Pesa has not yet confirmed or rejected
  const openPaymentRef = useRef<{ requestId: string; destination: string } | null>(null)

  // Tracking
  const [trackingNumber, setTrackingNumber] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [orderStatus, setOrderStatus] = useState('')
  const [showOrderResult, setShowOrderResult] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  // Countdown
  const TOTAL_SECONDS = 75
  const [countdown, setCountdown] = useState(TOTAL_SECONDS)
  const [isCounting, setIsCounting] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [countdownStartTime, setCountdownStartTime] = useState<number | null>(null)

  // Forms
  const [paymentData, setPaymentData] = useState({ phoneNumber: '', amount: REPRINT_FEE })

  // Show "Pay with Tokens" only to logged-in users
  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => setIsLoggedIn(r.ok))
      .catch(() => setIsLoggedIn(false))
  }, [])

  // Cleanup on unmount
  useEffect(
    () => () => {
      if (reprintPollRef.current) clearInterval(reprintPollRef.current)
    },
    []
  )

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const urlTracking = urlParams.get('ref')
    if (urlTracking) {
      setTrackingNumber(urlTracking)
      setSearchInput(urlTracking)
      setTimeout(() => handleTrackRequest(urlTracking), 500)
    } else {
      const savedTracking = localStorage.getItem('taxflow_last_reference')
      if (savedTracking) {
        setTrackingNumber(savedTracking)
        setSearchInput(savedTracking)
      }
    }
    const savedCountdown = localStorage.getItem('taxflow_countdown_state')
    if (savedCountdown) {
      try {
        const state = JSON.parse(savedCountdown)
        const elapsed = Math.floor((Date.now() - state.startTime) / 1000)
        const remaining = Math.max(0, state.totalSeconds - elapsed)
        if (remaining > 0) {
          setCountdown(remaining)
          setIsCounting(true)
          setCountdownStartTime(state.startTime)
          if (state.trackingNumber) {
            setTrackingNumber(state.trackingNumber)
            setSearchInput(state.trackingNumber)
            setOrderStatus(`Processing... ${formatTime(remaining)} remaining`)
          }
        } else if (remaining === 0 && state.trackingNumber) {
          setIsCounting(false)
          setIsReady(true)
          setOrderStatus('Ready for Download')
          localStorage.removeItem('taxflow_countdown_state')
          localStorage.setItem('taxflow_completed_state', JSON.stringify({
            trackingNumber: state.trackingNumber, completed: true, timestamp: Date.now()
          }))
        }
      } catch (e) { console.error('Error restoring countdown state:', e) }
    }
    const savedCompleted = localStorage.getItem('taxflow_completed_state')
    if (savedCompleted) {
      try {
        const completedState = JSON.parse(savedCompleted)
        if (completedState.completed && completedState.trackingNumber) {
          setIsReady(true)
          setIsCounting(false)
          setTrackingNumber(completedState.trackingNumber)
          setSearchInput(completedState.trackingNumber)
          setOrderStatus('Ready for Download')
        }
      } catch (e) { console.error('Error restoring completed state:', e) }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (trackingNumber) localStorage.setItem('taxflow_last_reference', trackingNumber)
  }, [trackingNumber])

  useEffect(() => {
    if (isCounting && trackingNumber && countdownStartTime) {
      localStorage.setItem('taxflow_countdown_state', JSON.stringify({
        startTime: countdownStartTime,
        totalSeconds: TOTAL_SECONDS,
        trackingNumber,
        isReady,
      }))
    }
  }, [isCounting, countdown, trackingNumber, countdownStartTime, isReady])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isCounting && countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => {
          const newValue = prev - 1
          if (newValue <= 0) {
            setIsCounting(false)
            setIsReady(true)
            setOrderStatus('Ready for Download')
            localStorage.removeItem('taxflow_countdown_state')
            localStorage.setItem('taxflow_completed_state', JSON.stringify({
              trackingNumber, completed: true, timestamp: Date.now()
            }))
            return 0
          }
          setOrderStatus(`Processing... ${formatTime(newValue)} remaining`)
          return newValue
        })
      }, 1000)
    }
    return () => { if (interval) clearInterval(interval) }
  }, [isCounting, countdown, trackingNumber])

  const handleFindNearestCyber = () => {
    setShowNearestCyberForm(true)
    setIsLocating(true)
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      setIsLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude })
        setIsLocating(false)
      },
      () => {
        setLocationError('Unable to retrieve your location. Please enable location access.')
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pinId.trim()) return

    if (!agreedToTerms) {
      setPinError('You must agree to the Terms and Conditions to proceed.')
      return
    }

    setIsLoadingPin(true)
    setShowPinResult(false)
    setPinError('')
    setPinResult(null)

    try {
      const res = await fetch(`/api/kra/pin/fetch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taxpayerType,
          taxpayerId: pinId.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        setPinError(getKraErrorMessage(data, res.status))
        return
      }
      const result: PinResult = {
        kraPin: data.data.kraPin,
        taxpayerName: data.data.taxpayerName,
        taxpayerType: data.data.taxpayerType,
        taxpayerId: data.data.taxpayerId,
      }
      setPinResult(result)
      setShowPinResult(true)
    } catch (err) {
      console.error('[KRA PIN] fetch error', err)
      setPinError('Network error. Please check your connection and try again.')
    } finally {
      setIsLoadingPin(false)
    }
  }

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanPin = verifyPin.trim().toUpperCase()
    if (!cleanPin || cleanPin.length < 10) {
      setVerifyError('Please enter a valid KRA PIN (e.g. A0123456789Z).')
      return
    }

    setIsVerifying(true)
    setVerifyError('')
    setVerifyResult(null)

    try {
      const res = await fetch(`/api/kra/pin/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kraPin: cleanPin,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.success) {
        setVerifyError(getKraErrorMessage(data, res.status))
        return
      }

      setVerifyResult({
        kraPin: data.data.kraPin,
        taxpayerName: data.data.taxpayerName,
        taxpayerType: data.data.taxpayerType,
        status: data.data.status,
      })
    } catch (err) {
      console.error('[KRA VERIFY] error', err)
      setVerifyError('Network error. Please check your connection and try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  const resetVerifyForm = () => {
    setVerifyPin('')
    setVerifyResult(null)
    setVerifyError('')
    setIsVerifying(false)
  }

  const handleObligationsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanPin = obligationsPin.trim().toUpperCase()
    if (!cleanPin || cleanPin.length < 10) {
      setObligationsError('Please enter a valid KRA PIN (e.g. A0123456789Z).')
      return
    }

    setIsFetchingObligations(true)
    setObligationsError('')
    setObligationsResult(null)

    try {
      const res = await fetch(`/api/kra/pin/obligations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kraPin: cleanPin,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.success) {
        setObligationsError(getKraErrorMessage(data, res.status))
        return
      }

      setObligationsResult(data.data.obligations)
    } catch (err) {
      console.error('[KRA OBLIGATIONS] error', err)
      setObligationsError('Network error. Please check your connection and try again.')
    } finally {
      setIsFetchingObligations(false)
    }
  }

  const resetObligationsForm = () => {
    setObligationsPin('')
    setObligationsResult(null)
    setObligationsError('')
    setIsFetchingObligations(false)
  }

  // -- Handlers for Verify Certificate --
  const handleVerifyCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanCertNo = certNumber.trim()
    const cleanPin = certPin.trim().toUpperCase()

    if (!cleanCertNo) {
      setCertError(`Please enter a valid ${certType === 'tcc' ? 'Certificate' : 'Invoice'} Number.`)
      return
    }
    if (!cleanPin || cleanPin.length < 10) {
      setCertError('Please enter a valid KRA PIN (e.g. A0123456789Z).')
      return
    }

    setIsVerifyingCert(true)
    setCertError('')
    setCertResult(null)

    try {
      const res = await fetch(`/api/kra/tcc/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: certType,
          tccNumber: cleanCertNo,
          kraPIN: cleanPin,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.success) {
        setCertError(data?.error?.message || 'Verification failed. Document not found or invalid.')
        return
      }

      setCertResult(data.data)
    } catch (err) {
      console.error('[KRA CERT VERIFY] error', err)
      setCertError('Network error. Please check your connection and try again.')
    } finally {
      setIsVerifyingCert(false)
    }
  }

  const resetVerifyCertForm = () => {
    setCertNumber('')
    setCertPin('')
    setCertResult(null)
    setCertError('')
    setIsVerifyingCert(false)
  }

  // -- Handlers for Tax Exemption --
  const handleExemptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanPin = exemptionPin.trim().toUpperCase()

    if (!cleanPin || cleanPin.length < 10) {
      setExemptionError('Please enter a valid KRA PIN (e.g. A0123456789Z).')
      return
    }

    setIsFetchingExemption(true)
    setExemptionError('')
    setExemptionResult(null)

    try {
      const res = await fetch(`/api/kra/itexemption/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: cleanPin,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.success) {
        if (data?.error?.code === '900' || data?.data?.response_code === '900') {
           setExemptionResult({
             response_code: '900',
             response_message: 'No valid exemption certificate found.'
           })
           return
        }
        setExemptionError(getKraErrorMessage(data, res.status))
        return
      }

      setExemptionResult({
        response_code: data.data.response_code,
        response_message: data.data.response_message,
        cert_no: data.data.cert_no,
        cert_expiry_date: data.data.cert_expiry_date,
        cert_eff_date: data.data.cert_eff_date,
        cert_issue_date: data.data.cert_issue_date
      })
    } catch (err) {
      console.error('[KRA EXEMPTION] error', err)
      setExemptionError('Network error. Please check your connection and try again.')
    } finally {
      setIsFetchingExemption(false)
    }
  }

  const resetExemptionForm = () => {
    setExemptionPin('')
    setExemptionResult(null)
    setExemptionError('')
    setIsFetchingExemption(false)
  }

  // -- Handlers for My Tax Station --
  const handleStationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanPin = stationPin.trim().toUpperCase()

    if (!cleanPin || cleanPin.length < 10) {
      setStationError('Please enter a valid KRA PIN (e.g. A0123456789Z).')
      return
    }

    setIsFetchingStation(true)
    setStationError('')
    setStationResult(null)

    try {
      const res = await fetch(`/api/kra/station/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kraPin: cleanPin,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data.success) {
        setStationError(getKraErrorMessage(data, res.status))
        return
      }

      setStationResult({
        kraPin: data.data.kraPin,
        stationName: data.data.stationName,
      })
    } catch (err) {
      console.error('[KRA STATION] error', err)
      setStationError('Network error. Please check your connection and try again.')
    } finally {
      setIsFetchingStation(false)
    }
  }

  const resetStationForm = () => {
    setStationPin('')
    setStationResult(null)
    setStationError('')
    setIsFetchingStation(false)
  }

  // -- KRA PIN mode: pay KES 25 and receive the certificate on WhatsApp --
  const handlePinModeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setReprintOnlyError('')

    // Prevent double submits while a payment is in flight
    if (reprintFlow === 'processing' || reprintFlow === 'pending') return
    if (openPaymentRef.current) {
      setReprintFlow('unconfirmed')
      return
    }

    const cleanPin = pinId.trim().toUpperCase()
    if (!cleanPin || cleanPin.length < 10) {
      setReprintOnlyError('Please enter a valid KRA PIN (e.g. A0123456789Z).')
      return
    }

    if (!reprintOnlyEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reprintOnlyEmail.trim())) {
      setReprintOnlyError('Please enter a valid email address.')
      return
    }

    const cleanWhatsApp = reprintOnlyWhatsApp.replace(/\D/g, '')
    if (cleanWhatsApp.length < 9) {
      setReprintOnlyError('Please enter a valid WhatsApp number.')
      return
    }

    const cleanPhone = reprintOnlyPaymentNo.replace(/\D/g, '')
    if (cleanPhone.length < 9) {
      setReprintOnlyError('Please enter a valid M-Pesa payment number.')
      return
    }

    const whatsappNumber = normalizeKenyanPhone(reprintOnlyWhatsApp)

    setReprintFlow('processing')

    try {
      const payload = {
        fullName: 'KRA PIN Customer',
        idOrPin: cleanPin,
        email: reprintOnlyEmail.trim(),
        whatsapp: whatsappNumber,
        deliveryMethod: 'whatsapp',
        paymentPhone: reprintOnlyPaymentNo.trim(),
      }

      const res = await fetch(`${XECOFLOW_PAY_BASE}/v1/kratax/reprint/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data?.success || !data?.data?.request_id) {
        setReprintFlow('error')
        setReprintOnlyError(data?.error?.message || 'Could not process the reprint request.')
        return
      }

      const requestId = data.data.request_id
      setReprintFlow('pending')
      startReprintPolling(requestId, whatsappNumber)
    } catch (err) {
      console.error('[REPRINT-PIN] init error', err)
      setReprintFlow('error')
      setReprintOnlyError('Something went wrong. Please try again.')
    }
  }

  const handleCopyPin = () => {
    if (!pinResult) return
    navigator.clipboard.writeText(pinResult.kraPin)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Jump from the free PIN result to the paid reprint section, autofilling the PIN just found
  const handleGoToReprint = () => {
    if (!pinResult) return
    setPinError('')
    setReprintOnlyError('')
    setReprintFlow('idle')
    setReprintSuccess(null)
    setReprintPollCount(0)
    setShowPinResult(false)
    setPinId(pinResult.kraPin.toUpperCase())
    setLookupMode('pin')
  }

  const handleOpenReprintForm = () => {
    if (pinResult) {
      const parts = (pinResult.taxpayerName || '').trim().split(/\s+/)
      const maskedName = parts.map((part, index) => {
        if (index === 0) return part
        if (part.length <= 1) return part
        return part[0] + '*'.repeat(part.length - 1)
      }).join(' ')

      setReprintFullName(maskedName)
      setReprintIdOrPin(pinResult.taxpayerId || '')
    }
    setReprintWhatsApp('')
    setReprintPaymentNo('')
    setReprintError('')
    setReprintFlow('idle')
    setReprintSuccess(null)
    setReprintPollCount(0)
    setShowReprintForm(true)
  }

  // deliveryDestination is passed in explicitly to avoid stale state inside the interval
  const startReprintPolling = (requestId: string, deliveryDestination: string) => {
    openPaymentRef.current = { requestId, destination: deliveryDestination }
    setReprintPollCount(0)
    if (reprintPollRef.current) clearInterval(reprintPollRef.current)

    const POLL_INTERVAL_MS = 2500
    const POLL_MAX_ATTEMPTS = 40

    reprintPollRef.current = setInterval(async () => {
      setReprintPollCount((prev) => {
        if (prev + 1 >= POLL_MAX_ATTEMPTS && reprintPollRef.current) {
          clearInterval(reprintPollRef.current)
          reprintPollRef.current = null
          setReprintFlow('unconfirmed')
        }
        return prev + 1
      })

      try {
        const res = await fetch(
          `${XECOFLOW_PAY_BASE}/v1/kratax/reprint/status/${requestId}`
        )
        const data = await res.json().catch(() => ({}))
        const status = data?.data?.status

        if (status === 'paid') {
          openPaymentRef.current = null
          if (reprintPollRef.current) {
            clearInterval(reprintPollRef.current)
            reprintPollRef.current = null
          }
          setReprintSuccess({
            amount: data.data.amount || REPRINT_FEE,
            receipt: data.data.mpesa_receipt || null,
            deliveryDestination,
            method: 'WhatsApp',
          })
          setReprintFlow('success')
          setShowReprintForm(false)
        } else if (status === 'failed') {
          openPaymentRef.current = null
          if (reprintPollRef.current) {
            clearInterval(reprintPollRef.current)
            reprintPollRef.current = null
          }
          setReprintFlow('error')
          const failMsg = data.data.result_desc || 'Payment failed. Please try again.'
          setReprintError(failMsg)
          setReprintOnlyError(failMsg)
        }
      } catch {
        // transient network error - keep polling
      }
    }, POLL_INTERVAL_MS)
  }

  // -- Modal reprint flow (from "Reprint KRA Certificate" button) -- WhatsApp delivery
  const handleReprintSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setReprintError('')

    if (reprintFlow === 'processing' || reprintFlow === 'pending') return
    if (openPaymentRef.current) {
      setReprintFlow('unconfirmed')
      return
    }

    const cleanWhatsApp = reprintWhatsApp.replace(/\D/g, '')
    if (cleanWhatsApp.length < 9) {
      setReprintError('Please enter a valid WhatsApp number.')
      return
    }

    const cleanPayment = reprintPaymentNo.replace(/\D/g, '')
    if (cleanPayment.length < 9) {
      setReprintError('Please enter a valid M-Pesa payment number.')
      return
    }

    const whatsappNumber = normalizeKenyanPhone(reprintWhatsApp)

    setReprintFlow('processing')

    try {
      const res = await fetch(`${XECOFLOW_PAY_BASE}/v1/kratax/reprint/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: reprintFullName.trim(),
          idOrPin: reprintIdOrPin.trim(),
          email: null,
          whatsapp: whatsappNumber,
          paymentPhone: reprintPaymentNo.trim(),
          deliveryMethod: 'whatsapp',
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok || !data?.success || !data?.data?.request_id) {
        setReprintFlow('error')
        setReprintError(data?.error?.message || 'Could not process the reprint request.')
        return
      }

      const requestId = data.data.request_id
      setReprintFlow('pending')
      setShowReprintForm(false)
      startReprintPolling(requestId, whatsappNumber)
    } catch (err) {
      console.error('[REPRINT] init error', err)
      setReprintFlow('error')
      setReprintError('Something went wrong. Please try again.')
    }
  }

  const resetReprintForm = () => {
    if (reprintPollRef.current) {
      clearInterval(reprintPollRef.current)
      reprintPollRef.current = null
    }
    setShowReprintForm(false)
    setReprintFullName('')
    setReprintIdOrPin('')
    setReprintWhatsApp('')
    setReprintPaymentNo('')
    setReprintError('')
    setReprintFlow('idle')
    setReprintSuccess(null)
    setReprintPollCount(0)
  }

  const handleCheckAgain = () => {
    const open = openPaymentRef.current
    if (!open) return
    setReprintFlow('pending')
    startReprintPolling(open.requestId, open.destination) // status check only, no new charge
  }

  // --- Pay with Tokens ---
  const openTokenPay = () => {
    setTokenPayError('')
    setTokenPaySuccess(null)
    setTokenPayPin(pinId.trim().toUpperCase())
    setTokenPayEmail(reprintOnlyEmail.trim())
    setTokenPayWhatsApp(reprintOnlyWhatsApp.trim())
    setTokenInput('')
    setTokenBalance(null)
    setTokenPayOpen(true)
  }

  const validateTokenId = async () => {
    const t = tokenInput.trim().toUpperCase()
    if (!t) return
    setTokenChecking(true)
    setTokenPayError('')
    try {
      const res = await fetch(`/api/taxflow/user-token/${encodeURIComponent(t)}`, { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        setTokenBalance(null)
        setTokenPayError(data?.error?.message || 'Invalid token ID.')
      } else {
        setTokenBalance(Number(data.balance ?? 0))
      }
    } catch {
      setTokenPayError('Could not validate token. Try again.')
    } finally {
      setTokenChecking(false)
    }
  }

  const handlePayWithTokens = async () => {
    if (tokenPaying) return
    setTokenPayError('')
    const t = tokenInput.trim().toUpperCase()
    if (!t) return setTokenPayError('Enter your Token ID.')
    if (tokenPayPin.trim().length < 10) return setTokenPayError('Enter a valid KRA PIN.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tokenPayEmail.trim())) return setTokenPayError('Enter a valid email address.')
    if (tokenPayWhatsApp.replace(/\D/g, '').length < 9) return setTokenPayError('Enter a valid WhatsApp number.')
    if (tokenBalance !== null && tokenBalance < TOKEN_REPRINT_COST) {
      return setTokenPayError(`You have ${tokenBalance.toFixed(2)} tokens. Need ${TOKEN_REPRINT_COST}. Please top up.`)
    }
    setTokenPaying(true)
    try {
      const res = await fetch('/api/taxflow/reprint/with-tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: t,
          email: tokenPayEmail.trim(),
          kraPin: tokenPayPin.trim().toUpperCase(),
          whatsapp: normalizeKenyanPhone(tokenPayWhatsApp),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        setTokenPayError(data?.error?.message || 'Could not process token payment.')
        return
      }
      setTokenPaySuccess({
        amount: Number(data.charged ?? TOKEN_REPRINT_COST),
        balance: data.balance != null ? Number(data.balance) : null,
        whatsapp: data.whatsapp || tokenPayWhatsApp.trim(),
      })
    } catch {
      setTokenPayError('Network error. Check your token balance before trying again.')
    } finally {
      setTokenPaying(false)
    }
  }

  const handlePaymentRetry = () => {
    setReprintFlow('idle')
    setReprintError('')
    setReprintOnlyError('')
    setReprintPollCount(0)
  }

  const resetPinForm = () => {
    setPinId('')
    setTaxpayerType('KE')
    setShowPinResult(false)
    setIsLoadingPin(false)
    setPinError('')
    setPinResult(null)
    setCopied(false)
    setAgreedToTerms(false)
    setReprintOnlyWhatsApp('')
    setReprintOnlyEmail('')
    setReprintOnlyPaymentNo('')
    setReprintOnlyError('')
    setReprintFlow('idle')
    setLookupMode('id')
    resetReprintForm()
  }

  const maskName = (name: string) => {
    if (!name) return ''
    const parts = name.trim().split(/\s+/)
    return parts.map((part, index) => {
      if (index === 0) return part
      if (part.length <= 1) return part
      return part[0] + '*'.repeat(part.length - 1)
    }).join(' ')
  }

  const serviceCards = [
    { title: 'Find My KRA PIN', desc: 'Retrieve your KRA PIN instantly', tag: 'Free', color: 'bg-sky-50 border-sky-200', hover: 'hover:border-sky-400 hover:shadow-sky-100', onClick: () => setShowFindPINForm(true), isActive: true },
    { title: 'Verify KRA PIN', desc: 'Confirm a KRA PIN is valid', tag: 'NEW', color: 'bg-violet-50 border-violet-200', hover: 'hover:border-violet-400 hover:shadow-violet-100', onClick: () => setShowVerifyForm(true), isActive: true },
    { title: 'Check My Obligations', desc: 'View all your active tax obligations', tag: 'NEW', color: 'bg-emerald-50 border-emerald-200', hover: 'hover:border-emerald-400 hover:shadow-emerald-100', onClick: () => setShowObligationsForm(true), isActive: true },
    { title: 'Verify KRA Certificates and Licenses', desc: 'Verify Fake TCC and eTIMS Invoice', tag: 'NEW', color: 'bg-rose-50 border-rose-200', hover: 'hover:border-rose-400 hover:shadow-rose-100', onClick: () => setShowVerifyCertForm(true), isActive: true },
    { title: 'Tax Exemption Status', desc: 'Check if you are exempted from Income Tax', tag: 'NEW', color: 'bg-amber-50 border-amber-200', hover: 'hover:border-amber-400 hover:shadow-amber-100', onClick: () => setShowExemptionForm(true), isActive: true },
    { title: 'My Tax Station Office', desc: 'Find your assigned KRA tax station', tag: 'NEW', color: 'bg-teal-50 border-teal-200', hover: 'hover:border-teal-400 hover:shadow-teal-100', onClick: () => setShowStationForm(true), isActive: true },
    { title: 'Request Kra Pin Certificate', desc: 'Request and download your certificate', tag: 'NEW', color: 'bg-indigo-50 border-indigo-200', hover: 'hover:border-indigo-400 hover:shadow-indigo-100', onClick: () => { setLookupMode('pin'); setShowFindPINForm(true) }, isActive: true },
    { title: 'Check My Tax Compliance', desc: 'View your overall tax compliance', color: 'bg-slate-100', onClick: () => { setComingSoonTitle('Check My Tax Compliance'); setShowComingSoon(true) }, isActive: false },
    { title: 'Nil Tax Automation', desc: 'Automate your nil tax returns seamlessly', color: 'bg-slate-100', onClick: () => { setComingSoonTitle('Nil Tax Automation'); setShowComingSoon(true) }, isActive: false },
    { title: 'Landlord Tax Management', desc: 'Manage and file your rental income tax', color: 'bg-slate-100', onClick: () => { setComingSoonTitle('Landlord Tax Management'); setShowComingSoon(true) }, isActive: false },
  ]

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setShowPayment(false)
    setShowFindPINForm(false)
    const year = new Date().getFullYear()
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    const trackNo = `TF-${year}-${randomNum}` // Or TAXFLOW-${year}-${randomNum}
    setTrackingNumber(trackNo)
    setSearchInput(trackNo)
    localStorage.setItem('taxflow_last_reference', trackNo)
    const url = new URL(window.location.href)
    url.searchParams.set('ref', trackNo)
    window.history.pushState({}, '', url.toString())
    const startTime = Date.now()
    setCountdownStartTime(startTime)
    setCountdown(TOTAL_SECONDS)
    setIsReady(false)
    setOrderStatus(`Processing... ${formatTime(TOTAL_SECONDS)} remaining`)
    setIsCounting(true)
    localStorage.setItem('taxflow_countdown_state', JSON.stringify({
      startTime, totalSeconds: TOTAL_SECONDS, trackingNumber: trackNo, isReady: false,
    }))
    setShowSuccess(true)
  }

  const handleTrackRequest = (input?: string) => {
    const searchTerm = input || searchInput
    if (!searchTerm || searchTerm.trim() === '') {
      alert('Please enter a Reference Number or M-Pesa Receipt Number')
      return
    }
    setIsSearching(true)
    setTimeout(() => {
      setIsSearching(false)
      const savedCompleted = localStorage.getItem('taxflow_completed_state')
      if (savedCompleted) {
        try {
          const completedState = JSON.parse(savedCompleted)
          if (completedState.trackingNumber === searchTerm && completedState.completed) {
            setOrderStatus('Ready for Download')
            setIsReady(true)
            setIsCounting(false)
            setShowOrderResult(true)
            setTrackingNumber(searchTerm)
            localStorage.setItem('taxflow_last_reference', searchTerm)
            return
          }
        } catch (e) { console.error('Error parsing completed state:', e) }
      }
      const savedCountdown = localStorage.getItem('taxflow_countdown_state')
      let remainingTime = 0
      let isDocReady = false
      if (savedCountdown) {
        try {
          const state = JSON.parse(savedCountdown)
          if (state.trackingNumber === searchTerm) {
            const elapsed = Math.floor((Date.now() - state.startTime) / 1000)
            remainingTime = Math.max(0, state.totalSeconds - elapsed)
            isDocReady = remainingTime === 0
          }
        } catch (e) { console.error('Error parsing countdown state:', e) }
      }
      if (isDocReady) {
        setOrderStatus('Ready for Download')
        setIsReady(true)
        setIsCounting(false)
        localStorage.removeItem('taxflow_countdown_state')
        localStorage.setItem('taxflow_completed_state', JSON.stringify({
          trackingNumber: searchTerm, completed: true, timestamp: Date.now()
        }))
      } else if (remainingTime > 0) {
        setOrderStatus(`Processing... ${formatTime(remainingTime)} remaining`)
        setIsCounting(true)
        setIsReady(false)
        setCountdown(remainingTime)
      } else {
        setOrderStatus('Processing')
      }
      setShowOrderResult(true)
      setTrackingNumber(searchTerm)
      localStorage.setItem('taxflow_last_reference', searchTerm)
    }, 1500)
  }

  const handleDownload = () => alert('Your KRA certificate is downloading...')

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  // Shared "payment in progress" flag for the KRA PIN (paid) mode
  const isPaymentBusy = reprintFlow === 'processing' || reprintFlow === 'pending'

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* -------- HEADER (shared component) -------- */}
      <Navbar onSearchClick={() => setShowCheckStatus(true)} />

      {/* -------- MAIN CONTENT -------- */}
      <main className="flex-1 w-full relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-blue-100/40 blur-[100px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-20">
          <div className={`transition-all duration-1000 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">

              <div className="max-w-2xl mx-auto lg:mx-0">
                <div className="inline-flex items-center gap-2 bg-white text-blue-700 text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full mb-6 shadow-sm ring-1 ring-slate-200/60 uppercase tracking-wide">
                  <span>Official KRA Ushuru Mashinani Partner</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#0a2540] leading-[1.1] mb-6 tracking-tight">
                  From Tax Complexity
                  <br />
                  <span className="text-blue-600">
                    to Simplicity.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 mb-8 leading-relaxed max-w-lg">
                  Fulfilling your tax obligations shouldn't be complicated. Through the{' '}
                  <span className="font-semibold text-slate-800">Ushuru Mashinani</span> initiative,
                  Taxflow Africa simplifies KRA processes so you can file returns, get your KRA PIN,
                  and stay compliant from anywhere.
                </p>

                <div className="mt-8">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4">
                    Useful Links
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 max-w-lg">
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0a2540]">New PIN Registration</h3>
                      <p className="text-[13px] text-slate-600 mt-1">
                        To get a new PIN, <Link href="#new-pin" className="text-blue-600 hover:underline">Click Here</Link>
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0a2540]">Tax Calculator</h3>
                      <p className="text-[13px] text-slate-600 mt-1">
                        Calculate your taxes, <Link href="#tax-calculator" className="text-blue-600 hover:underline">Click Here</Link>
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0a2540]">WhatsApp Tax Automation</h3>
                      <p className="text-[13px] text-slate-600 mt-1">
                        Automate via WhatsApp, <Link href="#whatsapp-tax" className="text-blue-600 hover:underline">Click Here</Link>
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0a2540]">Verify eTIMS Invoice</h3>
                      <p className="text-[13px] text-slate-600 mt-1">
                        Check an eTIMS invoice, <Link href="#verify-etims" className="text-blue-600 hover:underline">Click Here</Link>
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0a2540]">Verify Exemption Cert</h3>
                      <p className="text-[13px] text-slate-600 mt-1">
                        Validate a certificate, <Link href="#verify-exemption" className="text-blue-600 hover:underline">Click Here</Link>
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0a2540]">Check My Tax Station</h3>
                      <p className="text-[13px] text-slate-600 mt-1">
                        Find your station,{' '}
                        <button
                          type="button"
                          onClick={() => setShowStationForm(true)}
                          className="text-blue-600 hover:underline"
                        >
                          Click Here
                        </button>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full">
                <div className="lg:hidden">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4">
                    Select a service to begin:
                  </p>
                  <div className="space-y-3">
                    {serviceCards.map((card, i) => (
                      <button
                        key={i}
                        onClick={card.onClick}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border shadow-sm active:scale-[0.98] transition-all ${
                          card.isActive
                            ? `${card.color} border-slate-200`
                            : 'bg-slate-50 border-slate-200/60 opacity-80'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${card.isActive ? 'bg-white shadow-sm' : 'bg-slate-200'}`}>
                          <FileText className={`h-4 w-4 ${card.isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                        </div>
                        <div className="text-left flex-1">
                          <span className={`block text-sm font-bold ${card.isActive ? 'text-[#0a2540]' : 'text-slate-500'}`}>
                            {card.title}
                          </span>
                          <span className="block text-xs text-slate-500 mt-0.5">{card.desc}</span>
                        </div>
                        {card.isActive && card.tag && (
                          <span className={`text-[9px] font-bold px-2 py-1 rounded-full whitespace-nowrap uppercase tracking-wide flex-shrink-0 ${
                            card.tag === 'NEW'
                              ? 'text-red-700 bg-red-100'
                              : 'text-sky-700 bg-sky-100'
                          }`}>
                            {card.tag}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="hidden lg:block relative pr-8">
                  <div className="relative bg-white rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] ring-1 ring-slate-200/60 overflow-hidden">
                    <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-80" />

                    <div className="p-5 sm:p-6">
                      <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        {serviceCards.map((card, i) => (
                          <div
                            key={i}
                            className={`relative group/card cursor-pointer transition-all duration-300 ${!card.isActive ? 'opacity-90' : ''}`}
                            onClick={card.onClick}
                          >
                            <div className={`relative border rounded-xl p-4 flex flex-col transition-all duration-300 ${
                              card.isActive
                                ? `${card.color} ${card.hover} hover:shadow-md hover:-translate-y-0.5`
                                : 'bg-slate-100/50 border-slate-200 border-dashed hover:border-slate-300 hover:bg-slate-100'
                            }`}>
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h3 className={`font-bold text-sm ${card.isActive ? 'text-[#0a2540]' : 'text-slate-600'}`}>
                                  {card.title}
                                </h3>
                                {card.isActive && card.tag && (
                                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap uppercase tracking-wide flex-shrink-0 ${
                                    card.tag === 'NEW'
                                      ? 'text-red-700 bg-red-100 ring-1 ring-red-200/50'
                                      : 'text-sky-700 bg-sky-100 ring-1 ring-sky-200/50'
                                  }`}>
                                    {card.tag}
                                  </span>
                                )}
                                {!card.isActive && (
                                  <span className="text-[8px] font-bold text-slate-500 bg-slate-200/70 px-1.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 uppercase tracking-wide">
                                    Soon
                                  </span>
                                )}
                              </div>
                              <p className={`text-xs leading-snug ${card.isActive ? 'text-slate-600' : 'text-slate-500'}`}>
                                {card.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* -------- FOOTER -------- */}
      <footer className="w-full bg-[#0a2540] text-slate-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white tracking-tight text-sm">
                Taxflow<span className="text-blue-400">.</span>
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">
                &copy; {new Date().getFullYear()} Taxflow Africa. All rights reserved.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span className="text-slate-500">|</span>
              <span className="text-blue-400 font-medium">
                Official KRA Ushuru Mashinani Partner
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* ---------------- FLOATING SUPPORT (WhatsApp) ---------------- */}
      <a
        href={SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with support on WhatsApp"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 group flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white rounded-full shadow-lg shadow-emerald-900/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 pl-4 pr-4 py-3"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="text-sm font-semibold">Support</span>
      </a>

      {/* ---------------- FIXED CORNER ARROW (Spotify Style) ---------------- */}
      {!isSupplierDrawerOpen && (
        <div
          onClick={() => setIsSupplierDrawerOpen(true)}
          className="fixed right-0 top-1/2 -translate-y-1/2 w-6 h-16 bg-white rounded-l-xl shadow-[-4px_0_10px_rgba(0,0,0,0.1)] items-center justify-center cursor-pointer hover:bg-slate-50 transition-all z-40 hidden lg:flex border border-slate-200 border-r-0"
        >
          <ChevronLeft className="w-5 h-5 text-slate-500" />
        </div>
      )}

      {/* ---------------- SUPPLIER DRAWER ---------------- */}
      {isSupplierDrawerOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex justify-end" onClick={() => setIsSupplierDrawerOpen(false)}>
          <div className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col relative" onClick={(e) => e.stopPropagation()}>

            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-[#0a2540]">Supplier Compliance</h2>
              <button onClick={() => setIsSupplierDrawerOpen(false)} className="text-slate-500 hover:text-slate-800 p-1 bg-white rounded-full border border-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {[
                { title: 'Nil Tax Automation', icon: FileCheck },
                { title: 'Landlord Tax Management', icon: Home },
                { title: 'Supplier Verification Compliance', icon: UserCheck },
                { title: 'Exempted Tax Check', icon: ShieldCheck },
                { title: 'Business Invoice Track', icon: Receipt },
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setComingSoonTitle(item.title);
                    setShowComingSoon(true);
                    setIsSupplierDrawerOpen(false);
                  }}
                  className="w-full text-left px-5 py-4 border-b border-slate-100 flex items-center gap-4 hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[15px] font-semibold text-slate-700 group-hover:text-[#0a2540]">{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MODALS ---------------- */}

      {showNearestCyberForm && (
        <ModalOverlay onClose={() => setShowNearestCyberForm(false)} size="large">
          <div className="text-center mb-6 sm:mb-8">
            <div className="bg-blue-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 sm:mb-5 ring-1 ring-blue-100">
              <MapPin className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Find Nearest Cyber/Print Point</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">Locate cybercafés or print shops near your current location</p>
          </div>

          {isLocating ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-slate-500">Getting your location...</p>
            </div>
          ) : locationError ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
              <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-3" />
              <p className="text-red-700 font-semibold mb-2">Location Error</p>
              <p className="text-sm text-red-600">{locationError}</p>
              <button onClick={handleFindNearestCyber} className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-red-700">
                Try Again
              </button>
            </div>
          ) : userLocation ? (
            <div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Navigation className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-700">Your Location</span>
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Lat: {userLocation.lat.toFixed(4)}, Lng: {userLocation.lng.toFixed(4)}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nearby Cybercafés &amp; Print Points</p>
                {[
                  { name: 'Cyber Hub Kenya', dist: '0.3 km', address: 'Tom Mboya Street' },
                  { name: 'Digital Point Cyber', dist: '0.8 km', address: 'Moi Avenue' },
                  { name: 'E-Solutions Cyber', dist: '1.2 km', address: 'Kenyatta Avenue' },
                  { name: 'Quick Print & Cyber', dist: '1.5 km', address: 'River Road' },
                ].map((cyber, i) => (
                  <div key={i} className="flex items-start justify-between p-3 bg-white border border-slate-200 rounded-xl">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{cyber.name}</p>
                      <p className="text-xs text-slate-400">{cyber.address}</p>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{cyber.dist}</span>
                  </div>
                ))}
                <a
                  href={`https://www.google.com/maps/search/cybercafe/@${userLocation.lat},${userLocation.lng},14z`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full mt-4 bg-[#0a2540] text-white py-3.5 sm:py-4 rounded-xl font-semibold hover:bg-[#112d4e] transition-all flex items-center justify-center gap-2 text-base sm:text-lg shadow-lg shadow-slate-200"
                >
                  <ExternalLink className="h-5 w-5" />
                  Open in Google Maps
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-500 mb-4">Click the button below to find cybercafés or print points near you.</p>
              <button onClick={handleFindNearestCyber} className="bg-[#0a2540] text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#112d4e] transition-all text-base sm:text-lg shadow-lg">
                Locate Me
              </button>
            </div>
          )}
        </ModalOverlay>
      )}

      {showComingSoon && (
        <ModalOverlay onClose={() => setShowComingSoon(false)} size="large">
          <div className="text-center">
            <div className="bg-amber-50 rounded-full w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center mx-auto mb-5 sm:mb-6 ring-1 ring-amber-100">
              <ClockIcon className="h-10 w-10 sm:h-12 sm:w-12 text-amber-500" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Coming Soon!</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              <span className="font-semibold text-slate-700">{comingSoonTitle}</span> are currently in development.
            </p>
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 mt-6">
              <div className="flex items-center justify-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <span className="text-sm text-amber-700">This feature will be available soon</span>
              </div>
            </div>
            <button onClick={() => setShowComingSoon(false)} className="w-full mt-6 bg-[#0a2540] text-white py-3.5 sm:py-4 rounded-xl font-semibold hover:bg-[#112d4e] transition-all text-base sm:text-lg shadow-lg">
              Got it
            </button>
          </div>
        </ModalOverlay>
      )}

      {showKRAPopup && (
        <ModalOverlay onClose={() => setShowKRAPopup(false)} size="large">
          <div className="text-center mb-6 sm:mb-8">
            <div className="bg-blue-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 sm:mb-5 ring-1 ring-blue-100">
              <FileText className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">KRA Tax Services</h2>
          </div>
          <div className="space-y-3 sm:space-y-4">
            <button
              onClick={() => { setShowKRAPopup(false); setShowCheckStatus(true) }}
              className="w-full flex items-center justify-between p-4 sm:p-5 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-200 hover:border-slate-300"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="bg-white rounded-xl p-2.5 shadow-sm ring-1 ring-slate-200">
                  <Search className="h-5 w-5 sm:h-6 sm:w-6 text-slate-700" />
                </div>
                <div className="text-left">
                  <span className="font-bold text-[#0a2540] text-base sm:text-lg">Track My Request</span>
                  <p className="text-xs sm:text-sm text-slate-500">Check your order progress</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-slate-400" />
            </button>
          </div>
        </ModalOverlay>
      )}

      {/* ------------ CHECK OBLIGATIONS FORM ------------ */}
      {showObligationsForm && (
        <ModalOverlay onClose={() => { setShowObligationsForm(false); resetObligationsForm() }} size="large">
          <div className="text-center mb-6">
            <div className="bg-emerald-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-emerald-100">
              <FileText className="h-7 w-7 sm:h-8 sm:w-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Check My Obligations</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">View all your active tax obligations from KRA.</p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/60">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your data is processed in line with the Kenya Data Protection Act, 2019.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
              >
                How we handle your data
              </a>
            </p>
          </div>

          {obligationsError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{obligationsError}</p>
            </div>
          )}

          {!obligationsResult ? (
            <form className="space-y-4" onSubmit={handleObligationsSubmit}>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  KRA PIN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={obligationsPin}
                  onChange={(e) => setObligationsPin(e.target.value.toUpperCase())}
                  placeholder="e.g. A020360004V"
                  disabled={isFetchingObligations}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>


              <button
                type="submit"
                disabled={isFetchingObligations}
                className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                  isFetchingObligations
                    ? 'bg-slate-300 text-white cursor-wait'
                    : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                }`}
              >
                {isFetchingObligations ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Checking Obligations...
                  </>
                ) : (
                  <>Check Obligations<span className="text-lg leading-none">&rarr;</span></>
                )}
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="bg-emerald-50 px-4 py-3 border-b border-emerald-100 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-800">Obligations Found ({obligationsResult.length})</span>
                </div>
                <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                  {obligationsResult.map((ob) => (
                    <div key={ob.id} className="flex items-start justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800 truncate">{ob.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono uppercase">{ob.id}</p>
                      </div>
                      <span className="ml-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white text-slate-600 border border-slate-200">
                        {ob.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={resetObligationsForm}
                className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Check Another PIN
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Powered by <span className="font-semibold text-slate-500">Xeco Group</span>
            </p>
          </div>
        </ModalOverlay>
      )}

      {/* ------------ TAX EXEMPTION FORM ------------ */}
      {showExemptionForm && (
        <ModalOverlay onClose={() => { setShowExemptionForm(false); resetExemptionForm() }} size="large">
          <div className="text-center mb-6">
            <div className="bg-amber-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-amber-100">
              <ShieldAlert className="h-7 w-7 sm:h-8 sm:w-8 text-amber-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Tax Exemption Status</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Check if you are exempted from paying Income Tax.</p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/60">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your data is processed in line with the Kenya Data Protection Act, 2019.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
              >
                How we handle your data
              </a>
            </p>
          </div>

          {exemptionError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{exemptionError}</p>
            </div>
          )}

          {!exemptionResult ? (
            <form className="space-y-4" onSubmit={handleExemptionSubmit}>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  KRA PIN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={exemptionPin}
                  onChange={(e) => setExemptionPin(e.target.value.toUpperCase())}
                  placeholder="e.g. A020360004V"
                  disabled={isFetchingExemption}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>


              <button
                type="submit"
                disabled={isFetchingExemption}
                className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                  isFetchingExemption
                    ? 'bg-slate-300 text-white cursor-wait'
                    : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                }`}
              >
                {isFetchingExemption ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Checking Status...
                  </>
                ) : (
                  <>Check Exemption Status<span className="text-lg leading-none">&rarr;</span></>
                )}
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className={`px-4 py-3 border-b flex items-center gap-2 ${
                  (exemptionResult.response_code === '200' && exemptionResult.cert_no)
                    ? 'bg-emerald-50 border-emerald-100'
                    : 'bg-red-50 border-red-100'
                }`}>
                  {(exemptionResult.response_code === '200' && exemptionResult.cert_no)
                    ? <CheckCircle className="w-4 h-4 text-emerald-600" />
                    : <AlertCircle className="w-4 h-4 text-red-600" />
                  }
                  <span className={`text-sm font-semibold ${
                    (exemptionResult.response_code === '200' && exemptionResult.cert_no)
                      ? 'text-emerald-800'
                      : 'text-red-800'
                  }`}>
                    {(exemptionResult.response_code === '200' && exemptionResult.cert_no)
                      ? 'Valid Exemption Certificate Found'
                      : (exemptionResult.response_message || 'No Valid Exemption Certificate Found')}
                  </span>
                </div>
                {exemptionResult.response_code === '200' && exemptionResult.cert_no && (
                  <div className="p-4 space-y-3 text-sm">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <span className="text-slate-500">Certificate No</span>
                      <span className="font-mono font-bold text-slate-900">{exemptionResult.cert_no}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <span className="text-slate-500">Effective Date</span>
                      <span className="font-medium text-slate-900">{exemptionResult.cert_eff_date}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Expiry Date</span>
                      <span className="font-medium text-slate-900">{exemptionResult.cert_expiry_date}</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={resetExemptionForm}
                className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Check Another PIN
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Powered by <span className="font-semibold text-slate-500">Xeco Group</span>
            </p>
          </div>
        </ModalOverlay>
      )}

      {/* ------------ MY TAX STATION FORM ------------ */}
      {showStationForm && (
        <ModalOverlay onClose={() => { setShowStationForm(false); resetStationForm() }} size="large">
          <div className="text-center mb-6">
            <div className="bg-teal-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-teal-100">
              <MapPin className="h-7 w-7 sm:h-8 sm:w-8 text-teal-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">My Tax Station Office</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Find the KRA tax station assigned to your PIN.</p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/60">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your data is processed in line with the Kenya Data Protection Act, 2019.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
              >
                How we handle your data
              </a>
            </p>
          </div>

          {stationError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{stationError}</p>
            </div>
          )}

          {!stationResult ? (
            <form className="space-y-4" onSubmit={handleStationSubmit}>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  KRA PIN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={stationPin}
                  onChange={(e) => setStationPin(e.target.value.toUpperCase())}
                  placeholder="e.g. A020360004V"
                  disabled={isFetchingStation}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>


              <button
                type="submit"
                disabled={isFetchingStation}
                className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                  isFetchingStation
                    ? 'bg-slate-300 text-white cursor-wait'
                    : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                }`}
              >
                {isFetchingStation ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Finding your station...
                  </>
                ) : (
                  <>Find My Tax Station<span className="text-lg leading-none">&rarr;</span></>
                )}
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="bg-teal-50 px-4 py-3 border-b border-teal-100 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-teal-600" />
                  <span className="text-sm font-semibold text-teal-800">Station Found</span>
                </div>
                <div className="p-4 space-y-3 text-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">KRA PIN</span>
                    <span className="font-mono font-bold text-[#0a2540]">{stationResult.kraPin}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Tax Station</span>
                    <span className="font-semibold text-slate-900">{stationResult.stationName}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={resetStationForm}
                className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Check Another PIN
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Powered by <span className="font-semibold text-slate-500">Xeco Group</span>
            </p>
          </div>
        </ModalOverlay>
      )}

      {/* ------------ VERIFY KRA CERTIFICATES AND LICENSES FORM ------------ */}
      {showVerifyCertForm && (
        <ModalOverlay onClose={() => { setShowVerifyCertForm(false); resetVerifyCertForm() }} size="large">
          <div className="text-center mb-6">
            <div className="bg-rose-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-rose-100">
              <Award className="h-7 w-7 sm:h-8 sm:w-8 text-rose-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Verify Certificates & Licenses</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Verify Tax Compliance Certificates (TCC) and eTIMS Invoices.</p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/60">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your data is processed in line with the Kenya Data Protection Act, 2019.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
              >
                How we handle your data
              </a>
            </p>
          </div>

          {certError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{certError}</p>
            </div>
          )}

          {!certResult ? (
            <form className="space-y-4" onSubmit={handleVerifyCertSubmit}>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Certificate Category <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={certType}
                    onChange={(e) => setCertType(e.target.value)}
                    disabled={isVerifyingCert}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed"
                  >
                    <option value="tcc">Tax Compliance Certificate</option>
                    <option value="etims">eTIMS Invoice</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {certType === 'tcc' ? 'Certificate Number' : 'Invoice Number'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={certNumber}
                  onChange={(e) => setCertNumber(e.target.value.toUpperCase())}
                  placeholder={certType === 'tcc' ? 'Certificate. No.' : 'eTims Invoice No.'}
                  disabled={isVerifyingCert}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  KRA Pin Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={certPin}
                  onChange={(e) => setCertPin(e.target.value.toUpperCase())}
                  placeholder="KRA Pin. No."
                  disabled={isVerifyingCert}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>


              <button
                type="submit"
                disabled={isVerifyingCert}
                className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                  isVerifyingCert
                    ? 'bg-slate-300 text-white cursor-wait'
                    : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                }`}
              >
                {isVerifyingCert ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </>
                ) : (
                  <>Verify {certType === 'tcc' ? 'Certificate' : 'Invoice'}<span className="text-lg leading-none">&rarr;</span></>
                )}
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="bg-emerald-50 px-4 py-3 border-b border-emerald-100 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-800">Verified Successfully</span>
                </div>
                <div className="p-4 space-y-3 text-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">Taxpayer PIN</span>
                    <span className="font-mono font-bold text-slate-900">{certResult.kraPIN}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">{certType === 'tcc' ? 'TCC Number' : 'Invoice Number'}</span>
                    <span className="font-mono font-bold text-[#0a2540]">{certResult.tccNumber || certNumber}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">Status</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      certResult.tccStatus === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {certResult.tccStatus}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">Issue Date</span>
                    <span className="font-medium text-slate-900">{certResult.issueDate}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Expiry Date</span>
                    <span className="font-medium text-slate-900">{certResult.expiryDate}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={resetVerifyCertForm}
                className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Verify Another Document
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Powered by <span className="font-semibold text-slate-500">Xeco Group</span>
            </p>
          </div>
        </ModalOverlay>
      )}

      {/* ------------ VERIFY KRA PIN FORM ------------ */}
      {showVerifyForm && (
        <ModalOverlay onClose={() => { setShowVerifyForm(false); resetVerifyForm() }} size="large">
          <div className="text-center mb-6">
            <div className="bg-violet-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-violet-100">
              <ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8 text-violet-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Verify KRA PIN</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Confirm a KRA PIN and check its status instantly.</p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/60">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your data is processed in line with the Kenya Data Protection Act, 2019.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
              >
                How we handle your data
              </a>
            </p>
          </div>

          {verifyError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{verifyError}</p>
            </div>
          )}

          {!verifyResult ? (
            <form className="space-y-4" onSubmit={handleVerifySubmit}>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  KRA PIN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={verifyPin}
                  onChange={(e) => setVerifyPin(e.target.value.toUpperCase())}
                  placeholder="e.g. A020360004V"
                  disabled={isVerifying}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>


              <button
                type="submit"
                disabled={isVerifying}
                className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                  isVerifying
                    ? 'bg-slate-300 text-white cursor-wait'
                    : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                }`}
              >
                {isVerifying ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying PIN...
                  </>
                ) : (
                  <>Verify KRA PIN<span className="text-lg leading-none">&rarr;</span></>
                )}
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="bg-emerald-50 px-4 py-3 border-b border-emerald-100 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-800">PIN Verified Successfully</span>
                </div>
                <div className="p-4 space-y-3 text-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">Taxpayer Name</span>
                    <span className="font-semibold text-slate-900">{verifyResult.taxpayerName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">KRA PIN</span>
                    <span className="font-mono font-bold text-[#0a2540]">{verifyResult.kraPin}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-slate-500">Status</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      verifyResult.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {verifyResult.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Taxpayer Type</span>
                    <span className="font-semibold text-slate-900">{verifyResult.taxpayerType}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={resetVerifyForm}
                className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Verify Another PIN
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Powered by <span className="font-semibold text-slate-500">Xeco Group</span>
            </p>
          </div>
        </ModalOverlay>
      )}

      {/* Find My KRA PIN Form */}
      {showFindPINForm && (
        <ModalOverlay onClose={() => { setShowFindPINForm(false); resetPinForm() }} size="large">
          <div className="text-center mb-6">
            <div className="bg-sky-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-sky-100">
              <Search className="h-7 w-7 sm:h-8 sm:w-8 text-sky-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">{lookupMode === 'pin' ? 'Request KRA PIN Certificate' : 'Find My KRA PIN'}</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1">{lookupMode === 'pin' ? 'Request and download your certificate' : 'Retrieve your KRA PIN instantly'}</p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/60">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your data is processed in line with the Kenya Data Protection Act, 2019.{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
              >
                How we handle your data
              </a>
            </p>
          </div>

          {lookupMode === 'id' && (
            <>
              {pinError && (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{pinError}</p>
                </div>
              )}

              <form className="space-y-4" onSubmit={handlePinSubmit}>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    ID / PASSPORT NUMBER <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={pinId}
                    onChange={(e) => setPinId(e.target.value)}
                    placeholder="e.g. 12345678"
                    disabled={isLoadingPin || showPinResult}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">TAXPAYER TYPE</label>
                  <div className="relative">
                    <select
                      value={taxpayerType}
                      onChange={(e) => setTaxpayerType(e.target.value)}
                      disabled={isLoadingPin || showPinResult}
                      className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed"
                    >
                      {TAXPAYER_TYPES.map((t) => (
                        <option key={t.code} value={t.code}>{t.label}</option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <ChevronRight className="w-4 h-4 rotate-90" />
                    </div>
                  </div>
                </div>

                {!showPinResult && !isLoadingPin && (
                  <div className="pt-1">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => {
                          setAgreedToTerms(e.target.checked)
                          if (e.target.checked) setPinError('')
                        }}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0a2540] focus:ring-[#0a2540] cursor-pointer"
                      />
                      <span className="text-xs sm:text-sm text-slate-600 leading-snug">
                        I agree to submit my information and accept the{' '}
                        <a
                          href="/terms"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0a2540] font-semibold underline underline-offset-2 hover:text-blue-600 transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Terms and Conditions
                        </a>.
                      </span>
                    </label>
                  </div>
                )}

                {!showPinResult && (
                  <>
                    <button
                      type="submit"
                      disabled={isLoadingPin || !agreedToTerms}
                      className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                        isLoadingPin || !agreedToTerms
                          ? 'bg-slate-300 text-white cursor-wait'
                          : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                      }`}
                    >
                      {isLoadingPin ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Fetching your KRA PIN...
                        </>
                      ) : (
                        <>Find My KRA PIN<span className="text-lg leading-none">&rarr;</span></>
                      )}
                    </button>
                  </>
                )}
              </form>

              {isLoadingPin && !showPinResult && (
                <div className="mt-5 space-y-4 animate-pulse">
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-slate-200" />
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                        <div className="h-4 w-20 bg-slate-200 rounded" />
                        <div className="h-4 w-32 bg-slate-200 rounded" />
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                        <div className="h-4 w-16 bg-slate-200 rounded" />
                        <div className="h-4 w-28 bg-slate-200 rounded" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {showPinResult && pinResult && (
                <div className="mt-5 space-y-4">
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      <span className="text-sm font-semibold text-slate-800">PIN Found</span>
                    </div>
                    <div className="p-4 space-y-3 text-sm">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-slate-500">Taxpayer</span>
                        <span className="font-semibold text-slate-900">{maskName(pinResult.taxpayerName)}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="text-slate-500">KRA PIN</span>
                        <div className="flex items-center gap-2 relative">
                          <span className="font-mono font-bold text-[#0a2540] text-base">{pinResult.kraPin}</span>
                          <button onClick={handleCopyPin} className="text-slate-400 hover:text-slate-600 p-1" title="Copy PIN">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                          </button>
                          {copied && <span className="absolute -top-8 right-0 text-xs text-white font-medium bg-slate-800 px-2 py-1 rounded shadow-sm">Copied!</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  {reprintFlow === 'idle' && isReprintWindowOpen() && (
                    <button
                      onClick={handleGoToReprint}
                      className="w-full bg-white border border-emerald-500 text-emerald-700 font-semibold text-sm py-3 rounded-xl hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      Reprint KRA Certificate
                    </button>
                  )}

                  <button
                    onClick={resetPinForm}
                    className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    Fetch Another PIN
                  </button>
                </div>
              )}
            </>
          )}

          {lookupMode === 'pin' && (
            <>
              {reprintOnlyError && reprintFlow !== 'error' && (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{reprintOnlyError}</p>
                </div>
              )}

              <form className="space-y-4" onSubmit={handlePinModeSubmit}>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    KRA PIN <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={pinId}
                    onChange={(e) => setPinId(e.target.value.toUpperCase())}
                    placeholder="e.g. A0123456789Z"
                    disabled={isPaymentBusy || reprintFlow === 'success'}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all font-mono uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Enter the KRA PIN you already have. We'll request the certificate from KRA and send it to you on WhatsApp and email.
                  </p>
                </div>

                {/* Email (required by KRA request) */}
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="email"
                      required
                      value={reprintOnlyEmail}
                      onChange={(e) => setReprintOnlyEmail(e.target.value)}
                      placeholder="you@example.com"
                      disabled={isPaymentBusy || reprintFlow === 'success'}
                      className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    A copy of your certificate will also be sent here.
                  </p>
                </div>

                {/* WhatsApp delivery number */}
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    WhatsApp Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MessageCircle className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={reprintOnlyWhatsApp}
                      onChange={(e) => setReprintOnlyWhatsApp(e.target.value)}
                      placeholder="e.g. 0712345678"
                      disabled={isPaymentBusy || reprintFlow === 'success'}
                      className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Your certificate will be sent to this WhatsApp number.
                  </p>
                </div>

                {/* M-Pesa Payment Number */}
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    M-Pesa Payment Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Smartphone className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={reprintOnlyPaymentNo}
                      onChange={(e) => setReprintOnlyPaymentNo(e.target.value)}
                      placeholder="e.g. 0712345678"
                      disabled={isPaymentBusy || reprintFlow === 'success'}
                      className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2540]/20 focus:border-[#0a2540] transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    You will receive an M-Pesa STK push for KES {REPRINT_FEE}.
                  </p>
                </div>

                {/* Fee Summary */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">Certificate Reprint Fee</span>
                  <span className="text-sm font-bold text-[#0a2540]">KES {REPRINT_FEE}.00</span>
                </div>

                {/* Pay button - ENABLED */}
                <button
                  type="submit"
                  disabled={isPaymentBusy || reprintFlow === 'success'}
                  className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2 ${
                    isPaymentBusy || reprintFlow === 'success'
                      ? 'bg-slate-300 text-white cursor-wait'
                      : 'bg-[#0a2540] hover:bg-[#112d4e] text-white shadow-md'
                  }`}
                >
                  {reprintFlow === 'processing' ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Initiating M-Pesa...
                    </>
                  ) : reprintFlow === 'pending' ? (
                    <>Waiting for Payment Confirmation...</>
                  ) : reprintFlow === 'success' ? (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Payment Successful!
                    </>
                  ) : (
                    <>Pay &amp; Download<span className="text-lg leading-none">&rarr;</span></>
                  )}
                </button>

                {isLoggedIn && (
                  <button
                    type="button"
                    onClick={openTokenPay}
                    disabled={isPaymentBusy || reprintFlow === 'success'}
                    className="w-full font-semibold text-base py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Pay with Tokens ({TOKEN_REPRINT_COST} tokens)
                  </button>
                )}
              </form>
              {/* Pay with Tokens — only for logged-in users */}
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={openTokenPay}
                  disabled={isPaymentBusy || reprintFlow === 'success'}
                  className={`w-full font-semibold text-base py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-3 ${
                    isPaymentBusy || reprintFlow === 'success'
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-600 text-white shadow-md'
                  }`}
                >
                  Pay with Tokens ({TOKEN_REPRINT_COST} tokens)
                </button>
              )}
            </>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Powered by <span className="font-semibold text-slate-500">Xeco Group</span>
            </p>
          </div>
        </ModalOverlay>
      )}
      {tokenPayOpen && (
        <ModalOverlay onClose={() => setTokenPayOpen(false)} size="large">
          {!tokenPaySuccess ? (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0a2540] text-center">Pay with Tokens</h2>
              {tokenPayError && (
                <p className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">{tokenPayError}</p>
              )}
              {[
                { label: 'KRA PIN', value: tokenPayPin, set: (v: string) => setTokenPayPin(v.toUpperCase()) },
                { label: 'Email Address', value: tokenPayEmail, set: setTokenPayEmail },
                { label: 'WhatsApp Number', value: tokenPayWhatsApp, set: setTokenPayWhatsApp },
              ].map((field) => (
                <label key={field.label} className="block text-sm font-semibold text-slate-800">
                  {field.label}
                  <input
                    value={field.value}
                    onChange={(e) => field.set(e.target.value)}
                    className="mt-1.5 w-full border border-slate-300 rounded-xl px-4 py-3 text-sm font-normal"
                  />
                </label>
              ))}
              <label className="block text-sm font-semibold text-slate-800">
                Token ID
                <input
                  value={tokenInput}
                  onChange={(e) => { setTokenInput(e.target.value.toUpperCase()); setTokenBalance(null) }}
                  onBlur={validateTokenId}
                  className="mt-1.5 w-full border border-slate-300 rounded-xl px-4 py-3 text-sm font-mono uppercase"
                />
              </label>
              {tokenChecking && <p className="text-xs text-slate-500">Validating...</p>}
              {tokenBalance !== null && (
                <p className="text-xs text-emerald-700">Balance: {tokenBalance.toFixed(2)} tokens</p>
              )}
              <button
                type="button"
                onClick={handlePayWithTokens}
                disabled={tokenPaying}
                className="w-full rounded-xl bg-[#0a2540] text-white font-semibold py-3.5 disabled:opacity-50"
              >
                {tokenPaying ? 'Processing...' : `Pay ${TOKEN_REPRINT_COST} Tokens`}
              </button>
            </div>
          ) : (
            <div className="text-center space-y-3">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">Request Sent</h3>
              <p className="text-sm text-slate-600">Your certificate will be sent to {tokenPaySuccess.whatsapp}.</p>
              <p className="text-sm font-semibold text-amber-900">
                Charged {tokenPaySuccess.amount} tokens
                {tokenPaySuccess.balance !== null && `. New balance: ${tokenPaySuccess.balance.toFixed(2)}`}
              </p>
              <button type="button" onClick={() => setTokenPayOpen(false)} className="w-full rounded-xl bg-[#0a2540] text-white font-semibold py-3.5">
                Done
              </button>
            </div>
          )}
        </ModalOverlay>
      )}

      
      {/* ─── PAY WITH TOKENS MODAL ─────────────────────────── */}
      {tokenPayOpen && (
        <ModalOverlay onClose={() => { setTokenPayOpen(false); setTokenPaySuccess(null); }} size="large">
          {!tokenPaySuccess ? (
            <div>
              <div className="text-center mb-6">
                <div className="bg-amber-50 rounded-2xl p-4 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4 ring-1 ring-amber-100">
                  <ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8 text-amber-600" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0a2540] tracking-tight">Pay with Tokens</h2>
                <p className="text-sm sm:text-base text-slate-500 mt-1">Use your Service Tokens to request the certificate.</p>
              </div>

              {tokenPayError && (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{tokenPayError}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={tokenPayEmail}
                    onChange={(e) => setTokenPayEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Token ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
                    onBlur={validateTokenId}
                    placeholder="TKX3647N"
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-mono uppercase"
                  />
                  {tokenChecking && <p className="mt-1.5 text-xs text-slate-500">Validating…</p>}
                  {tokenBalance !== null && (
                    <p className="mt-1.5 text-xs text-emerald-700">
                      ✓ Valid token · Balance: <strong>{tokenBalance.toFixed(2)}</strong> tokens
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 bg-amber-50 rounded-xl p-3 border border-amber-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-800">Cost</span>
                <span className="text-sm font-bold text-amber-900">{TOKEN_REPRINT_COST} tokens</span>
              </div>

              <button
                onClick={handlePayWithTokens}
                disabled={tokenPaying}
                className="mt-5 w-full rounded-xl bg-[#0a2540] hover:bg-[#112d4e] text-white font-semibold py-3.5 transition disabled:opacity-50"
              >
                {tokenPaying ? 'Processing…' : `Pay ${TOKEN_REPRINT_COST} Tokens & Request Certificate`}
              </button>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Request Sent</h3>
              <p className="mt-2 text-sm text-slate-600">
                Your KRA PIN certificate will be sent to <strong>{tokenPaySuccess.whatsapp}</strong>.
              </p>
              <div className="mt-4 bg-amber-50 rounded-xl p-3 border border-amber-200 inline-block">
                <p className="text-sm font-semibold text-amber-900">−{tokenPaySuccess.amount} tokens{tokenPaySuccess.balance !== null ? ` · New balance: ${tokenPaySuccess.balance.toFixed(2)}` : ''}</p>
              </div>
              <button
                onClick={() => { setTokenPayOpen(false); setTokenPaySuccess(null); setTokenInput(''); setTokenBalance(null); }}
                className="mt-6 w-full rounded-xl bg-[#0a2540] text-white font-semibold py-3.5"
              >
                Done
              </button>
            </div>
          )}
        </ModalOverlay>
      )}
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
    </div>
  )
}

// --- Helper Components (Placeholder for existing ModalOverlay) ---
function ModalOverlay({ children, onClose, size = 'default' }: { children: React.ReactNode, onClose: () => void, size?: 'default' | 'large' }) {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto" onClick={onClose}>
      <div
        className={`bg-white rounded-[2rem] shadow-2xl w-full relative my-auto ${size === 'large' ? 'max-w-lg' : 'max-w-md'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8">
          {children}
        </div>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}