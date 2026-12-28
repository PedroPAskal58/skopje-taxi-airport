'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  CircleDot,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  PlaneLanding,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type TransferOption = {
  slug: string
  from: string
  to: string
  price: number
  returnOf?: string
  templated?: boolean
}
type TourOption = { slug: string; title: string; price: number }
type Contact = { whatsapp: string; phoneHref: string }

type Mode = 'transfer' | 'tour'

type Summary = {
  route?: string
  title: string
  detail: string
  price?: number
  startingFrom?: boolean
}

const AIRPORT = 'Skopje Airport'
const SKOPJE = 'Skopje'
const fromSkopje = [AIRPORT, SKOPJE]

// The rides most visitors ask for get a one-tap shortcut that shows the price up front.
const POPULAR_DESTINATIONS = [SKOPJE, 'Ohrid', 'Pristina', 'Thessaloniki']

// "Skopje" and "Skopje City" are the same place to a visitor, so they share one pickup.
function pickupOf(transfer: Pick<TransferOption, 'from'>) {
  return transfer.from === 'Skopje City' ? SKOPJE : transfer.from
}

// Every ride from Skopje can also start at the airport for the same price.
function startsFrom(transfer: Pick<TransferOption, 'from' | 'to'>, pickup: string) {
  return pickupOf(transfer) === pickup || (pickup === AIRPORT && transfer.from === SKOPJE && transfer.to !== AIRPORT)
}

function pickupLabel(pickup: string) {
  if (pickup === AIRPORT) return 'Skopje Airport (SKP)'
  if (pickup === SKOPJE) return 'Skopje'
  return pickup
}

function destinationLabel(transfer: Pick<TransferOption, 'from' | 'to'>) {
  if (transfer.to === SKOPJE && transfer.from !== AIRPORT) return 'Skopje (city or airport)'
  if (transfer.to === AIRPORT) return 'Skopje Airport (SKP)'
  return transfer.to
}

// The select fills its whole field, so a tap anywhere on the box opens the list.
const selectClass =
  'absolute inset-0 size-full cursor-pointer appearance-none truncate rounded-xl bg-transparent pb-2 pl-13 pr-11 pt-7 text-[1.0625rem] font-semibold text-foreground outline-none sm:pl-14 sm:pr-12 lg:pb-2.5 lg:pt-8 [&_option]:bg-card [&_option]:font-normal [&_option]:text-foreground [&>optgroup]:bg-card [&>optgroup]:text-foreground'

// Two full-width buttons under the thumb on phones, quiet text links once there is room.
const contactLinkClass =
  'inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-3 font-semibold text-foreground transition hover:border-gold/60 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-9 sm:flex-none sm:border-transparent sm:px-2 sm:hover:border-transparent'

function Field({
  id,
  label,
  icon: Icon,
  children,
}: {
  id: string
  label: string
  icon: typeof MapPin
  children: React.ReactNode
}) {
  return (
    <div className="relative h-16 min-w-0 rounded-xl border border-input bg-card transition-[border-color,box-shadow] hover:border-gold/60 focus-within:border-gold focus-within:ring-[3px] focus-within:ring-gold/25 sm:flex-1 lg:h-18">
      <span
        className="pointer-events-none absolute left-4 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center text-gold sm:left-5"
        aria-hidden="true"
      >
        <Icon className="size-5" />
      </span>
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-13 top-2.5 text-xs font-medium text-muted-foreground sm:left-14 lg:top-3.5"
      >
        {label}
      </label>
      {children}
      <ChevronDown
        className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground sm:right-5"
        aria-hidden="true"
      />
    </div>
  )
}

export function HeroSearch({
  transfers,
  tours,
  contact,
}: {
  transfers: TransferOption[]
  tours: TourOption[]
  contact: Contact
}) {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('transfer')

  const [from, setFrom] = useState(AIRPORT)
  const [skopjePickup, setSkopjePickup] = useState(AIRPORT)
  const [transferSlug, setTransferSlug] = useState(
    () => transfers.find((t) => pickupOf(t) === AIRPORT)?.slug ?? '',
  )
  const [tourSlug, setTourSlug] = useState(tours[0]?.slug ?? '')

  // Routes without their own page are reachable through the swap button, not the lists.
  const toSkopjePickups = useMemo(() => {
    const written = transfers.filter((t) => t.returnOf && !t.templated).map(pickupOf)
    return Array.from(new Set([...written, from])).filter((pickup) => !fromSkopje.includes(pickup))
  }, [transfers, from])
  const destinations = useMemo(
    () => transfers.filter((t) => startsFrom(t, from) && (!t.templated || t.slug === transferSlug)),
    [transfers, from, transferSlug],
  )
  const popular = useMemo(
    () => POPULAR_DESTINATIONS.flatMap((place) => destinations.find((t) => t.to === place && !t.templated) ?? []),
    [destinations],
  )

  const selectedTransfer = transfers.find((t) => t.slug === transferSlug)
  const airportStart = from === AIRPORT && selectedTransfer?.from === SKOPJE && selectedTransfer.to !== AIRPORT
  const reverse = selectedTransfer
    ? transfers.find((t) =>
        selectedTransfer.returnOf ? t.slug === selectedTransfer.returnOf : t.returnOf === selectedTransfer.slug,
      )
    : undefined
  const selectedTour = tours.find((t) => t.slug === tourSlug)

  const summary: Summary =
    mode === 'transfer'
      ? selectedTransfer
        ? {
            route: `${airportStart ? AIRPORT : selectedTransfer.from} to ${selectedTransfer.to}`,
            title: 'Fixed price per car',
            detail: 'Same price both ways',
            price: selectedTransfer.price,
          }
        : { title: 'Custom route', detail: 'We quote custom routes with a fixed price' }
      : selectedTour
        ? {
            title: 'Private day tour',
            detail: 'Per car, your own driver',
            price: selectedTour.price,
            startingFrom: true,
          }
        : { title: 'Custom tour', detail: 'Tell us your ideas and we plan the day' }

  function handlePickupChange(value: string) {
    setFrom(value)
    if (fromSkopje.includes(value)) setSkopjePickup(value)
    if (selectedTransfer && startsFrom(selectedTransfer, value)) return
    const first = transfers.find((t) => startsFrom(t, value) && !t.templated)
    setTransferSlug(first?.slug ?? 'custom')
  }

  function swapDirection() {
    if (!reverse) return
    const canStartAtAirport = reverse.from === SKOPJE && reverse.to !== AIRPORT
    setFrom(canStartAtAirport ? skopjePickup : pickupOf(reverse))
    setTransferSlug(reverse.slug)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === 'transfer') {
      const pickup = airportStart ? '&pickup=airport' : ''
      router.push(`/reserve?transfer=${encodeURIComponent(transferSlug || 'custom')}${pickup}`)
    } else {
      router.push(`/reserve?tour=${encodeURIComponent(tourSlug || 'custom')}`)
    }
  }

  const tabs: { id: Mode; label: string; icon: typeof MapPin }[] = [
    { id: 'transfer', label: 'Private transfers', icon: PlaneLanding },
    { id: 'tour', label: 'Day tours', icon: Compass },
  ]

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="hero-search-title"
      className="rounded-3xl border border-gold/20 bg-card p-4 text-card-foreground shadow-2xl shadow-primary/15 sm:p-5 lg:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <h2 id="hero-search-title" className="px-1 font-serif text-[1.375rem] font-semibold leading-tight sm:px-0 sm:text-2xl">
          Where can we take you?
        </h2>
        <div role="tablist" aria-label="Booking type" className="flex gap-1 rounded-xl bg-secondary p-1">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = mode === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={cn(
                  'inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-10 sm:flex-none sm:px-4',
                  active
                    ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className={cn('size-4', active && 'text-gold')} aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-5">
        {mode === 'transfer' ? (
          <div className="relative flex min-w-0 flex-col gap-2 sm:flex-row sm:gap-4 lg:col-start-1 lg:row-start-1">
            <Field id="hero-pickup" label="Pickup location" icon={CircleDot}>
              <select
                id="hero-pickup"
                value={from}
                onChange={(e) => handlePickupChange(e.target.value)}
                className={selectClass}
              >
                <optgroup label="From Skopje">
                  {fromSkopje.map((pickup) => (
                    <option key={pickup} value={pickup}>
                      {pickupLabel(pickup)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="To Skopje from…">
                  {toSkopjePickups.map((pickup) => (
                    <option key={pickup} value={pickup}>
                      {pickup}
                    </option>
                  ))}
                </optgroup>
              </select>
            </Field>
            <button
              type="button"
              onClick={swapDirection}
              disabled={!reverse}
              aria-label={
                reverse ? `Swap direction to ${reverse.from} to ${reverse.to}` : 'Swap pickup and destination'
              }
              title="Swap direction"
              className="absolute left-2.5 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-input bg-card text-foreground shadow-sm transition after:absolute after:-inset-1 after:rounded-full hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground/50 disabled:shadow-none sm:left-1/2 sm:-translate-x-1/2"
            >
              <ArrowUpDown className="size-4 sm:hidden" aria-hidden="true" />
              <ArrowLeftRight className="hidden size-4 sm:block" aria-hidden="true" />
            </button>
            <Field id="hero-destination" label="Where to?" icon={MapPin}>
              <select
                id="hero-destination"
                value={transferSlug}
                onChange={(e) => setTransferSlug(e.target.value)}
                className={selectClass}
              >
                {destinations.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {destinationLabel(t)}
                  </option>
                ))}
                <option value="custom">Somewhere else</option>
              </select>
            </Field>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col sm:flex-row lg:col-start-1 lg:row-start-1">
            <Field id="hero-tour" label="Choose a day tour" icon={Compass}>
              <select
                id="hero-tour"
                value={tourSlug}
                onChange={(e) => setTourSlug(e.target.value)}
                className={selectClass}
              >
                {tours.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
                <option value="custom">Plan a custom tour</option>
              </select>
            </Field>
          </div>
        )}

        {mode === 'transfer' && popular.length > 1 && (
          <div
            role="group"
            aria-label={`Popular rides from ${pickupLabel(from)}`}
            className="-mx-4 -my-1 flex min-w-0 items-center gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 lg:col-start-1 lg:row-start-2 lg:self-center [&::-webkit-scrollbar]:hidden"
          >
            <span className="shrink-0 pl-1 pr-1 text-xs font-medium text-muted-foreground sm:pl-0">Popular</span>
            {popular.map((t) => {
              const active = t.slug === transferSlug
              return (
                <button
                  key={t.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTransferSlug(t.slug)}
                  className={cn(
                    'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-9',
                    active
                      ? 'border-gold bg-gold/10 text-gold'
                      : 'border-border bg-card text-foreground hover:border-gold/60 hover:bg-secondary',
                  )}
                >
                  {destinationLabel(t)}
                  <span className="font-semibold">€{t.price}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Holds the row open when there are no shortcuts, so the price and button stay put after a swap. */}
        {mode === 'transfer' && popular.length <= 1 && (
          <p className="flex min-h-10 items-center px-1 text-sm leading-5 text-muted-foreground sm:min-h-9 sm:px-0 lg:col-start-1 lg:row-start-2 lg:self-center">
            Every route runs in both directions at the same price.
          </p>
        )}

        {mode === 'tour' && (
          <p className="px-1 text-sm leading-relaxed text-muted-foreground sm:px-0 lg:col-start-1 lg:row-start-2 lg:self-center">
            Up to 4 passengers per car. Entrance tickets and meals are paid on site.{' '}
            <Link href="/tours" className="font-semibold text-gold underline-offset-4 hover:underline">
              Compare all day tours
            </Link>
          </p>
        )}

        <div className="flex flex-col gap-3 rounded-2xl bg-secondary/70 p-3 sm:flex-row sm:items-center sm:gap-6 sm:p-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex-col lg:items-stretch lg:justify-between lg:gap-3 lg:p-3">
          <div aria-live="polite" className="flex min-w-0 items-center justify-between gap-4 px-1 sm:flex-1 lg:flex-none lg:px-2 lg:pt-1">
            <p className="flex min-w-0 flex-col">
              {summary.route && <span className="sr-only">{summary.route}.</span>}
              <span className="text-sm font-semibold">{summary.title}</span>
              <span className="text-xs leading-relaxed text-muted-foreground">{summary.detail}</span>
            </p>
            {summary.price !== undefined && (
              <p className="flex shrink-0 flex-col items-end whitespace-nowrap">
                {summary.startingFrom && (
                  <span className="text-xs font-medium leading-none text-muted-foreground">from</span>
                )}
                <span className="text-3xl font-bold tabular-nums tracking-tight">€{summary.price}</span>
              </p>
            )}
          </div>
          <button
            type="submit"
            className="group inline-flex h-14 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-7 text-base font-semibold text-gold-foreground shadow-lg shadow-gold/25 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-secondary active:scale-[0.99] sm:w-auto lg:h-13 lg:w-full"
          >
            {mode === 'transfer' ? 'Find my transfer' : 'Book this tour'}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-3">
        <p className="flex items-center gap-2 px-1 text-xs text-muted-foreground sm:px-0 sm:text-sm">
          <ShieldCheck className="size-4 shrink-0 text-gold" aria-hidden="true" />
          No prepayment needed. Just a little planning.
        </p>
        <div className="flex items-center gap-2 text-sm sm:gap-1">
          <span className="hidden pr-1 text-muted-foreground sm:inline">Prefer to talk?</span>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer" className={contactLinkClass}>
            <MessageCircle className="size-4 text-gold" aria-hidden="true" />
            WhatsApp
          </a>
          <a href={contact.phoneHref} className={contactLinkClass}>
            <Phone className="size-4 text-gold" aria-hidden="true" />
            Call us
          </a>
        </div>
      </div>
    </form>
  )
}
