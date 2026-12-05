'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  Compass,
  MapPin,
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

type Mode = 'transfer' | 'tour'

const AIRPORT = 'Skopje Airport'
const SKOPJE = 'Skopje'
const fromSkopje = [AIRPORT, SKOPJE]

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

const selectClass =
  'w-full cursor-pointer appearance-none truncate bg-transparent pr-8 text-base font-medium text-foreground outline-none [&>option]:bg-card [&>option]:text-foreground [&>optgroup]:bg-card [&>optgroup]:text-foreground'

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
    <div className="relative flex min-w-0 flex-1 flex-col gap-1 px-5 py-4 transition focus-within:bg-secondary/60">
      <label htmlFor={id} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </label>
      <div className="relative">
        {children}
        <ChevronDown
          className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

export function HeroSearch({ transfers, tours }: { transfers: TransferOption[]; tours: TourOption[] }) {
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

  const selectedTransfer = transfers.find((t) => t.slug === transferSlug)
  const airportStart = from === AIRPORT && selectedTransfer?.from === SKOPJE && selectedTransfer.to !== AIRPORT
  const reverse = selectedTransfer
    ? transfers.find((t) =>
        selectedTransfer.returnOf ? t.slug === selectedTransfer.returnOf : t.returnOf === selectedTransfer.slug,
      )
    : undefined
  const selectedTour = tours.find((t) => t.slug === tourSlug)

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
      aria-label="Find your transfer or tour"
      className="overflow-hidden rounded-2xl border border-gold/25 bg-card text-card-foreground shadow-2xl shadow-primary/15"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5">
        <div role="tablist" aria-label="Booking type" className="flex gap-6">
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
                  '-mb-px inline-flex items-center gap-2 border-b-2 py-4 text-sm font-medium transition',
                  active
                    ? 'border-gold text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className={cn('size-4', active && 'text-gold')} aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
        <p className="hidden items-center gap-2 text-sm text-muted-foreground md:inline-flex">
          <ShieldCheck className="size-4 text-gold" aria-hidden="true" />
          Your plans. Your pace. Your private driver.
        </p>
      </div>

      <div className="flex flex-col divide-y divide-border md:flex-row md:items-stretch md:divide-x md:divide-y-0">
        {mode === 'transfer' ? (
          <>
            <Field id="hero-pickup" label="Pickup location" icon={PlaneLanding}>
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
            <div className="flex items-center justify-center px-5 py-2 md:px-2 md:py-0">
              <button
                type="button"
                onClick={swapDirection}
                disabled={!reverse}
                aria-label={
                  reverse
                    ? `Swap direction to ${reverse.from} to ${reverse.to}`
                    : 'Swap pickup and destination'
                }
                title="Swap direction"
                className="inline-flex size-10 items-center justify-center rounded-full border border-border text-foreground transition hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUpDown className="size-4 md:hidden" aria-hidden="true" />
                <ArrowLeftRight className="hidden size-4 md:block" aria-hidden="true" />
              </button>
            </div>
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
          </>
        ) : (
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
        )}

        <div className="flex items-center p-4 md:pl-5">
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gold px-6 text-base font-semibold text-gold-foreground shadow-lg shadow-gold/20 transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-card md:w-auto"
          >
            {mode === 'transfer' ? 'Find my transfer' : 'Book this tour'}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/40 px-5 py-3 text-xs text-muted-foreground">
        <span>No prepayment needed. Just a little planning.</span>
        <span aria-live="polite">
          {mode === 'transfer'
            ? selectedTransfer
              ? <>{airportStart ? AIRPORT : selectedTransfer.from} to {selectedTransfer.to} <strong className="text-foreground">€{selectedTransfer.price}</strong> / car · same price both ways</>
              : 'We quote custom routes with a fixed price'
            : selectedTour
              ? <>This tour <strong className="text-foreground">from €{selectedTour.price}</strong></>
              : 'Tell us your ideas and we plan the day'}
        </span>
      </div>
    </form>
  )
}
