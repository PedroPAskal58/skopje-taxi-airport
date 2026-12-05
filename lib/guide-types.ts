export type GuideLink = { href: string; label: string }

export type GuideStep = { title: string; text: string; meta?: string }

export type GuideOption = { name: string; cost: string; note: string; time?: string }

export type GuideSection = {
  heading: string
  paragraphs?: string[]
  steps?: GuideStep[]
  options?: GuideOption[]
  list?: string[]
  note?: { title: string; text: string }
  after?: string[]
  footnote?: string
  link?: GuideLink
}

export type GuidePick = {
  title: string
  text: string
  meta: string
  href: string
  image?: string
  alt?: string
}

export type Guide = {
  slug: string
  kind: 'route' | 'roundup' | 'practical'
  category: string
  title: string
  metaTitle: string
  description: string
  lede: string
  image: string
  alt: string
  keywords: string[]
  facts: { label: string; value: string }[]
  summaryTitle: string
  summary: string[]
  sections: GuideSection[]
  picksTitle?: string
  picks?: GuidePick[]
  faqs: { q: string; a: string }[]
  cta: { href: string; label: string; price: number; priceNote: string; secondary: GuideLink }
  transferSlug?: string
  crossesBorder?: boolean
  /** Set when this guide's text changed after the shared update date. */
  updated?: string
}
