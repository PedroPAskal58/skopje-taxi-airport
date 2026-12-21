import type { Metadata } from 'next'
import { breadcrumbList, pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { businessRef } from '@/lib/structured-data'
import { getTransfer, hasLockedAirportPickup } from '@/lib/transfers'
import { durationMinutes } from '@/lib/duration'
import { RETURN_DISCOUNT_PERCENT } from '@/lib/return-price'
import {
  MAX_SEDAN_PASSENGERS,
  fixedRouteSlugs,
  formatDrive,
  popularTowns,
  quoteTransfer,
  towns,
  type FixedRoutes,
  type OriginKey,
} from '@/lib/macedonia-towns'
import { buildMacedoniaMap } from '@/lib/macedonia-map'
import { JsonLd } from '@/components/json-ld'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { TransferCalculator } from '@/components/transfer-calculator'
import { CalculatorGuide } from '@/components/calculator/calculator-guide'
import { LandingFaq } from '@/components/landing/landing-faq'
import { BookingCta } from '@/components/booking-cta'

const PAGE_PATH = '/calculator'
const PAGE_NAME = 'Taxi price calculator for North Macedonia'
const PAGE_DESCRIPTION = `Free taxi price calculator for North Macedonia. Choose Skopje Airport or Skopje city and any of ${towns.length} towns to see the price per car, distance and drive time.`

export const metadata: Metadata = pageMetadata({
  title: 'Skopje Taxi Price Calculator | Any Town in North Macedonia',
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    'Skopje taxi price calculator',
    'Skopje airport taxi price calculator',
    'taxi fare calculator North Macedonia',
    'taxi price North Macedonia',
    'Skopje airport transfer price',
    'Skopje to Ohrid taxi price',
    'Skopje to Bitola taxi price',
    'how much is a taxi from Skopje airport',
  ],
})

function resolveFixedRoutes() {
  const result: FixedRoutes = { airport: {}, city: {} }
  for (const from of Object.keys(fixedRouteSlugs) as OriginKey[]) {
    for (const [town, slug] of Object.entries(fixedRouteSlugs[from])) {
      const transfer = getTransfer(slug)
      if (!transfer) continue
      result[from][town] = {
        slug,
        price: transfer.price,
        minutes: durationMinutes(transfer.duration),
        origin: hasLockedAirportPickup(transfer) ? 'airport' : 'city',
      }
    }
  }
  return result
}

const fixedRoutes = resolveFixedRoutes()

const guideRoutes = [...new Set(Object.values(fixedRouteSlugs).flatMap((routes) => Object.values(routes)))]
  .map((slug) => getTransfer(slug))
  .filter((transfer) => transfer != null)
  .map(({ slug, from, to, price }) => ({ slug, from, to, price }))

const ohrid = towns.find((town) => town.name === 'Ohrid')
const ohridQuote = ohrid && quoteTransfer({ town: ohrid, from: 'airport', trip: 'one', passengers: 1, fixedRoutes })

const popularList = new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(popularTowns)

const faqs = [
  ...(ohridQuote
    ? [
        {
          q: 'How much is a taxi from Skopje Airport to Ohrid?',
          a: `€${ohridQuote.total} per car, one way, for up to ${MAX_SEDAN_PASSENGERS} passengers. The drive from Skopje Airport is about ${ohridQuote.km} km and takes about ${formatDrive(ohridQuote.minutes)}.`,
        },
      ]
    : []),
  {
    q: 'Is the calculator price the final price?',
    a: 'On routes we already run, the calculator shows the published fixed price. For every other town it shows an estimate based on road distance, and we confirm the final fixed price before you travel.',
  },
  {
    q: 'Is the price per person or per car?',
    a: `Per car. One price covers the whole car for up to ${MAX_SEDAN_PASSENGERS} passengers, with luggage and motorway tolls included.`,
  },
  {
    q: 'Is a return trip cheaper?',
    a: `Yes. Choose Return in the calculator and you save at least ${RETURN_DISCOUNT_PERCENT}% on the two rides together. You get the same price when you add the return ride in the booking form.`,
  },
  {
    q: `What if we are more than ${MAX_SEDAN_PASSENGERS} passengers?`,
    a: `With ${MAX_SEDAN_PASSENGERS + 1} or more passengers the calculator switches to a van and shows the new price. Online booking covers up to ${MAX_SEDAN_PASSENGERS} passengers, so message us on WhatsApp before you book and we confirm a vehicle for your group.`,
  },
  {
    q: 'Which towns does the calculator cover?',
    a: `${towns.length} towns and sights in North Macedonia, including ${popularList}. If your destination is missing, message us for a quote.`,
  },
]

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    breadcrumbList({ name: 'Price calculator', path: PAGE_PATH }),
    {
      '@type': 'WebApplication',
      '@id': `${site.url}${PAGE_PATH}#calculator`,
      name: PAGE_NAME,
      url: `${site.url}${PAGE_PATH}`,
      description: PAGE_DESCRIPTION,
      applicationCategory: 'TravelApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'en',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
      provider: businessRef,
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ],
}

export default function CalculatorPage() {
  const map = buildMacedoniaMap()

  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <section className="bg-background">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 md:py-20">
            <header className="flex max-w-2xl flex-col gap-3">
              <p className="text-sm font-semibold uppercase tracking-wide text-gold">Price calculator</p>
              <h1 className="text-balance font-serif text-3xl font-semibold text-foreground md:text-5xl">
                {PAGE_NAME}
              </h1>
              <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
                Where are you going? Pick Skopje Airport or Skopje city and any of {towns.length} towns and
                sights. You see the price for the whole car before you book, with no meter and no surprises.
              </p>
            </header>
            <TransferCalculator map={map} fixedRoutes={fixedRoutes} whatsapp={site.whatsapp} />
          </div>
        </section>
        <CalculatorGuide routes={guideRoutes} />
        <LandingFaq id="calculator-faq" title="Price calculator: common questions" faqs={faqs} />
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
