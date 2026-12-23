'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import PricingModal from '@/components/PricingModal'

type NavItem = {
  label: string
  href?: string
  chevron?: boolean
  pricing?: boolean
  children?: { label: string; href: string }[]
}

const NAV: NavItem[] = [
  { label: 'Products', href: '/#products', chevron: true },
  { label: 'Integration', href: '/#integration' },
  { label: 'Solutions', href: '/#solutions', chevron: true },
  {
    label: 'Resources',
    chevron: true,
    children: [
      { label: 'Blog', href: '/blog' },
    ],
  },
  { label: 'About', href: '/about' },
  { label: 'Pricing', pricing: true },
  { label: 'Contact', href: '/contact' },
]

interface NavbarProps {
  onSearchClick?: () => void
}

export default function Navbar({ onSearchClick }: NavbarProps) {
  const pathname = usePathname()

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showPricingModal, setShowPricingModal] = useState(false)
  const [isResourcesOpen, setIsResourcesOpen] = useState(false)

  const isActive = (item: NavItem) => {
    if (item.children) {
      return item.children.some((child) => pathname === child.href)
    }

    return !!item.href && !item.href.includes('#') && pathname === item.href
  }

  const itemClass = (item: NavItem) =>
    `text-[15px] font-medium transition-colors tracking-wide ${
      isActive(item)
        ? 'text-[#0a2540] font-semibold'
        : 'text-slate-700 hover:text-[#0a2540]'
    } ${item.chevron ? 'flex items-center gap-1' : ''}`

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
    setIsResourcesOpen(false)
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#fafafa]/80 backdrop-blur-xl pt-3 sm:pt-4">
        <div className="w-full px-2 sm:px-4 lg:px-6 pb-3 sm:pb-4">

          <div className="bg-[#f3f4f6] rounded-full shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-200/60 px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">

            {/* Logo */}
            <Link
              href="/"
              className="flex items-center flex-shrink-0"
              onClick={closeMobileMenu}
            >
              <span className="text-2xl font-extrabold tracking-tight text-[#0a2540]">
                Taxflow<span className="text-blue-600">.</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              className="hidden lg:flex items-center space-x-7"
              aria-label="Main"
            >
              {NAV.map((item) => {
                // Resources dropdown
                if (item.children) {
                  return (
                    <div
                      key={item.label}
                      className="relative group"
                    >
                      <button
                        type="button"
                        className={`${itemClass(item)} py-3`}
                        aria-haspopup="true"
                      >
                        {item.label}

                        <ChevronDown className="w-4 h-4 text-slate-500 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" />
                      </button>

                      <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200">
                        <div className="min-w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              className={`block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                                pathname === child.href
                                  ? 'bg-slate-50 text-[#0a2540] font-semibold'
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-[#0a2540]'
                              }`}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                }

                // Pricing button
                if (item.pricing) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setShowPricingModal(true)}
                      className={itemClass(item)}
                    >
                      {item.label}
                    </button>
                  )
                }

                // Normal navigation links
                return (
                  <Link
                    key={item.label}
                    href={item.href!}
                    className={itemClass(item)}
                  >
                    {item.label}

                    {item.chevron && (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* Header Actions */}
            <div className="flex items-center gap-3 sm:gap-4">

              {onSearchClick ? (
                <button
                  onClick={onSearchClick}
                  className="p-2 text-slate-500 hover:text-[#0a2540] hover:bg-slate-200/50 rounded-full transition-all"
                  aria-label="Search"
                >
                  <Search className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  href="/"
                  className="p-2 text-slate-500 hover:text-[#0a2540] hover:bg-slate-200/50 rounded-full transition-all"
                  aria-label="Search"
                >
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

              {/* Mobile Menu Button */}
              <button
                type="button"
                className="p-2 text-slate-500 hover:text-[#0a2540] hover:bg-slate-200/50 rounded-full transition-all lg:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="lg:hidden mt-2 bg-white rounded-3xl border border-slate-200/60 shadow-lg p-3">

              {NAV.map((item) => {
                // Mobile Resources dropdown
                if (item.children) {
                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        onClick={() => setIsResourcesOpen(!isResourcesOpen)}
                        aria-expanded={isResourcesOpen}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium hover:bg-slate-50 ${
                          isActive(item)
                            ? 'text-[#0a2540] font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {item.label}

                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                            isResourcesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isResourcesOpen && (
                        <div className="ml-4 mt-1 mb-2 border-l-2 border-slate-100 pl-3">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              onClick={closeMobileMenu}
                              className={`block px-4 py-3 rounded-xl text-sm font-medium hover:bg-slate-50 ${
                                pathname === child.href
                                  ? 'text-[#0a2540] font-semibold'
                                  : 'text-slate-600'
                              }`}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                }

                // Mobile Pricing button
                if (item.pricing) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setShowPricingModal(true)
                        closeMobileMenu()
                      }}
                      className="w-full text-left px-4 py-3 rounded-xl text-[15px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {item.label}
                    </button>
                  )
                }

                // Normal mobile links
                return (
                  <Link
                    key={item.label}
                    href={item.href!}
                    onClick={closeMobileMenu}
                    className={`block px-4 py-3 rounded-xl text-[15px] font-medium hover:bg-slate-50 ${
                      isActive(item)
                        ? 'text-[#0a2540] font-semibold'
                        : 'text-slate-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}

              {/* Mobile Login and Signup */}
              <div className="mt-2 pt-3 border-t border-slate-100 flex gap-2 sm:hidden">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="flex-1 text-center py-2.5 rounded-full border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Log in
                </Link>

                <Link
                  href="/signup"
                  onClick={closeMobileMenu}
                  className="flex-1 text-center py-2.5 rounded-full bg-[#0a2540] text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Pricing Modal */}
      <PricingModal
        isOpen={showPricingModal}
        onClose={() => setShowPricingModal(false)}
        onStartFree={() => {
          window.location.href = '/signup'
        }}
      />
    </>
  )
}
