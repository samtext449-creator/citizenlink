import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://taxflow.co.ke'

  // I've added the public pages from your previous screenshot.
  // Make sure to double-check these paths match your actual routes.
  const routes = [
    '', // Homepage
    '/taxflow', 
    '/download',
    '/help',
    '/login',
    '/register',
    '/privacy'
  ]

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }))
}
