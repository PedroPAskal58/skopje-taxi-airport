'use client'

import { BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  MAX_SEDAN_PASSENGERS,
  formatDrive,
  origins,
  quoteTransfer,
  towns,
  type FixedRoutes,
  type OriginKey,
  type Town,
} from '@/lib/macedonia-towns'

const TITLE_ID = 'town-prices-title'
const originKeys: OriginKey[] = ['airport', 'city']

const regions = towns.reduce<{ name: string; towns: Town[] }[]>((groups, town) => {
  const last = groups[groups.length - 1]
  if (last?.name === town.region) last.towns.push(town)
  else groups.push({ name: town.region, towns: [town] })
  return groups
}, [])

type ShowRoute = (from: OriginKey, town: Town) => void

export function TownPriceTable({
  fixedRoutes,
  from,
  town,
  onShow,
}: {
  fixedRoutes: FixedRoutes
  from: OriginKey
  town: Town
  onShow: ShowRoute
}) {
  return (
    <section aria-labelledby={TITLE_ID}>
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-primary/5">
        <div className="flex flex-col gap-2 bg-primary px-4 py-6 text-primary-foreground sm:px-7">
          <h2 id={TITLE_ID} className="text-balance font-serif text-2xl font-semibold md:text-3xl">
            <span className="mb-1 block font-sans text-xs font-semibold uppercase tracking-[0.15em] text-gold">
              Price list
            </span>
            Taxi prices from Skopje to every town in North Macedonia
          </h2>
          <p className="text-pretty text-sm leading-relaxed text-primary-foreground/75">
            Per car, one way, for up to {MAX_SEDAN_PASSENGERS} passengers. Choose a price to load it in the
            calculator.
          </p>
        </div>

        <p className="flex items-start gap-2 border-b border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground sm:px-7">
          <BadgeCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
          <span>
            Marked prices are fixed route prices. The others are estimated by road distance and confirmed
            before you travel.
          </span>
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <caption className="sr-only">
              Taxi prices from Skopje Airport and Skopje city to towns in North Macedonia, per car, one way
            </caption>
            <thead className="text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="py-3 pl-4 pr-1 font-semibold sm:pl-7 sm:pr-2">
                  Destination
                </th>
                {originKeys.map((origin) => (
                  <th
                    key={origin}
                    scope="col"
                    className="px-1 py-3 text-right font-semibold last:pr-4 sm:px-2 sm:last:pr-7"
                  >
                    From {origins[origin].name}
                  </th>
                ))}
              </tr>
            </thead>
            {regions.map((region) => (
              <tbody key={region.name} className="divide-y divide-border border-t border-border">
                <tr>
                  <th
                    colSpan={originKeys.length + 1}
                    scope="rowgroup"
                    className="bg-secondary/60 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground sm:px-7"
                  >
                    {region.name}
                  </th>
                </tr>
                {region.towns.map((row) => (
                  <tr
                    key={row.name}
                    className={cn(
                      'transition-colors',
                      row.name === town.name ? 'bg-secondary/50' : 'hover:bg-secondary/30',
                    )}
                  >
                    <th scope="row" className="py-3 pl-4 pr-1 font-normal sm:pl-7 sm:pr-2">
                      <span className="block text-sm font-semibold text-foreground sm:text-base">{row.name}</span>
                      <span lang="mk" className="block text-sm text-muted-foreground">
                        {row.mk}
                      </span>
                    </th>
                    {originKeys.map((origin) => (
                      <RoutePrice
                        key={origin}
                        origin={origin}
                        town={row}
                        fixedRoutes={fixedRoutes}
                        pressed={row.name === town.name && origin === from}
                        onShow={onShow}
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  )
}

function RoutePrice({
  origin,
  town,
  fixedRoutes,
  pressed,
  onShow,
}: {
  origin: OriginKey
  town: Town
  fixedRoutes: FixedRoutes
  pressed: boolean
  onShow: ShowRoute
}) {
  const cell = 'px-1 py-3 text-right last:pr-4 sm:px-2 sm:last:pr-7'

  if (town.km[origin] === 0) {
    return (
      <td className={cn(cell, 'text-muted-foreground')}>
        <span aria-hidden="true">—</span>
        <span className="sr-only">Not available</span>
      </td>
    )
  }

  const fixed = fixedRoutes[origin][town.name]
  const quote = quoteTransfer({ town, from: origin, trip: 'one', passengers: 1, fixedRoutes })

  return (
    <td className={cell}>
      <div className="flex flex-col items-end gap-1 md:flex-row-reverse md:items-center md:justify-start md:gap-3">
        <button
          type="button"
          aria-pressed={pressed}
          aria-label={`${origins[origin].name} to ${town.name}, €${quote.total}${fixed ? ' fixed price' : ''}. Show in the calculator`}
          onClick={() => onShow(origin, town)}
          className={cn(
            'inline-flex h-9 items-center gap-1 rounded-full border px-2.5 font-serif text-base font-semibold transition sm:h-10 sm:gap-1.5 sm:px-3.5 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
            pressed
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-foreground hover:border-gold hover:text-gold',
          )}
        >
          {fixed && <BadgeCheck className="size-3.5 text-gold sm:size-4" aria-hidden="true" />}
          {`€${quote.total}`}
        </button>
        <span className="whitespace-nowrap text-xs text-muted-foreground sm:text-sm">
          {`${quote.km} km · ${formatDrive(quote.minutes)}`}
        </span>
      </div>
    </td>
  )
}
