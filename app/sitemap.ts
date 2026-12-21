import type { MetadataRoute } from 'next'
import { site, tourList, allTransfers } from '@/lib/site'
import { isSkiTransfer } from '@/lib/ski-transfers'
import { guides, guideUpdated } from '@/lib/guides'
import { getPosts, postImageUrls, postPath, postUpdated } from '@/lib/blog'
import { CONTENT_UPDATED } from '@/lib/seo'

const seasonalPages = new Set(['/ski-transfers'])

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date(CONTENT_UPDATED)
  const staticPages = ['', '/ski-transfers', '/tours', '/transfers', '/routes', '/fleet', '/faq', '/reviews', '/contact', '/book', '/build-trip', '/uber-skopje', '/why-us', '/guides', '/blog', '/prices', '/calculator', '/skopje-airport-taxi-child-seat']
  const posts = await getPosts()

  return [
    ...staticPages.map((path) => ({
      url: `${site.url}${path}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1 : seasonalPages.has(path) ? 0.9 : 0.8,
    })),
    ...tourList.map((tour) => ({
      url: `${site.url}/tours/${tour.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...guides.map((guide) => ({
      url: `${site.url}/guides/${guide.slug}`,
      lastModified: new Date(guideUpdated(guide)),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...posts.map((post) => ({
      url: `${site.url}${postPath(post)}`,
      lastModified: new Date(postUpdated(post) ?? CONTENT_UPDATED),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      images: postImageUrls(post),
    })),
    ...allTransfers.filter((transfer) => !transfer.templated).map((transfer) => ({
      url: `${site.url}/transfers/${transfer.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: isSkiTransfer(transfer) ? 0.8 : 0.7,
    })),
  ]
}
