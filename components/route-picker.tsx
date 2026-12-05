'use client'

import { tourList } from '@/lib/site'
import { returnTransfers, transfers, type Transfer } from '@/lib/transfers'
import { skiTransfers } from '@/lib/ski-transfers'

const selectClass =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30'

function TransferOptions({ routes }: { routes: Transfer[] }) {
  return routes.map((transfer) => (
    <option key={transfer.slug} value={`transfer:${transfer.slug}`}>
      {`${transfer.route} · €${transfer.price}`}
    </option>
  ))
}

export function RoutePicker({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  // Routes without their own page stay out of the list unless one is already chosen.
  const toSkopje = returnTransfers.filter(
    (transfer) => !transfer.templated || value === `transfer:${transfer.slug}`,
  )

  return (
    <label className="flex flex-col gap-1.5 sm:col-span-2">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        Where are you going?
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        <optgroup label="From Skopje">
          <TransferOptions routes={transfers} />
        </optgroup>
        <optgroup label="To Skopje">
          <TransferOptions routes={toSkopje} />
        </optgroup>
        <optgroup label="Ski transfers">
          <TransferOptions routes={skiTransfers} />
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
