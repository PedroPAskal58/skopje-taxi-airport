'use client'

import { tourList } from '@/lib/site'
import { transfers } from '@/lib/transfers'
import { skiTransfers } from '@/lib/ski-transfers'

const selectClass =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30'

export function RoutePicker({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="flex flex-col gap-1.5 sm:col-span-2">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        Where are you going?
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        <optgroup label="Transfers">
          {transfers.map((transfer) => (
            <option key={transfer.slug} value={`transfer:${transfer.slug}`}>
              {`${transfer.route} · from €${transfer.price}`}
            </option>
          ))}
        </optgroup>
        <optgroup label="Ski transfers">
          {skiTransfers.map((transfer) => (
            <option key={transfer.slug} value={`transfer:${transfer.slug}`}>
              {`${transfer.route} · from €${transfer.price}`}
            </option>
          ))}
        </optgroup>
        <optgroup label="Day tours">
          {tourList.map((tour) => (
            <option key={tour.slug} value={`tour:${tour.slug}`}>
              {`${tour.title} · from €${tour.price}`}
            </option>
          ))}
        </optgroup>
        <optgroup label="Somewhere else">
          <option value="transfer:custom">Another route (we send you a price)</option>
          <option value="tour:custom">A custom day tour</option>
        </optgroup>
      </select>
      <span className="text-sm text-muted-foreground">
        Pick any transfer or day tour. The child seat is free on all of them.
      </span>
    </label>
  )
}
