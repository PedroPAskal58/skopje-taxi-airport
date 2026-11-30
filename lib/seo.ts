import type { Metadata } from 'next'
import { site } from '@/lib/site'

export const DEFAULT_IMAGE = { url: '/og-image-1200x630.png', width: 1200, height: 630, alt: site.name }
const MAX_TITLE = 65
const MAX_DESCRIPTION = 160

// Search results cut off anything longer mid-word, so use the fullest variant that still fits.
export function fitTitle(...candidates: string[]) {
  return candidates.find((candidate) => candidate.length <= MAX_TITLE) ?? candidates[candidates.length - 1]
}

export function fitDescription(lead: string, ...extras: string[]) {
  return extras.reduce((text, extra) => (`${text} ${extra}`.length <= MAX_DESCRIPTION ? `${text} ${extra}` : text), lead)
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
  const images = [image ?? DEFAULT_IMAGE]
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
