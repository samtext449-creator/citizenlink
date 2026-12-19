'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import PricingModal from '@/components/PricingModal'

type NavItem = { label: string; href?: string; chevron?: boolean; pricing?: boolean }

const NAV: NavItem[] = [
  { label: 'Products', href: '/#products', chevron: true },
  { label: 'Integration', href: '/#integration' },
  { label: 'Solutions', href: '/#solutions', chevron: true },
  { label: 'Resources', href: '/#resources' },
  { label: 'About', href: '/about' },
  { label: 'Pricing', pricing: true },
  { label: 'Contact', href: '/contact' },
]

interface NavbarProps {
  /** Optional: if provided, the search icon runs this (e.g. open the "Check Status" modal). Otherwise it links home. */
  onSearchClick?: () => void
}

export default function Navbar({ onSearchClick }: NavbarProps) {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showPricingModal, setShowPricingModal] = useState(false)

  const isActive = (item: NavItem) => !!item.href && !item.href.includes('#') && pathname === item.href

  const itemClass = (item: NavItem) =>
    `text-[15px] font-medium transition-colors tracking-wide ${
      isActive(item) ? 'text-[#0a2540] font-semibold' : 'text-slate-700 hover:text-[#0a2540]'
    } ${item.chevron ? 'flex items-center gap-1' : ''}`

  const iconBtn =
    'p-2 text-slate-500 hover:text-[#0a2540] hover:bg-slate-200/50 rounded-full transition-all'

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#fafafa]/80 backdrop-blur-xl pt-3 sm:pt-4">
        <div className="w-full px-2 sm:px-4 lg:px-6 pb-3 sm:pb-4">
          <div className="bg-[#f3f4f6] rounded-full shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-200/60 px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center flex-shrink-0">
              <span className="text-2xl font-extrabold tracking-tight text-[#0a2540]">
                Taxflow<span className="text-blue-600">.</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center space-x-7" aria-label="Main">
              {NAV.map((item) =>
                item.pricing ? (
                  <button key={item.label} onClick={() => setShowPricingModal(true)} className={itemClass(item)}>
                    {item.label}
                  </button>
                ) : (
                  <Link key={item.label} href={item.href!} className={itemClass(item)}>
                    {item.label}
                    {item.chevron && <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </Link>
                )
              )}
            </nav>

            <div className="flex items-center gap-3 sm:gap-4">
              {onSearchClick ? (
                <button onClick={onSearchClick} className={iconBtn} aria-label="Search">
                  <Search className="h-4 w-4" />
                </button>
              ) : (
                <Link href="/" className={iconBtn} aria-label="Search">
                  <Search className="h-4 w-4" />
                </Link>
              )}

              <Link
                href="/login"
                className="hidden sm:inline-flex text-[15px] font-medium text-slate-700 hover:text-[#0a2540] transition-colors"
              >
                Log in
              </Link>

              <Link
                href="/signup"
                className="hidden sm:inline-flex bg-[#0a2540] hover:bg-[#112d4e] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started
              </Link>

              <button
                className={`${iconBtn} lg:hidden`}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div className="lg:hidden mt-2 bg-white rounded-3xl border border-slate-200/60 shadow-lg p-3">
              {NAV.map((item) =>
                item.pricing ? (
                  <button
                    key={item.label}
                    onClick={() => { setShowPricingModal(true); setIsMobileMenuOpen(false) }}
                    className="w-full text-left px-4 py-3 rounded-xl text-[15px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {item.label}
                  </button>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href!}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`block px-4 py-3 rounded-xl text-[15px] font-medium hover:bg-slate-50 ${
                      isActive(item) ? 'text-[#0a2540] font-semibold' : 'text-slate-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              )}
              <div className="mt-2 pt-3 border-t border-slate-100 flex gap-2 sm:hidden">
                <Link href="/login" className="flex-1 text-center py-2.5 rounded-full border border-slate-200 text-sm font-semibold text-slate-700">Log in</Link>
                <Link href="/signup" className="flex-1 text-center py-2.5 rounded-full bg-[#0a2540] text-sm font-semibold text-white">Get Started</Link>
              </div>
            </div>
          )}
        </div>
      </header>

      <PricingModal
        isOpen={showPricingModal}
        onClose={() => setShowPricingModal(false)}
        onStartFree={() => { window.location.href = '/signup' }}
      />
    </>
  )
}