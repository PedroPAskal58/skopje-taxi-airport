import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { MAX_SEDAN_PASSENGERS } from '@/lib/macedonia-towns'

export type GuideRoute = { slug: string; from: string; to: string; price: number }

const h2 = 'text-balance font-serif text-2xl font-semibold text-foreground md:text-3xl'
const paragraph = 'mt-4 text-pretty leading-relaxed text-muted-foreground'
const textLink = 'font-semibold text-foreground underline underline-offset-4 transition hover:text-gold'

const included = [
  `The whole car for up to ${MAX_SEDAN_PASSENGERS} passengers. The price is per car, not per person.`,
  'Motorway tolls.',
  'Standard suitcases and carry-ons.',
  'Flight tracking and 60 minutes of free waiting after you land.',
  'Night rides at the same price.',
  'Child and baby seats, free on request.',
]

export function CalculatorGuide({ routes }: { routes: GuideRoute[] }) {
  return (
    <section className="border-t border-border bg-background">
      <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <h2 className={h2}>How much is a taxi from Skopje Airport?</h2>
        <p className={paragraph}>
          It depends on where you are going. These routes have a fixed price for the whole car, one way:
        </p>
        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-primary/5">
          {routes.map((route) => (
            <li key={route.slug}>
              <Link
                href={`/transfers/${route.slug}`}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-secondary/50"
              >
                <span className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
                  {route.from}
                  <ArrowRight className="size-4 text-gold" aria-hidden="true" />
                  <span className="sr-only">to</span>
                  {route.to}
                </span>
                <span className="font-serif text-xl font-semibold text-foreground">{`€${route.price}`}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={paragraph}>
          Routes from Skopje start at any address in the city or at Skopje Airport. For every other town the
          calculator estimates the price from the road distance, and we confirm the final fixed price before
          you travel. There is no meter on any route.
        </p>
        <p className={paragraph}>
          Travelling beyond North Macedonia? The{' '}
          <Link href="/prices" className={textLink}>
            price list
          </Link>{' '}
          has fixed prices to Pristina, Thessaloniki and Sofia, and{' '}
          <Link href="/ski-transfers" className={textLink}>
            ski transfers
          </Link>{' '}
          covers the resorts.
        </p>

        <h2 className={`${h2} mt-14`}>What the price includes</h2>
        <ul className="mt-5 flex flex-col gap-3">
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
          You pay your driver in cash at the end of the ride, in euros, British pounds or US dollars. There is
          no prepayment. Travelling with children? See{' '}
          <Link href="/skopje-airport-taxi-child-seat" className={textLink}>
            how to book a taxi with a child seat
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
