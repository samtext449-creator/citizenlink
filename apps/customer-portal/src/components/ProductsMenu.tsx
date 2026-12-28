'use client'

import Link from 'next/link'
import { ArrowRight, BarChart3, Bot, LayoutGrid, Workflow } from 'lucide-react'

// Each URL needs a matching page in your app
const SOLORA_HREF = '/products/solora-ai'
const PRODUCTS_HREF = '/products'

const CATEGORIES = [
  {
    title: 'Automation',
    href: '/products/automation',
    text: 'Automates repetitive tax and business processes.',
    examples: ['Automated filing workflows', 'Reminders', 'Document processing'],
    icon: Workflow,
  },
  {
    title: 'Data & Intelligence',
    href: '/products/data-intelligence',
    text: 'Turns tax and business data into useful insights.',
    examples: ['Tax analytics', 'Reporting', 'Business intelligence'],
    icon: BarChart3,
  },
  {
    title: 'Business Platforms',
    href: '/products/business-platforms',
    text: 'Digital platforms that help you manage your operations.',
    examples: ['Business management', 'Financial management'],
    icon: LayoutGrid,
  },
]

type Props = { onNavigate: () => void }

function SoloraCard({ onNavigate }: Props) {
  return (
    <Link
      href={SOLORA_HREF}
      onClick={onNavigate}
      className="group flex flex-col rounded-xl bg-[#0a2540] p-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-slate-300">
        <Bot className="h-4 w-4 text-blue-400" aria-hidden /> AI Agents
      </span>
      <span className="mt-5 flex items-center gap-2 text-xl font-bold text-white">
        Solora AI
      </span>
      <span className="mt-2 text-[13px] leading-relaxed text-slate-300">
        An intelligent assistant that understands your requests and helps you accomplish tasks.
      </span>
      <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-white">
        Meet Solora AI
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  )
}

function Category({ category, onNavigate }: Props & { category: (typeof CATEGORIES)[number] }) {
  const Icon = category.icon
  return (
    <Link
      href={category.href}
      onClick={onNavigate}
      className="block rounded-xl p-3 text-left transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#0a2540]">
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[#0a2540]">{category.title}</h3>
      <p className="mt-1 text-[13px] leading-snug text-slate-500">{category.text}</p>
      <ul className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-[13px] text-slate-700">
        {category.examples.map((example) => (
          <li key={example}>{example}</li>
        ))}
      </ul>
    </Link>
  )
}

export function ProductsDesktop({ onNavigate }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_70px_-25px_rgba(10,37,64,0.30)]">
      <div className="grid grid-cols-[1.25fr_1fr_1fr_1fr] gap-2 p-4">
        <SoloraCard onNavigate={onNavigate} />
        {CATEGORIES.map((category) => (
          <Category key={category.title} category={category} onNavigate={onNavigate} />
        ))}
      </div>
      <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
        <Link href={PRODUCTS_HREF} onClick={onNavigate} className="flex items-center gap-1.5 text-[13px] font-semibold text-blue-700 hover:text-[#0a2540]">
          View all products <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  )
}

export function ProductsMobile({ onNavigate }: Props) {
  return (
    <div className="space-y-2 py-2">
      <div className="grid">
        <SoloraCard onNavigate={onNavigate} />
      </div>
      {CATEGORIES.map((category) => (
        <Category key={category.title} category={category} onNavigate={onNavigate} />
      ))}
    </div>
  )
}