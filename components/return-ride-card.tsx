'use client'

import { useId } from 'react'
import { ArrowRight, Plus, Repeat2, X } from 'lucide-react'
import { bookingDateBounds } from '@/lib/booking-validation'
import { endsAtSkopjeAirport, hasLockedAirportPickup, pickupArea } from '@/lib/transfers'
import { roundTripPrice, type ReturnAddresses, type ReturnRide, type RoundTrip } from '@/lib/round-trip'

const inputCls =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-gold focus:ring-2 focus:ring-gold/30'
const labelCls = 'text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground'

export function ReturnRideCard({
  trip,
  enabled,
  onToggle,
  ride,
  addresses,
  onChange,
  minDate,
  className = '',
}: {
  trip: RoundTrip
  enabled: boolean
  onToggle: (enabled: boolean) => void
  ride: ReturnRide
  addresses: ReturnAddresses
  onChange: (field: keyof ReturnRide, value: string) => void
  minDate?: string
  className?: string
}) {
  const panelId = useId()
  const bounds = bookingDateBounds()
  const { outbound, back } = trip
  const price = roundTripPrice(trip)
  const set = (field: keyof ReturnRide) => (e: React.ChangeEvent<HTMLInputElement>) => onChange(field, e.target.value)

  return (
    <fieldset className={className}>
      <legend className={labelCls}>Need a ride back?</legend>
      <div
        className={`mt-2 rounded-2xl border transition ${
          enabled
            ? 'border-gold bg-gold/5 ring-2 ring-gold/30'
            : 'border-dashed border-border bg-secondary/30 hover:border-gold/50'
        }`}
      >
        <button
          type="button"
          aria-expanded={enabled}
          aria-controls={enabled ? panelId : undefined}
          onClick={() => onToggle(!enabled)}
          className="flex w-full items-center gap-3 rounded-2xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
        >
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-lg ${
              enabled ? 'bg-gold text-gold-foreground' : 'bg-secondary text-gold'
            }`}
          >
            <Repeat2 className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground">
              {enabled ? 'Return transfer added' : 'Add a return transfer'}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              <span className="flex flex-wrap items-center gap-x-1.5">
                {back.from}
                <ArrowRight className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                <span className="sr-only">to</span>
                {back.to}
              </span>
              <span className="font-semibold text-foreground">€{back.price}</span>
            </span>
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
              enabled ? 'border border-border bg-background text-muted-foreground' : 'bg-gold text-gold-foreground'
            }`}
          >
            {enabled ? (
              <>
                <X className="size-3.5" aria-hidden="true" /> Remove
              </>
            ) : (
              <>
                <Plus className="size-3.5" aria-hidden="true" /> Add
              </>
            )}
          </span>
        </button>

        {enabled && (
          <div id={panelId} className="grid grid-cols-1 gap-4 border-t border-gold/30 p-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>
                Return date<span className="ml-0.5 text-gold">*</span>
              </span>
              <input
                required
                type="date"
                min={minDate || bounds.min}
                max={bounds.max}
                value={ride.date}
                onChange={set('date')}
                className={inputCls}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>
                Return time (Skopje)<span className="ml-0.5 text-gold">*</span>
              </span>
              <input required type="time" value={ride.time} onChange={set('time')} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>
                {hasLockedAirportPickup(back) ? 'Return pickup' : `Return pickup in ${pickupArea(back)}`}
                <span className="ml-0.5 text-gold">*</span>
              </span>
              <input
                required
                minLength={3}
                maxLength={250}
                value={addresses.pickup}
                onChange={set('pickup')}
                className={inputCls}
                placeholder="Hotel name or street & number"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>
                Return drop-off<span className="ml-0.5 text-gold">*</span>
              </span>
              <input
                required
                minLength={3}
                maxLength={250}
                value={addresses.dropoff}
                onChange={set('dropoff')}
                className={inputCls}
                placeholder="Airport, hotel name or street & number"
              />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className={labelCls}>
                {endsAtSkopjeAirport(back) ? 'Return departure flight' : 'Return flight number'}
              </span>
              <input
                maxLength={30}
                value={ride.flight}
                onChange={set('flight')}
                className={inputCls}
                placeholder="Optional"
              />
            </label>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl border border-border bg-background px-4 py-3 sm:col-span-2">
              <span className="text-sm text-muted-foreground">
                Outbound €{outbound.price} + return €{back.price}{' '}
                <span className="whitespace-nowrap">− €{price.discount} return discount</span>
              </span>
              <span className="text-sm font-semibold text-foreground">
                Round trip total{' '}
                <span className="font-serif text-lg text-gold">€{price.total}</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-2">
              Sent as two rides in one request. Each ride is confirmed and tracked on its own.
            </p>
          </div>
        )}
      </div>
    </fieldset>
  )
}
