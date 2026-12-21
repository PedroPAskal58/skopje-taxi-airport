'use client'

import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, Building2, Minus, PlaneLanding, Plus, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  MAX_PASSENGERS,
  MAX_SEDAN_PASSENGERS,
  foldText,
  formatDrive,
  origins,
  popularTowns,
  quoteTransfer,
  towns,
  type FixedRoutes,
  type OriginKey,
  type Town,
  type Trip,
} from '@/lib/macedonia-towns'
import { RETURN_DISCOUNT_PERCENT } from '@/lib/return-price'
import { MAP_HEIGHT, MAP_WIDTH, type MacedoniaMap } from '@/lib/macedonia-map-types'
import { TownPriceTable } from '@/components/calculator/town-price-table'

type Props = {
  map: MacedoniaMap
  fixedRoutes: FixedRoutes
  whatsapp: string
}

const defaultTown = towns.find((t) => t.name === 'Ohrid') as Town

const primaryAction =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary-foreground px-5 text-sm font-bold text-primary transition hover:opacity-90'

function perPassenger(total: number, passengers: number) {
  const each = total / passengers
  return Number.isInteger(each) ? `${each}` : each.toFixed(2)
}

export function TransferCalculator({ map, fixedRoutes, whatsapp }: Props) {
  const [from, setFrom] = useState<OriginKey>('airport')
  const [town, setTown] = useState<Town>(defaultTown)
  const [trip, setTrip] = useState<Trip>('one')
  const [passengers, setPassengers] = useState(2)
  const [routeKey, setRouteKey] = useState(0)
  const resultRef = useRef<HTMLDivElement>(null)
  const routeId = useId()

  const fixed = fixedRoutes[from][town.name]
  const quote = quoteTransfer({ town, from, trip, passengers, fixedRoutes })

  function chooseTown(next: Town) {
    setTown(next)
    setRouteKey((k) => k + 1)
  }

  function chooseOrigin(next: OriginKey) {
    setFrom(next)
    if (next === 'city' && town.name === 'Skopje city') setTown(defaultTown)
    setRouteKey((k) => k + 1)
  }

  function showRoute(nextFrom: OriginKey, nextTown: Town) {
    setFrom(nextFrom)
    setTown(nextTown)
    setRouteKey((k) => k + 1)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    resultRef.current?.focus({ preventScroll: true })
    resultRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const booking = new URLSearchParams({ transfer: fixed?.slug ?? 'custom' })
  if (from === 'airport') booking.set('pickup', 'airport')
  if (!fixed) booking.set('to', town.name)
  booking.set('passengers', String(passengers))
  if (trip === 'return') booking.set('trip', 'return')
  const bookHref = `/reserve?${booking}`

  const message = `Hi! I'd like a ${trip === 'return' ? 'return' : 'one-way'} transfer from ${origins[from].name} to ${town.name} for ${passengers} passenger${passengers > 1 ? 's' : ''}. The calculator shows €${quote.total}.`
  const whatsappHref = `${whatsapp}?text=${encodeURIComponent(message)}`

  const breakdown: [string, string][] = [
    [quote.isFixed ? 'Route price' : `Distance rate · ${quote.km} km`, `€${quote.base}`],
  ]
  if (quote.van) breakdown.push(['Van for 5+ passengers', `+€${quote.vanSurcharge}`])
  if (trip === 'return') {
    breakdown.push(['Return ride', `+€${quote.oneWay}`], ['Return discount', `−€${quote.returnDiscount}`])
  }
  breakdown.push(['Tolls and airport waiting', 'Included'])

  return (
    <div className="flex flex-col gap-14 md:gap-20">
      <div data-reveal="none" className="grid items-start gap-4 md:grid-cols-[360px_1fr] lg:grid-cols-[380px_1fr]">
        <form
          className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm md:sticky md:top-24"
          aria-label="Transfer price calculator"
          onSubmit={(e) => e.preventDefault()}
        >
          <Segmented
            label="Pickup"
            value={from}
            onChange={chooseOrigin}
            options={[
              { value: 'airport', label: 'Skopje Airport', icon: <PlaneLanding className="size-4" aria-hidden="true" /> },
              { value: 'city', label: 'Skopje city', icon: <Building2 className="size-4" aria-hidden="true" /> },
            ]}
          />

          <TownCombobox from={from} town={town} onChoose={chooseTown} />

          <Segmented
            label="Trip"
            value={trip}
            onChange={setTrip}
            options={[
              { value: 'one', label: 'One way' },
              { value: 'return', label: `Return · save ${RETURN_DISCOUNT_PERCENT}%` },
            ]}
          />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-muted-foreground" id="pax-label">
                Passengers
              </span>
              <div className="flex items-center gap-1 rounded-xl border border-border p-1" role="group" aria-labelledby="pax-label">
                <button
                  type="button"
                  aria-label="Fewer passengers"
                  disabled={passengers <= 1}
                  onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                  className="grid size-9 place-items-center rounded-lg bg-secondary text-primary transition disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <output aria-live="polite" className="min-w-8 text-center font-bold text-foreground">
                  {passengers}
                </output>
                <button
                  type="button"
                  aria-label="More passengers"
                  disabled={passengers >= MAX_PASSENGERS}
                  onClick={() => setPassengers((p) => Math.min(MAX_PASSENGERS, p + 1))}
                  className="grid size-9 place-items-center rounded-lg bg-secondary text-primary transition disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {quote.van ? 'Passenger van · 5 to 8 passengers with luggage' : 'Sedan · up to 4 passengers with luggage'}
            </p>
          </div>
        </form>

        <section className="flex flex-col gap-4" aria-label="Your transfer">
          <div
            ref={resultRef}
            role="group"
            aria-labelledby={routeId}
            aria-live="polite"
            tabIndex={-1}
            className="flex scroll-mt-28 flex-wrap overflow-hidden rounded-2xl border border-border bg-card shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <div className="flex flex-[1_1_280px] flex-col gap-4 p-5">
              <p id={routeId} className="flex flex-wrap items-center gap-2 text-lg font-bold text-foreground">
                {origins[from].name}
                <ArrowRight className="size-4 text-gold" aria-hidden="true" />
                <span className="sr-only">to</span>
                {town.name}
              </p>
              <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <div className="flex gap-1">
                  <dt>Distance</dt>
                  <dd className="font-bold text-foreground">{quote.km} km</dd>
                </div>
                <div className="flex gap-1">
                  <dt>Drive</dt>
                  <dd className="font-bold text-foreground">~{formatDrive(quote.minutes)}</dd>
                </div>
                <div className="flex gap-1">
                  <dt>Car</dt>
                  <dd className="font-bold text-foreground">{quote.van ? 'Van' : 'Sedan'}</dd>
                </div>
              </dl>
              <ul className="flex flex-col gap-1.5 border-t border-dashed border-border pt-3 text-sm">
                {breakdown.map(([label, value]) => (
                  <li key={label} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold text-foreground">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="order-first flex flex-[0_1_260px] grow flex-col justify-between gap-4 bg-primary p-5 text-primary-foreground lg:order-none">
              <span className="self-start rounded-full bg-primary-foreground/15 px-2.5 py-0.5 text-xs font-bold">
                {quote.isFixed ? 'Fixed route price' : 'Estimated by distance'}
              </span>
              <p className="font-serif text-5xl font-semibold leading-none">
                €{quote.total}
                <span className="mt-2 block font-sans text-sm font-medium leading-relaxed opacity-75">
                  {trip === 'return' ? 'per car, there and back' : 'per car, one way'}
                  {passengers > 1 && (
                    <span className="block">
                      €{perPassenger(quote.total, passengers)} each for {passengers} passengers
                    </span>
                  )}
                </span>
              </p>
              {quote.van ? (
                <div className="flex flex-col gap-2">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={primaryAction}>
                    Message us on WhatsApp
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                  <p className="text-sm leading-relaxed opacity-75">
                    Online booking covers up to {MAX_SEDAN_PASSENGERS} passengers. For a larger group, message us
                    and we confirm the vehicle and the price.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href={bookHref} className={primaryAction}>
                    Book this transfer
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-primary-foreground/35 px-5 text-sm font-bold transition hover:bg-primary-foreground/10"
                  >
                    Ask on WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>

          <RouteMap map={map} from={from} town={town} routeKey={routeKey} onChoose={chooseTown} />

          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            Routes we already run use their published fixed price. Other towns are estimated by road distance; we
            confirm the final fixed price before you travel.
          </p>
        </section>
      </div>

      <TownPriceTable fixedRoutes={fixedRoutes} from={from} town={town} onShow={showRoute} />
    </div>
  )
}

function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; icon?: React.ReactNode }[]
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="text-sm font-semibold text-muted-foreground">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-sm font-semibold text-muted-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
              option.value === value && 'bg-card text-primary shadow-sm',
            )}
          >
            {option.icon}
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function TownCombobox({ from, town, onChoose }: { from: OriginKey; town: Town; onChoose: (town: Town) => void }) {
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()
  const inputId = useId()

  const matches = useMemo(() => {
    const q = foldText((query ?? '').trim())
    return towns.filter(
      (t) =>
        !(from === 'city' && t.name === 'Skopje city') &&
        (!q || foldText(t.name).includes(q) || foldText(t.mk).includes(q) || foldText(t.region).includes(q)),
    )
  }, [query, from])

  function choose(t: Town) {
    onChoose(t)
    setQuery(null)
    setOpen(false)
  }

  function scrollTo(index: number) {
    setActive(index)
    listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' })
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) setOpen(true)
      else scrollTo(Math.min(active + 1, matches.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      scrollTo(Math.max(active - 1, 0))
    } else if (e.key === 'Enter') {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      if (matches[active]) choose(matches[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      setQuery(null)
    }
  }

  let lastRegion = ''

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-semibold text-muted-foreground">
        Destination
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
          placeholder="Search a town, e.g. Ohrid or Охрид"
          value={query ?? town.name}
          onFocus={(e) => {
            e.target.select()
            setActive(0)
            setOpen(true)
          }}
          onBlur={() => {
            setOpen(false)
            setQuery(null)
          }}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
          onKeyDown={onKeyDown}
          className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-3.5 font-semibold text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-gold"
        />
        {open && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label="Towns"
            className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-72 overflow-auto rounded-xl border border-border bg-card p-1.5 shadow-lg"
          >
            {matches.length === 0 ? (
              <li className="p-3 text-sm text-muted-foreground">No town found. Ask us on WhatsApp for a custom quote.</li>
            ) : (
              matches.map((t, i) => {
                const header = t.region !== lastRegion ? t.region : null
                lastRegion = t.region
                return (
                  <li key={t.name} role="presentation">
                    {header && (
                      <p className="px-2.5 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                        {header}
                      </p>
                    )}
                    <div
                      id={`${listId}-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={i === active}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        choose(t)
                      }}
                      onMouseEnter={() => setActive(i)}
                      className={cn(
                        'flex cursor-pointer justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-foreground',
                        i === active && 'bg-secondary',
                      )}
                    >
                      <span className="font-medium">{t.name}</span>
                      <span className="whitespace-nowrap text-muted-foreground">{t.km[from]} km</span>
                    </div>
                  </li>
                )
              })
            )}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Popular destinations">
        {popularTowns.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={town.name === name}
            onClick={() => choose(towns.find((t) => t.name === name) as Town)}
            className={cn(
              'rounded-full border border-border bg-card px-3 py-1 text-sm font-semibold text-foreground transition hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
              town.name === name && 'border-primary bg-primary text-primary-foreground hover:border-primary',
            )}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

function RouteMap({
  map,
  from,
  town,
  routeKey,
  onChoose,
}: {
  map: MacedoniaMap
  from: OriginKey
  town: Town
  routeKey: number
  onChoose: (town: Town) => void
}) {
  const o = map.origins[from]
  const d = map.towns[town.name]
  const dx = d.x - o.x
  const dy = d.y - o.y
  const len = Math.hypot(dx, dy) || 1
  const bend = Math.min(60, len * 0.2)
  const cx = (o.x + d.x) / 2 - (dy / len) * bend
  const cy = (o.y + d.y) / 2 + (dx / len) * bend
  const originLeft = d.x > o.x && o.x > MAP_WIDTH * 0.35
  const destLeft = d.x > MAP_WIDTH * 0.7
  const showDestLabel = !(from === 'city' && town.name === 'Skopje city')

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="block aspect-[4/3] w-full"
        role="img"
        aria-label={`Map of North Macedonia showing the route from ${origins[from].name} to ${town.name}`}
      >
        <g>
          {map.countries.map((c) => (
            <path
              key={c.id}
              d={c.d}
              className={c.home ? 'fill-card stroke-gold/50' : 'fill-background stroke-border'}
              strokeWidth={c.home ? 1.4 : 0.8}
            />
          ))}
        </g>
        <path
          key={routeKey}
          d={`M${o.x},${o.y} Q${cx},${cy} ${d.x},${d.y}`}
          pathLength={1}
          className="calc-route fill-none stroke-gold"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <g>
          {towns.map((t) => {
            const p = map.towns[t.name]
            const isDest = t.name === town.name
            const disabled = from === 'city' && t.name === 'Skopje city'
            return (
              <g
                key={t.name}
                onClick={() => !disabled && onChoose(t)}
                className={cn('group', !disabled && 'cursor-pointer')}
              >
                <title>{t.name}</title>
                {/* The dot is only a few pixels wide on a phone, so a larger invisible circle takes the tap. */}
                <circle cx={p.x} cy={p.y} r={13} className="fill-transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isDest ? 8 : 4}
                  className={cn('transition-all', isDest ? 'fill-gold' : 'fill-muted-foreground/60 group-hover:fill-gold')}
                />
              </g>
            )
          })}
        </g>
        <circle cx={o.x} cy={o.y} r={7} className="fill-primary" />
        <MapLabel x={o.x} y={o.y} text={origins[from].name} left={originLeft} />
        {showDestLabel && <MapLabel x={d.x} y={d.y} text={town.name} left={destLeft} />}
      </svg>
      <span className="absolute bottom-2.5 left-3 rounded-md bg-card/85 px-2 py-1 text-xs text-muted-foreground">
        Tap any dot to pick a town
      </span>
    </div>
  )
}

function MapLabel({ x, y, text, left }: { x: number; y: number; text: string; left: boolean }) {
  return (
    <text
      x={left ? x - 12 : x + 12}
      y={y + 4}
      textAnchor={left ? 'end' : 'start'}
      className="pointer-events-none fill-primary stroke-card text-[13px] font-bold"
      strokeWidth={3}
      paintOrder="stroke"
    >
      {text}
    </text>
  )
}
