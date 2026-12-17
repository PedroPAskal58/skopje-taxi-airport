import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { kicker } from '@/components/blog/stories'
import type { Tour } from '@/lib/site'

const tourLink = "decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline"

function Price({ tour }: { tour: Tour }) {
  return (
    <p className="shrink-0 text-sm text-muted-foreground">
      <span className="font-serif text-2xl font-semibold tabular-nums text-foreground">€{tour.price}</span> per car
    </p>
  )
}

/** The "If you go" box that closes a travel feature: the trips that stop at the place in the story. */
export function PostTours({ tours }: { tours: Tour[] }) {
  const [featured, ...others] = tours
  if (!featured) return null

  return (
    <section aria-labelledby="post-tours-title" className="mx-auto mt-16 max-w-6xl px-6 md:mt-24">
      <div className="grid gap-x-10 gap-y-8 border-t-4 border-foreground pt-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className={kicker}>If you go</p>
          <h2
            id="post-tours-title"
            className="mt-2 text-balance font-serif text-3xl font-semibold leading-tight text-foreground md:text-4xl"
          >
            See it for yourself
          </h2>
          <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
            {others.length > 0
              ? 'These private day trips from Skopje stop here.'
              : 'This private day trip from Skopje stops here.'}{' '}
            The price is for the whole car, and your driver waits while you look around.
          </p>
        </div>

        <ul className="divide-y divide-border border-y border-border lg:col-span-8 lg:border-t-0">
          <li>
            <article className="group relative grid gap-5 py-6 sm:grid-cols-[2fr_3fr] sm:gap-8 lg:pt-0">
              <div className="relative aspect-video overflow-hidden bg-secondary sm:aspect-[3/2]">
                <Image
                  src={featured.image}
                  alt={featured.alt}
                  fill
                  sizes="(min-width: 1152px) 290px, (min-width: 640px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col">
                <p className={kicker}>{featured.tag}</p>
                <h3 className="mt-2 text-balance font-serif text-2xl font-semibold leading-tight text-foreground">
                  <Link href={`/tours/${featured.slug}`} className={tourLink}>
                    {featured.title}
                  </Link>
                </h3>
                <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">{featured.description}</p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pt-5">
                  <p className="text-sm text-muted-foreground">
                    {featured.duration} · {featured.pax}
                  </p>
                  <Price tour={featured} />
                </div>
              </div>
            </article>
          </li>
          {others.map((tour) => (
            <li key={tour.slug}>
              <Link
                href={`/tours/${tour.slug}`}
                className="group flex items-center justify-between gap-6 py-5"
              >
                <span className="min-w-0">
                  <span className="block text-pretty font-serif text-xl font-semibold leading-snug text-foreground decoration-1 underline-offset-4 group-hover:underline">
                    {tour.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {tour.duration} · €{tour.price} per car
                  </span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-foreground transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
