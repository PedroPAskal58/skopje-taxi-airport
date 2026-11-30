import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'
import { site, vehicles } from '@/lib/site'
import { getTransfer } from '@/lib/transfers'
import { SiteHeader } from '@/components/site-header'
import { LandingFaq } from '@/components/landing/landing-faq'
import { BookingCta } from '@/components/booking-cta'
import { SiteFooter } from '@/components/site-footer'

const PAGE_PATH = '/skopje-airport-taxi-child-seat'

const airportPrice = getTransfer('skopje-airport-city')?.price ?? 25

const faqs = [
  {
    q: 'Do taxis in Skopje have child seats?',
    a: 'You cannot count on one at a rank. We provide child and baby seats free of charge when you tell us your child’s age at booking.',
  },
  {
    q: 'Is the child seat free?',
    a: 'Yes. There is no charge for a child or baby seat on any ride.',
  },
  {
    q: 'Can I have a child seat on a trip to Ohrid or on a day tour?',
    a: 'Yes. Seats are free on every route and every tour. Tell us your child’s age when you book.',
  },
  {
    q: 'What if my flight is delayed?',
    a: 'Nothing changes for you. We track your flight and move the pickup to your actual landing time at no extra cost.',
  },
]

export const metadata: Metadata = pageMetadata({
  title: 'Skopje Airport Taxi with Child Seat | Free Child & Baby Seats',
  description:
    'Book a Skopje Airport taxi with a child or baby seat already fitted when you land. Seats are free. Just tell us your child’s age when you book.',
  path: PAGE_PATH,
  keywords: [
    'Skopje airport taxi with child seat',
    'Skopje taxi child seat',
    'Skopje airport transfer baby seat',
    'taxi with baby seat Skopje',
    'Skopje airport transfer with child seat',
    'family taxi Skopje airport',
  ],
})

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'Taxi with a child seat', item: `${site.url}${PAGE_PATH}` },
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

const h2 = 'mt-12 text-balance font-serif text-2xl font-semibold text-foreground md:text-3xl'
const paragraph = 'mt-4 text-pretty leading-relaxed text-muted-foreground'
const textLink = 'font-semibold text-foreground underline underline-offset-4 transition hover:text-gold'

export default function ChildSeatPage() {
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
            <p className="text-sm font-semibold uppercase tracking-wide text-gold">Travelling with children</p>
            <h1 className="mt-2 text-balance font-serif text-3xl font-semibold text-foreground md:text-5xl">
              Skopje Airport taxi with a child seat
            </h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              Travelling with a baby or a small child? Tell us your child&apos;s age when you book, and the
              seat is in the car when your driver meets you at arrivals. Child and baby seats are free.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/build-trip?childSeat=1"
                className="inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Book with a child seat
              </Link>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Ask on WhatsApp
              </a>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              You choose your car first, then add any transfer, day tour or a driver by the hour, to
              anywhere you are going. The seat is free on all of them.
            </p>

            <h2 className={h2}>What a child seat costs</h2>
            <p className={paragraph}>
              Nothing. Child and baby seats are free on every transfer and every day tour. The price of the
              ride stays the same: €{airportPrice} per car from Skopje Airport to any address in the city.
              See the{' '}
              <Link href="/prices" className={textLink}>
                full price list
              </Link>{' '}
              for other routes.
            </p>

            <h2 className={h2}>How to ask for a seat</h2>
            <p className={paragraph}>
              Start in the{' '}
              <Link href="/build-trip?childSeat=1" className={textLink}>
                trip builder
              </Link>
              . The child seat is already added, so you only choose your child&apos;s age in the last
              step. Every transfer and tour booking form has the same box. Or send the age
              with your flight number on WhatsApp or Viber,{' '}
              <a href={site.phoneHref} className={textLink}>
                {site.phoneDisplay}
              </a>
              . We use the age to bring the right seat, so please include it for every child.
            </p>

            <h2 className={h2}>Room for your family and luggage</h2>
            <p className={paragraph}>
              Our cars are a {vehicles.mondeo.name.replace(/ \d{4}$/, '')} and a{' '}
              {vehicles.kia.name.replace(/ \d{4}$/, '')}. Each takes up to 4 passengers and 3 large bags.
              Bringing a pushchair? Tell us when you book, so we plan the boot space.
            </p>

            <h2 className={h2}>Taxis at the airport rank have no child seats</h2>
            <p className={paragraph}>
              You cannot reserve a child seat at a taxi rank, so families usually end up travelling without
              one. Booking ahead is the way to have a seat waiting.
            </p>

            <h2 className={h2}>When you land</h2>
            <p className={paragraph}>
              Your driver waits in the arrivals hall with a sign with your name on it. We track your flight,
              and 60 minutes of free waiting after landing is included, so there is no rush at passport
              control or the luggage belt.
            </p>

            <figure className="mt-12 rounded-2xl border border-gold/25 bg-gold/5 p-6">
              <blockquote className="text-pretty leading-relaxed text-foreground">
                “Professional from start to finish. Child seat was ready as requested and the driver helped
                with all our luggage. Great value and stress-free after a long flight.”
              </blockquote>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                David L., USA ·{' '}
                <Link href="/reviews" className={textLink}>
                  Read all reviews
                </Link>
              </figcaption>
            </figure>
          </div>
        </section>
        <LandingFaq id="child-seat-faq" title="Child seats: common questions" faqs={faqs} />
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
