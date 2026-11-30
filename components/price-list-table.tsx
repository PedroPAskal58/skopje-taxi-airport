import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export type PriceListRow = {
  href: string
  bookHref: string
  name: string
  from?: string
  to?: string
  distance?: string
  duration: string
  price: number
}

export function PriceListTable({
  id,
  title,
  description,
  caption,
  nameLabel,
  rows,
}: {
  id: string
  title: string
  description: string
  caption: string
  nameLabel: string
  rows: PriceListRow[]
}) {
  const showDistance = rows.some((row) => row.distance)

  return (
    <div
      id={id}
      className="mt-10 scroll-mt-28 overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-primary/5"
    >
      <div className="flex flex-col gap-2 bg-primary px-5 py-6 text-primary-foreground sm:px-7">
        <h2 className="text-balance font-serif text-2xl font-semibold md:text-3xl">
          <span className="mb-1 block font-sans text-xs font-semibold uppercase tracking-[0.15em] text-gold">
            Price list
          </span>
          {title}
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-primary-foreground/75">{description}</p>
      </div>

      <table className="w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="py-3 pl-5 pr-3 font-semibold sm:pl-7">
              {nameLabel}
            </th>
            {showDistance && (
              <th scope="col" className="hidden px-3 py-3 font-semibold sm:table-cell">
                Distance
              </th>
            )}
            <th scope="col" className="hidden px-3 py-3 font-semibold sm:table-cell">
              Time
            </th>
            <th scope="col" className="px-3 py-3 text-right font-semibold">
              Price
            </th>
            <th scope="col" className="py-3 pl-1 pr-5 sm:pr-7">
              <span className="sr-only">Book</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.href} className="transition-colors hover:bg-secondary/50">
              <th scope="row" className="py-4 pl-5 pr-3 font-normal sm:pl-7">
                <Link
                  href={row.href}
                  className="font-semibold text-foreground underline-offset-4 transition-colors hover:text-gold hover:underline"
                >
                  {row.from && row.to ? (
                    <>
                      {row.from}
                      <ArrowRight className="mx-1.5 inline size-3.5 text-gold" aria-hidden="true" />
                      <span className="sr-only">to </span>
                      {row.to}
                    </>
                  ) : (
                    row.name
                  )}
                </Link>
                <span className="mt-1 block text-sm text-muted-foreground sm:hidden">
                  {[row.distance, row.duration].filter(Boolean).join(' · ')}
                </span>
              </th>
              {showDistance && (
                <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-muted-foreground sm:table-cell">
                  {row.distance}
                </td>
              )}
              <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-muted-foreground sm:table-cell">
                {row.duration}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-right font-serif text-xl font-semibold text-foreground">
                €{row.price}
              </td>
              <td className="py-4 pl-1 pr-5 text-right sm:pr-7">
                <Link
                  href={row.bookHref}
                  aria-label={`Book ${row.name}`}
                  className="inline-flex size-10 items-center justify-center gap-1.5 rounded-full border border-gold/40 text-sm font-semibold text-gold transition-colors hover:bg-gold hover:text-gold-foreground sm:h-9 sm:w-auto sm:px-4"
                >
                  <span className="hidden sm:inline">Book</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
