import Link from 'next/link'
import type { Tour } from '@/lib/site'

export function TripsRail({ tours }: { tours: Tour[] }) {
  if (tours.length === 0) return null

  return (
    <aside aria-label="Day trips">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-foreground">
        Go and see it
      </h2>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
        Private day trips from Skopje to the places in these stories. The price is for the whole car.
      </p>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {tours.map((tour) => (
          <li key={tour.slug}>
            <Link href={`/tours/${tour.slug}`} className="group flex items-start justify-between gap-5 py-4">
              <span className="min-w-0">
                <span className="block text-pretty font-serif text-lg font-semibold leading-snug text-foreground decoration-1 underline-offset-4 group-hover:underline">
                  {tour.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {tour.duration} · {tour.pax}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-serif text-xl font-semibold tabular-nums leading-snug text-foreground">
                  €{tour.price}
                </span>
                <span className="block text-xs text-muted-foreground">per car</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
