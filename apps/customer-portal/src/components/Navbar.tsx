'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import PricingModal from '@/components/PricingModal'
import { ServicesDesktop, ServicesMobile } from '@/components/ServicesMenu'
import { ProductsDesktop, ProductsMobile } from '@/components/ProductsMenu'

type DropdownName = 'products' | 'services' | 'resources'

type NavItem = {
  label: string
  href?: string
  chevron?: boolean
  pricing?: boolean
  dropdown?: DropdownName
  children?: { label: string; href: string }[]
}

const NAV: NavItem[] = [
  { label: 'Products', dropdown: 'products', chevron: true },
  { label: 'Services', dropdown: 'services', chevron: true },
  { label: 'Integration', href: '/#integration' },
  {
    label: 'Resources',
    dropdown: 'resources',
    chevron: true,
    children: [{ label: 'Blog', href: '/blog' }],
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
  const [openDropdown, setOpenDropdown] = useState<DropdownName | null>(null)
  const [mobileOpenDropdown, setMobileOpenDropdown] =
    useState<DropdownName | null>(null)

  const dropdownRef = useRef<HTMLElement>(null)

  // Close desktop dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null)
        setMobileOpenDropdown(null)
        setIsMobileMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const isActive = (item: NavItem) => {
    if (item.dropdown === 'services') {
      return pathname.startsWith('/services')
    }

    if (item.dropdown === 'products') {
      return pathname.startsWith('/products')
    }

    if (item.children) {
      return item.children.some((child) => pathname === child.href)
    }

    return !!item.href && !item.href.includes('#') && pathname === item.href
  }

  const itemClass = (item: NavItem) =>
    `flex items-center gap-1 text-[15px] font-medium tracking-wide transition-colors duration-200 ${
      isActive(item)
        ? 'text-[#0a2540] font-semibold'
        : 'text-slate-700 hover:text-[#0a2540]'
    }`

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
    setMobileOpenDropdown(null)
  }

  const toggleMobileDropdown = (dropdown: DropdownName) => {
    setMobileOpenDropdown((current) =>
      current === dropdown ? null : dropdown
    )
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#fafafa]/80 pt-3 backdrop-blur-xl sm:pt-4">
        <div className="w-full px-2 pb-3 sm:px-4 sm:pb-4 lg:px-6">
          <div className="relative flex items-center justify-between gap-4 rounded-full border border-slate-200/60 bg-[#f3f4f6] px-4 py-2 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] sm:px-6 lg:px-8">
            {/* Logo */}
            <Link
              href="/"
              className="flex shrink-0 items-center"
              onClick={closeMobileMenu}
            >
              <span className="text-2xl font-extrabold tracking-tight text-[#0a2540]">
                Taxflow<span className="text-blue-600">.</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              ref={dropdownRef}
              className="hidden items-center space-x-7 lg:flex"
              aria-label="Main navigation"
            >
              {NAV.map((item) => {
                if (item.dropdown) {
                  const isOpen = openDropdown === item.dropdown

                  return (
                    <div
                      key={item.label}
                      // Mega menus stay unpositioned so they center on the whole bar
                      className={item.dropdown === 'resources' ? 'relative' : ''}
                      onMouseEnter={() => setOpenDropdown(item.dropdown!)}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenDropdown(item.dropdown!)}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        className={`${itemClass(item)} py-3`}
                      >
                        {item.label}
                        <ChevronDown
                          className={`h-4 w-4 text-slate-500 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {/* Products mega menu */}
                      {item.dropdown === 'products' && (
                        <div
                          className={`absolute left-1/2 top-[calc(100%-0.5rem)] z-50 w-[min(940px,94vw)] -translate-x-1/2 pt-5 transition-all duration-200 ${
                            isOpen
                              ? 'visible translate-y-0 opacity-100'
                              : 'invisible -translate-y-1 opacity-0 pointer-events-none'
                          }`}
                        >
                          <ProductsDesktop
                            onNavigate={() => setOpenDropdown(null)}
                          />
                        </div>
                      )}

                      {/* Services mega menu */}
                      {item.dropdown === 'services' && (
                        <div
                          className={`absolute left-1/2 top-[calc(100%-0.5rem)] z-50 w-[min(920px,94vw)] -translate-x-1/2 pt-5 transition-all duration-200 ${
                            isOpen
                              ? 'visible translate-y-0 opacity-100'
                              : 'invisible -translate-y-1 opacity-0 pointer-events-none'
                          }`}
                        >
                          <ServicesDesktop
                            onNavigate={() => setOpenDropdown(null)}
                          />
                        </div>
                      )}

                      {/* Resources dropdown */}
                      {item.dropdown === 'resources' && (
                        <div
                          className={`absolute left-0 top-full z-50 w-48 pt-3 transition-all duration-300 ease-out ${
                            isOpen
                              ? 'visible translate-y-0 opacity-100'
                              : 'invisible -translate-y-2 opacity-0 pointer-events-none'
                          }`}
                        >
                          <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                            {item.children?.map((child) => (
                              <Link
                                key={child.label}
                                href={child.href}
                                onClick={() => setOpenDropdown(null)}
                                className={`block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                                  pathname === child.href
                                    ? 'bg-slate-50 text-[#0a2540]'
                                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#0a2540]'
                                }`}
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                }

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

                return (
                  <Link
                    key={item.label}
                    href={item.href!}
                    className={itemClass(item)}
                  >
                    {item.label}
                    {item.chevron && (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* Header Actions */}
            <div className="flex items-center gap-3 sm:gap-4">
              {onSearchClick ? (
                <button
                  type="button"
                  onClick={onSearchClick}
                  className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-200/50 hover:text-[#0a2540]"
                  aria-label="Search"
                >
                  <Search className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  href="/"
                  className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-200/50 hover:text-[#0a2540]"
                  aria-label="Search"
                >
                  <Search className="h-4 w-4" />
                </Link>
              )}

              <Link
                href="/login"
                className="hidden text-[15px] font-medium text-slate-700 transition-colors hover:text-[#0a2540] sm:inline-flex"
              >
                Log in
              </Link>

              <Link
                href="/signup"
                className="hidden rounded-full bg-[#0a2540] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#112d4e] hover:shadow-lg sm:inline-flex"
              >
                Get Started
              </Link>

              {/* Mobile Menu Button */}
              <button
                type="button"
                className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-200/50 hover:text-[#0a2540] lg:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle navigation menu"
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

          {/* Mobile Navigation (scrolls when taller than the screen) */}
          {isMobileMenuOpen && (
            <div className="mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-3xl border border-slate-200/60 bg-white p-3 shadow-lg lg:hidden">
              {NAV.map((item) => {
                if (item.dropdown) {
                  const isOpen = mobileOpenDropdown === item.dropdown

                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        onClick={() => toggleMobileDropdown(item.dropdown!)}
                        aria-expanded={isOpen}
                        className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-[15px] font-medium transition-colors hover:bg-slate-50 ${
                          isActive(item)
                            ? 'font-semibold text-[#0a2540]'
                            : 'text-slate-700'
                        }`}
                      >
                        {item.label}
                        <ChevronDown
                          className={`h-4 w-4 text-slate-500 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <div
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen
                            ? 'visible grid-rows-[1fr] opacity-100'
                            : 'invisible grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          {item.dropdown === 'products' ? (
                            <ProductsMobile onNavigate={closeMobileMenu} />
                          ) : item.dropdown === 'services' ? (
                            <ServicesMobile onNavigate={closeMobileMenu} />
                          ) : (
                            <div className="mb-2 ml-4 border-l-2 border-slate-100 py-1 pl-3">
                              {item.children?.map((child) => (
                                <Link
                                  key={child.label}
                                  href={child.href}
                                  onClick={closeMobileMenu}
                                  className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0a2540]"
                                >
                                  {child.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                }

                if (item.pricing) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setShowPricingModal(true)
                        closeMobileMenu()
                      }}
                      className="w-full rounded-xl px-4 py-3 text-left text-[15px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      {item.label}
                    </button>
                  )
                }

                return (
                  <Link
                    key={item.label}
                    href={item.href!}
                    onClick={closeMobileMenu}
                    className={`block rounded-xl px-4 py-3 text-[15px] font-medium transition-colors hover:bg-slate-50 ${
                      isActive(item)
                        ? 'font-semibold text-[#0a2540]'
                        : 'text-slate-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}

              {/* Mobile Login and Signup */}
              <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3 sm:hidden">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="flex-1 rounded-full border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={closeMobileMenu}
                  className="flex-1 rounded-full bg-[#0a2540] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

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