import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { BookingCta } from '@/components/booking-cta'
import { GuideCard } from '@/components/guide-card'
import { guides, type Guide } from '@/lib/guides'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'Skopje Travel Guides | Routes, Taxi Prices & Day Trips',
  description:
    'Travel guides from Skopje: how to get to Pristina, Ohrid, Thessaloniki, Sofia and more, with distances, taxi prices, border tips and the best day trips.',
  path: '/guides',
  keywords: [
    'Skopje travel guide',
    'how to get from Skopje',
    'Skopje to Pristina',
    'Skopje to Ohrid',
    'day trips from Skopje',
    'Skopje taxi prices',
  ],
})

const rows = 'flex flex-col gap-2'

const groups: { kind: Guide['kind']; id: string; heading: string; note: string; list: string }[] = [
  {
    kind: 'route',
    id: 'routes',
    heading: 'Routes',
    note: 'Distance, driving time and the fixed price for the whole car, one way.',
    list: rows,
  },
  {
    kind: 'roundup',
    id: 'day-trips',
    heading: 'Day trips',
    note: 'Out and back in a day. The driver waits while you look around.',
    list: 'grid grid-cols-1 gap-5 sm:grid-cols-2',
  },
  {
    kind: 'practical',
    id: 'practical',
    heading: 'Practical',
    note: 'The airport bus, city taxis and what each should cost.',
    list: rows,
  },
]

const sections = groups
  .map((group) => ({ ...group, guides: guides.filter((guide) => guide.kind === group.kind) }))
  .filter((group) => group.guides.length > 0)

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'Travel guides', item: `${site.url}/guides` },
      ],
    },
    {
      '@type': 'ItemList',
      itemListElement: guides.map((guide, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: guide.title,
        url: `${site.url}/guides/${guide.slug}`,
      })),
    },
  ],
}

export default function GuidesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />
      <main>
        <section className="bg-background">
          <div className="mx-auto max-w-6xl px-6 pb-16 pt-28 md:pb-20 md:pt-36">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold">Travel guides</p>
            <h1 className="mt-2 max-w-3xl text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
              Skopje travel guides: routes, taxi prices and day trips
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              Straight answers for planning your trip: how far each destination is, how long the drive takes,
              what a taxi costs and what to expect at the border.
            </p>

            <div className="mt-12 md:mt-16">
              {sections.map((section) => (
                <section
                  key={section.kind}
                  id={section.id}
                  aria-labelledby={`${section.id}-heading`}
                  className="grid scroll-mt-20 gap-x-12 gap-y-6 border-t border-border py-10 last:pb-0 md:py-14 lg:grid-cols-[13rem_1fr]"
                >
                  <div className="lg:sticky lg:top-24 lg:self-start">
                    <h2
                      id={`${section.id}-heading`}
                      className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
                    >
                      {section.heading}
                    </h2>
                    <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
                      {section.note}
                    </p>
                  </div>
                  <ul className={section.list}>
                    {section.guides.map((guide) => (
                      <li key={guide.slug}>
                        <GuideCard guide={guide} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </section>
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
