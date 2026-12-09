import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { breadcrumbList, pageMetadata } from '@/lib/seo'
import { transfers } from '@/lib/site'
import { SiteHeader } from '@/components/site-header'
import { RouteExplorer } from '@/components/route-explorer'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'

export const metadata: Metadata = pageMetadata({
  title: 'Skopje Transfer Route Map | Ohrid, Sofia, Pristina',
  description:
    'Interactive route map for private transfers from Skopje Airport: see the road to Ohrid, Pristina, Sofia, Thessaloniki and Tirana, with distance and drive time.',
  path: '/routes',
})

const structuredData = {
  '@context': 'https://schema.org',
  ...breadcrumbList({ name: 'Route map', path: '/routes' }),
}

const linkClass = 'font-semibold text-foreground underline underline-offset-4 transition hover:text-gold'

export default function RoutesPage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <RouteExplorer headingLevel="h1" heading="Skopje Transfer Route Map" />

        <section aria-labelledby="all-routes-heading" className="bg-background">
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
            <h2 id="all-routes-heading" className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
              Every route from Skopje and Skopje Airport
            </h2>
            <div className="mt-4 flex max-w-3xl flex-col gap-4 leading-relaxed text-muted-foreground">
              <p>
                The map shows the road your driver takes on each private transfer from Skopje International
                Airport (SKP) and from Skopje itself. Pick a destination to see the route, the distance by road
                and the usual driving time. Every ride is door to door in a private car for up to 4 passengers,
                and each route also runs in the other direction, back to Skopje.
              </p>
              <p>
                Rides to Kosovo, Serbia, Bulgaria, Greece, Albania and Montenegro cross a border, so keep your
                passport or ID card to hand. Looking for fares? See the{' '}
                <Link href="/prices" className={linkClass}>
                  full Skopje Airport taxi price list
                </Link>
                . Heading for the snow? The resort routes are on the{' '}
                <Link href="/ski-transfers" className={linkClass}>
                  ski transfers
                </Link>{' '}
                page.
              </p>
            </div>

            <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {transfers.map((transfer) => (
                <li key={transfer.slug}>
                  <Link
                    href={`/transfers/${transfer.slug}`}
                    className="group flex h-full items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 transition hover:border-gold/50"
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="font-semibold text-foreground group-hover:text-gold">
                        {transfer.from} to {transfer.to}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {transfer.distance} · {transfer.duration}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-gold transition group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
