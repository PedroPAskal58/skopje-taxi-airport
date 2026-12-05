'use client'

import { ArrowRight } from 'lucide-react'
import { getReverse, type Transfer } from '@/lib/transfers'

export function DirectionSwitch({
  transfer,
  onChange,
  className = '',
}: {
  transfer: Transfer
  onChange: (slug: string) => void
  className?: string
}) {
  const reverse = getReverse(transfer)
  if (!reverse) return null
  const directions = transfer.returnOf ? [reverse, transfer] : [transfer, reverse]

  return (
    <fieldset className={className}>
      <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        Which direction?
      </legend>
      <div
        role="radiogroup"
        className="mt-2 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-secondary/40 p-1"
      >
        {directions.map((direction) => {
          const active = direction.slug === transfer.slug
          return (
            <button
              key={direction.slug}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                if (!active) onChange(direction.slug)
              }}
              className={`flex min-h-11 flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-xl px-3 py-2.5 text-center text-sm font-semibold leading-tight transition ${
                active ? 'bg-gold text-gold-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {direction.from}
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only">to</span>
              {direction.to}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Same price both ways: €{transfer.price} per car.</p>
    </fieldset>
  )
}
