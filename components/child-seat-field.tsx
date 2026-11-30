'use client'

import { Baby, Plus, X } from 'lucide-react'
import { CHILD_AGES, MAX_CHILD_SEATS, childAgeLabel } from '@/lib/child-seats'

const selectClass =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30'

export function ChildSeatField({
  ages,
  onChange,
}: {
  ages: string[]
  onChange: (ages: string[]) => void
}) {
  const enabled = ages.length > 0

  return (
    <fieldset
      id="child-seat"
      className={`scroll-mt-28 rounded-2xl border p-4 transition sm:col-span-2 ${
        enabled ? 'border-gold/50 bg-gold/5' : 'border-border bg-background'
      }`}
    >
      <legend className="sr-only">Child seat</legend>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={enabled}
          onChange={e => onChange(e.target.checked ? [''] : [])}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-gold"
        />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
            <Baby className="size-4 text-gold" aria-hidden="true" />
            I need a child seat
            <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs font-semibold text-gold">Free</span>
          </span>
          <span className="text-sm leading-relaxed text-muted-foreground">
            Baby and child seats cost nothing. Tell us each child&apos;s age and the right seat is
            fitted before your driver arrives.
          </span>
        </span>
      </label>

      {enabled && (
        <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          {ages.map((age, index) => (
            <div key={index} className="flex items-end gap-2">
              <label className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {ages.length > 1 ? `Child ${index + 1} age` : 'Child’s age'}
                  <span className="ml-0.5 text-gold">*</span>
                </span>
                <select
                  required
                  value={age}
                  onChange={e => onChange(ages.map((current, i) => (i === index ? e.target.value : current)))}
                  className={selectClass}
                >
                  <option value="">Select age</option>
                  {CHILD_AGES.map(option => (
                    <option key={option} value={String(option)}>
                      {childAgeLabel(option)}
                    </option>
                  ))}
                </select>
              </label>
              {ages.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(ages.filter((_, i) => i !== index))}
                  aria-label={`Remove child ${index + 1}`}
                  className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition hover:border-gold hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          {ages.length < MAX_CHILD_SEATS && (
            <button
              type="button"
              onClick={() => onChange([...ages, ''])}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-border px-3.5 py-2 text-sm font-semibold text-foreground transition hover:border-gold"
            >
              <Plus className="size-4 text-gold" aria-hidden="true" />
              Add another child seat
            </button>
          )}
          <p className="text-sm text-muted-foreground">
            Children count as passengers, so please include them in the number above.
          </p>
        </div>
      )}
    </fieldset>
  )
}
