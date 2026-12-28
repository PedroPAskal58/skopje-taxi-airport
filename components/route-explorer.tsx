'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Building2, Clock, MapPin, Navigation, Plane } from 'lucide-react'
import {
  getReverse,
  hasPickupPointChoice,
  pickupPointLabels,
  transfers,
  type PickupPoint,
  type Transfer,
} from '@/lib/transfers'
import { places, toStops } from '@/lib/route-places'
import { JourneyMap } from '@/components/journey-map'
import { cn } from '@/lib/utils'

const DEFAULT_SLUG = 'skopje-ohrid'

const pickupPoints: { id: PickupPoint; icon: typeof Plane }[] = [
  { id: 'airport', icon: Plane },
  { id: 'city', icon: Building2 },
]

const fromAirport = transfers.filter((transfer) => places[transfer.to])

// Leaving from the city, the airport becomes a destination and the airport-only rides drop out.
const cityToAirport = getReverse(
  fromAirport.find(
    (transfer) => transfer.from === pickupPointLabels.airport && transfer.to === pickupPointLabels.city,
  ),
)
const fromCity = [
  ...(cityToAirport ? [cityToAirport] : []),
  ...fromAirport.filter((transfer) => hasPickupPointChoice(transfer)),
]

const destinations: Record<PickupPoint, Transfer[]> = { airport: fromAirport, city: fromCity }

const optionClass = (active: boolean) =>
  cn(
    'rounded-xl border text-left transition',
    active
      ? 'border-gold bg-gold/10 text-foreground'
      : 'border-border bg-card text-muted-foreground hover:border-gold/40 hover:text-foreground',
  )

export function RouteExplorer({
  headingLevel: Heading = 'h2',
  heading = "See Exactly Where You're Going",
}: {
  headingLevel?: 'h1' | 'h2'
  heading?: string
}) {
  const [pickup, setPickup] = useState<PickupPoint>('airport')
  const [selectedSlug, setSelectedSlug] = useState(DEFAULT_SLUG)

  const options = destinations[pickup]
  const transfer = options.find((item) => item.slug === selectedSlug) ?? options[0]
  const fromName = pickupPointLabels[pickup]
  const stops = useMemo(() => toStops([fromName, transfer.to]), [fromName, transfer.to])
  const airportStart = pickup === 'airport' && hasPickupPointChoice(transfer)

  function choosePickup(next: PickupPoint) {
    setPickup(next)
    const available = destinations[next]
    if (available.some((item) => item.slug === transfer.slug)) return
    // Airport to city and city to airport mirror each other. Airport-only rides fall back to the favourite.
    const mirrored = getReverse(transfer)
    setSelectedSlug(available.find((item) => item.slug === mirrored?.slug)?.slug ?? DEFAULT_SLUG)
  }

  return (
    <section id="routes" className="scroll-mt-16 border-y border-border bg-card/40">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">Route map</p>
          <Heading className="mt-2 text-balance font-serif text-3xl font-semibold text-foreground md:text-4xl">
            {heading}
          </Heading>
          <p className="mt-3 text-pretty text-muted-foreground">
            Choose your pickup point and destination to see the road your driver will take, door to door.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <p id="pickup-label" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Pickup from
              </p>
              <div role="group" aria-labelledby="pickup-label" className="mt-2 flex flex-wrap gap-2">
                {pickupPoints.map(({ id, icon: Icon }) => {
                  const active = id === pickup
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => choosePickup(id)}
                      aria-pressed={active}
                      className={cn(
                        'flex flex-1 items-center gap-2.5 whitespace-nowrap px-4 py-3 text-sm font-semibold',
                        optionClass(active),
                      )}
                    >
                      <Icon
                        className={cn('size-4 shrink-0', active ? 'text-gold' : 'text-muted-foreground')}
                        aria-hidden="true"
                      />
                      {pickupPointLabels[id]}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p id="destination-label" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Going to
              </p>
              <ul
                aria-labelledby="destination-label"
                className="mt-2 flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible lg:pb-0"
              >
                {options.map((item) => {
                  const active = item.slug === transfer.slug
                  return (
                    <li key={item.slug} className="min-w-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedSlug(item.slug)}
                        aria-pressed={active}
                        className={cn(
                          'flex w-full items-center justify-between gap-4 px-4 py-3 lg:gap-2 lg:px-3.5',
                          optionClass(active),
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5 whitespace-nowrap text-sm font-semibold lg:gap-2">
                          <MapPin
                            className={cn('size-4 shrink-0', active ? 'text-gold' : 'text-muted-foreground')}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.to}</span>
                        </span>
                        <span className="whitespace-nowrap text-sm font-semibold text-gold">€{item.price}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {/* The map absorbs any spare height, so the card never ends in blank space. */}
            <div className="relative h-[360px] md:h-[460px] lg:h-auto lg:min-h-[460px] lg:flex-1">
              <JourneyMap stops={stops} className="absolute inset-0 h-auto md:h-auto" />
            </div>

            <div className="flex flex-col gap-4 border-t border-border p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-serif text-lg font-semibold text-foreground">
                  {fromName}
                  <ArrowRight className="size-4 text-gold" aria-hidden="true" />
                  {transfer.to}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Navigation className="size-3.5 text-gold" aria-hidden="true" /> {transfer.distance}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-gold" aria-hidden="true" /> {transfer.duration}
                  </span>
                  <span className="font-semibold text-foreground">€{transfer.price} per car</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/transfers/${transfer.slug}`}
                  className="text-sm font-semibold text-gold hover:underline"
                >
                  Route details
                </Link>
                <Link
                  href={`/reserve?transfer=${transfer.slug}${airportStart ? '&pickup=airport' : ''}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground shadow-sm transition hover:gap-2.5 hover:brightness-90"
                >
                  Book this ride <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
