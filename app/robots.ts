import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // /bookings is left crawlable on purpose: its pages carry "noindex", which a crawler
      // can only obey if it is allowed to read them.
      disallow: ['/admin', '/api'],
    },
    sitemap: `${site.url}/sitemap.xml`,
  }
}
