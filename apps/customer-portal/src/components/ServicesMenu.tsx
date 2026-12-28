'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight, BadgeCheck, Building2, Calculator, FileCheck2, FileMinus2,
  FileText, IdCard, ListChecks, Percent, ReceiptText, ScrollText,
  SearchCheck, ShieldCheck, UserSearch,
} from 'lucide-react'

const CATEGORIES = [
  {
    title: 'Tax filings',
    summary: 'Prepare and submit returns',
    icon: FileText,
    items: [
      { label: 'Nil Tax Returns', text: 'File when you have no income to declare', href: '/services/nil-tax-returns', icon: FileMinus2 },
      { label: 'Turnover Tax (TOT)', text: 'Declare tax on your business sales', href: '/services/turnover-tax', icon: Percent },
    ],
  },
  {
    title: 'Information and verification',
    summary: 'Find and confirm tax records',
    icon: SearchCheck,
    items: [
      { label: 'Find My KRA PIN', text: 'Recover a PIN you have forgotten', href: '/services/find-kra-pin', icon: UserSearch },
      { label: 'Verify KRA PIN', text: 'Confirm that a PIN is valid', href: '/services/verify-kra-pin', icon: BadgeCheck },
      { label: 'KRA PIN Certificate', text: 'Request a copy of your certificate', href: '/services/kra-pin-certificate', icon: IdCard },
      { label: 'Certificates and Licenses', text: 'Check that a KRA document is genuine', href: '/services/verify-certificates', icon: ScrollText },
      { label: 'Verify eTIMS Invoice', text: 'Confirm an electronic tax invoice', href: '/services/verify-etims', icon: ReceiptText },
      { label: 'Check My Tax Station', text: 'See which station serves you', href: '/services/tax-station', icon: Building2 },
      { label: 'Tax Calculator', text: 'Estimate what you owe', href: '/services/tax-calculator', icon: Calculator },
    ],
  },
  {
    title: 'Tax compliance',
    summary: 'Stay on top of obligations',
    icon: ShieldCheck,
    items: [
      { label: 'Check My Obligations', text: 'See the taxes registered to your PIN', href: '/services/tax-obligations', icon: ListChecks },
      { label: 'Exemption Certificate', text: 'Verify a tax exemption certificate', href: '/services/verify-exemption-certificate', icon: FileCheck2 },
    ],
  },
]

type Props = { onNavigate: () => void }

function ServiceLink({ item, onNavigate }: Props & { item: (typeof CATEGORIES)[number]['items'][number] }) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0a2540] transition-colors group-hover:border-[#0a2540] group-hover:bg-[#0a2540] group-hover:text-white">
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#0a2540]">{item.label}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">{item.text}</span>
      </span>
    </Link>
  )
}

export function ServicesDesktop({ onNavigate }: Props) {
  const [active, setActive] = useState(1)

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-[0_30px_70px_-25px_rgba(10,37,64,0.30)]">
      <div className="grid grid-cols-[260px_1fr]">
        {/* Category rail */}
        <div className="space-y-1 bg-[#0a2540] p-4">
          {CATEGORIES.map((category, i) => {
            const Icon = category.icon
            const selected = i === active
            return (
              <button
                key={category.title}
                type="button"
                aria-pressed={selected}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors ${
                  selected ? 'bg-white/10' : 'hover:bg-white/5'
                }`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${selected ? 'text-blue-400' : 'text-slate-400'}`} aria-hidden />
                <span>
                  <span className="block text-sm font-semibold text-white">{category.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-300">{category.summary}</span>
                </span>
              </button>
            )
          })}
        </div>

        {/* Services: all panels share one cell, so the height never jumps */}
        <div className="grid p-4">
          {CATEGORIES.map((category, i) => (
            <div
              key={category.title}
              className={`col-start-1 row-start-1 grid grid-cols-2 content-start gap-1 ${
                i === active ? '' : 'invisible'
              }`}
            >
              {category.items.map((item) => (
                <ServiceLink key={item.href} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5">
        <p className="text-[13px] text-slate-600">Not sure which service you need?</p>
        <Link href="/contact" onClick={onNavigate} className="flex items-center gap-1.5 text-[13px] font-semibold text-blue-700 hover:text-[#0a2540]">
          Talk to us <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  )
}

export function ServicesMobile({ onNavigate }: Props) {
  return (
    <div className="space-y-4 py-2">
      {CATEGORIES.map((category) => (
        <div key={category.title}>
          <h3 className="px-3 pb-1 text-sm font-semibold text-slate-500">{category.title}</h3>
          {category.items.map((item) => (
            <ServiceLink key={item.href} item={item} onNavigate={onNavigate} />
          ))}
        </div>
      ))}
    </div>
  )
}