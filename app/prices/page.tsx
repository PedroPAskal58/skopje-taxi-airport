import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { pageMetadata } from '@/lib/seo'
import { site, tourList } from '@/lib/site'
import { getTransfer, transfers, writtenReturnTransfers } from '@/lib/transfers'
import { skiTransfers } from '@/lib/ski-transfers'
import { durationMinutes } from '@/lib/duration'
import { SiteHeader } from '@/components/site-header'
import { PriceListTable } from '@/components/price-list-table'
import { LandingFaq } from '@/components/landing/landing-faq'
import { BookingCta } from '@/components/booking-cta'
import { SiteFooter } from '@/components/site-footer'

const PAGE_PATH = '/prices'
const PASSENGERS = 4

const airportPrice = getTransfer('skopje-airport-city')?.price ?? 25
const ohrid = getTransfer('skopje-ohrid')
const pristina = getTransfer('skopje-pristina')

function share(price: number) {
  const each = price / PASSENGERS
  return Number.isInteger(each) ? `${each}` : each.toFixed(2)
}

function byPrice<T extends { price: number }>(rows: T[]) {
  return [...rows].sort((a, b) => a.price - b.price)
}

function transferRow(transfer: (typeof transfers)[number]) {
  return {
    href: `/transfers/${transfer.slug}`,
    bookHref: `/reserve?transfer=${transfer.slug}`,
    name: transfer.route,
    from: transfer.from,
    to: transfer.to,
    distance: transfer.distance,
    duration: transfer.duration,
    price: transfer.price,
  }
}

const transferRows = byPrice(transfers).map(transferRow)
const returnRows = byPrice(writtenReturnTransfers).map(transferRow)
const skiRows = byPrice(skiTransfers).map(transferRow)

const tourRows = [...tourList]
  .sort((a, b) => a.price - b.price || durationMinutes(a.duration) - durationMinutes(b.duration))
  .map((tour) => ({
    href: `/tours/${tour.slug}`,
    bookHref: `/reserve?tour=${tour.slug}`,
    name: tour.title.split(' | ')[0],
    duration: tour.duration,
    price: tour.price,
  }))

const sections = [
  { id: 'transfers', label: 'Transfers' },
  { id: 'to-skopje', label: 'To Skopje' },
  { id: 'ski-resorts', label: 'Ski resorts' },
  { id: 'day-tours', label: 'Day tours' },
  { id: 'included', label: 'What is included' },
]

const included = [
  `The whole car for up to ${PASSENGERS} passengers. The price is per car, not per person.`,
  'Standard suitcases and carry-ons.',
  'Night rides at the same price.',
  'Flight tracking and 60 minutes of free waiting after you land.',
  'Child and baby seats, free on request.',
]

const faqs = [
  {
    q: 'Is the price per person or per car?',
    a: `Per car. One price covers the whole vehicle for up to ${PASSENGERS} passengers, whether you travel alone or fill every seat.`,
  },
  {
    q: 'Are there extra charges for luggage, night rides or delays?',
    a: 'No. Your price is confirmed when you book, with no meter and no extra charge for luggage, night rides or flight delays.',
  },
  {
    q: 'Do I need Macedonian denars?',
    a: 'No. You can pay for your ride in euros, British pounds or US dollars in cash.',
  },
  ...(ohrid
    ? [
        {
          q: 'How much is a taxi from Skopje to Ohrid?',
          a: `€${ohrid.price} per car, one way. The drive is ${ohrid.distance.replace('~', 'about ')} and takes ${ohrid.duration.replace('~', 'about ')}.`,
        },
      ]
    : []),
  ...(pristina
    ? [
        {
          q: 'How much is a taxi from Skopje to Pristina?',
          a: `€${pristina.price} per car, one way. The drive is ${pristina.distance.replace('~', 'about ')} and takes ${pristina.duration.replace('~', 'about ')}, plus any wait at the border.`,
        },
      ]
    : []),
]

export const metadata: Metadata = pageMetadata({
  title: 'Skopje Airport Taxi Prices | Price List, Fixed Fares per Car',
  description: `Skopje Airport to Skopje is €${airportPrice} per car. See fixed taxi prices from Skopje to Ohrid, Pristina, Sofia and more, and how to pay your driver.`,
  path: PAGE_PATH,
  keywords: [
    'Skopje airport taxi price',
    'Skopje airport taxi price list',
    'Skopje taxi prices',
    'how much is a taxi from Skopje airport to Skopje',
    'Skopje taxi fare',
    'do taxis in Skopje take euros',
    'Skopje airport taxi credit card',
    'Skopje to Ohrid taxi price',
  ],
})

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'Taxi prices', item: `${site.url}${PAGE_PATH}` },
      ],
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

const h2 = 'mt-14 text-balance font-serif text-2xl font-semibold text-foreground md:text-3xl'
const paragraph = 'mt-4 text-pretty leading-relaxed text-muted-foreground'
const textLink = 'font-semibold text-foreground underline underline-offset-4 transition hover:text-gold'

export default function PricesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />
      <main>
        <section className="bg-background">
          <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold">Price list</p>
            <h1 className="mt-2 text-balance font-serif text-3xl font-semibold text-foreground md:text-5xl">
              Skopje Airport taxi prices
            </h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              Every price on this page is for the whole car, one way, for up to {PASSENGERS} passengers. It is
              agreed before you travel. Luggage, night rides and flight delays cost nothing extra.
            </p>
            <nav aria-label="Price list sections" className="mt-8 flex flex-wrap gap-2">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-gold hover:text-gold"
                >
                  {section.label}
                </a>
              ))}
            </nav>

            <h2 className={h2}>How much is a taxi from Skopje Airport to Skopje?</h2>
            <p className={paragraph}>
              €{airportPrice} per car with us, to any address in Skopje. With four in the car that is €
              {share(airportPrice)} each. Your driver waits in the arrivals hall with your name on a sign.
            </p>
            <div className="mt-6 flex flex-col gap-6 rounded-3xl border border-gold/40 bg-card p-6 luxury-glow sm:flex-row sm:items-center sm:justify-between md:p-8">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                  Skopje Airport
                  <ArrowRight className="size-4 text-gold" aria-hidden="true" />
                  <span className="sr-only">to</span>
                  Skopje
                </p>
                <p className="mt-3 flex items-baseline gap-3">
                  <span className="font-serif text-5xl font-semibold text-foreground">€{airportPrice}</span>
                  <span className="text-sm text-muted-foreground">per car, one way</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  €{share(airportPrice)} each with four in the car.
                </p>
              </div>
              <Link
                href="/reserve?transfer=skopje-airport-city"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-gold-foreground transition hover:bg-gold/90"
              >
                Book this ride
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className={paragraph}>
              For comparison, the official taxi rank outside the terminal charges a fixed 1,500 denars, about
              €25. The{' '}
              <Link href="/guides/skopje-airport-bus" className={textLink}>
                airport bus
              </Link>{' '}
              costs 199 denars, about €3 per person, and goes to three stops in Skopje.
            </p>

            <PriceListTable
              id="transfers"
              title="Private transfers"
              description="Per car, one way. Routes from Skopje start at any address in the city or at Skopje Airport."
              caption="Private transfer prices, per car, one way"
              nameLabel="Route"
              rows={transferRows}
            />
            <p className={paragraph}>
              Going to a town that is not on this list? The{' '}
              <Link href="/calculator" className={textLink}>
                price calculator
              </Link>{' '}
              shows the price from Skopje Airport or Skopje to any town in North Macedonia.
            </p>

            <PriceListTable
              id="to-skopje"
              title="Transfers to Skopje"
              description="Every route runs back at the same price. Drop-off at Skopje Airport or at any address in Skopje."
              caption="Private transfer prices to Skopje and Skopje Airport, per car, one way"
              nameLabel="Route"
              rows={returnRows}
            />

            <PriceListTable
              id="ski-resorts"
              title="Ski resorts"
              description="Per car, one way, with room for skis and boards."
              caption="Ski transfer prices, per car, one way"
              nameLabel="Route"
              rows={skiRows}
            />

            <PriceListTable
              id="day-tours"
              title="Private day tours"
              description="One price per car. Your driver takes you between the stops and waits while you explore."
              caption="Private day tour prices, per car"
              nameLabel="Tour"
              rows={tourRows}
            />

            <h2 id="included" className={`${h2} scroll-mt-28`}>
              What the price includes
            </h2>
            <ul className="mt-5 space-y-3">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-3 text-foreground">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            <p className={paragraph}>
              Travelling with children? See{' '}
              <Link href="/skopje-airport-taxi-child-seat" className={textLink}>
                how to book a taxi with a child seat
              </Link>
              .
            </p>

            <h2 className={h2}>Do taxis in Skopje take euros?</h2>
            <p className={paragraph}>
              With us, yes. You pay your driver in cash in euros, British pounds or US dollars, or in crypto,
              so you do not need to change money at the airport. Street taxis work in cash denars. Some accept
              euros, at the driver&apos;s own rate.
            </p>

            <h2 className={h2}>Can I pay a Skopje taxi by card?</h2>
            <p className={paragraph}>
              Not with us. We do not take card payments, and there is no prepayment: you pay the driver in
              cash at the end of the ride. Few street taxis take cards either. For short rides in the city,
              the Wizi app lets you pay by card.
            </p>

            <h2 className={h2}>How much are taxis in Skopje on the meter?</h2>
            <p className={paragraph}>
              A licensed city taxi starts at 50 to 60 denars and adds 30 to 35 denars per km. A 5 km ride
              across town comes to roughly €4. Waiting is charged at 420 denars an hour.
            </p>
            <p className={paragraph}>
              For a short ride inside Skopje, a licensed taxi on the meter is the cheaper choice. On long
              routes street taxis work by quote, not by meter, so a fixed price listed in advance is easier to
              compare. Our guide to{' '}
              <Link href="/guides/skopje-taxi-fares" className={textLink}>
                taxi fares in Skopje
              </Link>{' '}
              explains what a ride should cost.
            </p>
          </div>
        </section>
        <LandingFaq id="prices-faq" title="Taxi prices: common questions" faqs={faqs} />
        <BookingCta phone={false} />
      </main>
      <SiteFooter phone={false} />
    </>
  )
}
