
import type { Metadata } from 'next'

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
    'KRA PIN Services Kenya',
    'AI Tax Automation',
    'Tax Compliance Kenya',
    'Business Tax Automation',
  ],

  alternates: {
    canonical: '/',
  },

  openGraph: {
    type: 'website',
    url: 'https://taxflow.co.ke',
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
