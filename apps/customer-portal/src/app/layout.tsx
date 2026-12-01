
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://taxflow.co.ke'),

  title: {
    default: 'TaxFlow Africa | AI Tax Automation Kenya',
    template: '%s | TaxFlow Africa',
  },

  description:
    'TaxFlow Africa is an AI-powered tax automation platform simplifying KRA nil returns, tax filing and tax compliance for individuals and businesses in Kenya.',

  applicationName: 'TaxFlow Africa',

  keywords: [
    'TaxFlow Africa',
    'Tax Automation Kenya',
    'KRA Nil Returns Automation',
    'KRA Nil Returns Online',
    'File KRA Returns Online',
    'AI Tax Automation',
    'Tax Compliance Kenya',
    'Business Tax Automation',
  ],

  openGraph: {
    type: 'website',
    siteName: 'TaxFlow Africa',
    title: 'TaxFlow Africa | AI Tax Automation Kenya',
    description:
      'Simplifying tax compliance through intelligent automation.',
    images: ['/og-image.png'],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'TaxFlow Africa | AI Tax Automation Kenya',
    description:
      'Simplifying tax compliance through intelligent automation.',
    images: ['/og-image.png'],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gray-50">
          {children}
        </div>
      </body>
    </html>
  )
}
