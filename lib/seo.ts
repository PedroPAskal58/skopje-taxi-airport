import type { Metadata } from 'next'
import { site } from '@/lib/site'

export const DEFAULT_IMAGE = { url: '/og-image-1200x630.png', width: 1200, height: 630, alt: site.name }

// The day the indexable pages last changed. Search engines ignore sitemap dates that move on
// every deploy, so bump this only when page content changes.
export const CONTENT_UPDATED = '2026-12-04'

const MAX_TITLE = 60
const MAX_DESCRIPTION = 160

// Search results cut off anything longer mid-word, so use the fullest variant that still fits.
export function fitTitle(...candidates: string[]) {
  return candidates.find((candidate) => candidate.length <= MAX_TITLE) ?? candidates[candidates.length - 1]
}

export function fitDescription(lead: string, ...extras: string[]) {
  return extras.reduce((text, extra) => (`${text} ${extra}`.length <= MAX_DESCRIPTION ? `${text} ${extra}` : text), lead)
}

// Messaging apps handle WebP link previews unevenly, so every page photo in /public/images
// has a 1200×630 JPG twin in /public/og. Run `pnpm og-images` after adding a photo.
const PAGE_PHOTO = /^\/images\/(.+)\.webp$/

export function socialImage({ url, alt }: { url: string; alt: string }) {
  if (!PAGE_PHOTO.test(url)) return { url, alt }
  return { url: url.replace(PAGE_PHOTO, '/og/$1.jpg'), width: 1200, height: 630, alt }
}

export function breadcrumbList(...crumbs: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...crumbs].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${site.url}${crumb.path}`,
    })),
  }
}

type PageSeo = {
  title: string
  description: string
  path: string
  keywords?: string[]
  image?: { url: string; alt: string }
}

export function pageMetadata({ title, description, path, keywords, image }: PageSeo): Metadata {
  const images = [image ? socialImage(image) : DEFAULT_IMAGE]
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: 'en_US',
      images,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.map((img) => img.url),
    },
  }
}
