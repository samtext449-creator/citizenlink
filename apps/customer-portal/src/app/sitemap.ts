
import type { MetadataRoute } from 'next'

const baseUrl = 'https://taxflow.co.ke'

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    {
      path: '',
      priority: 1.0,
      changeFrequency: 'weekly' as const,
    },
    {
      path: '/taxflow',
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    },
    {
      path: '/download',
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    },
    {
      path: '/help',
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    },
    {
      path: '/privacy',
      priority: 0.4,
      changeFrequency: 'yearly' as const,
    },
  ]

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
