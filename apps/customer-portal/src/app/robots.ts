import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Tell Google NOT to index private/dashboard pages
      disallow: [
        '/dashboard/', 
        '/profile/', 
        '/personal/', 
        '/request/', 
        '/api/'
      ],
    },
    sitemap: 'https://taxflow.co.ke/sitemap.xml',
  }
}
