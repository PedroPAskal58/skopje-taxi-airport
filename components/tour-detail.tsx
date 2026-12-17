import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Newspaper, Tag, Users } from 'lucide-react'
import { site, tourList, type Tour } from '@/lib/site'
import { getGuidesForTour } from '@/lib/guides'
import { MobileBookingBar } from '@/components/mobile-booking-bar'
import { RouteSection } from '@/components/route-section'
import { Itinerary } from '@/components/itinerary'
import { tourStops } from '@/lib/route-places'

export type TourStory = { title: string; href: string }

export function TourDetail({ tour, stories = [] }: { tour: Tour; stories?: TourStory[] }) {
  const otherTours = tourList.filter((t) => t.slug !== tour.slug).slice(0, 3)
  const guides = getGuidesForTour(tour)

  return (
    <article>
      <header className="relative isolate overflow-hidden">
        <Image src={tour.image} alt={tour.alt} fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/70 to-background/20" />
        <div className="mx-auto flex min-h-[420px] max-w-4xl flex-col justify-end px-6 pb-10 pt-28 md:min-h-[480px]">
          <Link
            href="/tours"
            className="mb-6 inline-flex items-center gap-1.5 self-start rounded-full bg-background/80 px-3 py-1.5 text-sm font-medium text-foreground backdrop-blur transition hover:bg-background"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> All tours
          </Link>
          <span className="self-start rounded-full bg-gold px-3 py-1 text-xs font-semibold text-gold-foreground">
            {tour.tag}
          </span>
          <h1 className="mt-3 text-balance font-serif text-3xl font-semibold leading-tight text-foreground md:text-5xl">
            {tour.title}
          </h1>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
            {tour.description}
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-4xl gap-10 px-6 pb-20 md:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <dl className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-card p-4">
            <Stat icon={<Clock className="size-4" aria-hidden="true" />} label="Duration" value={tour.duration} />
            <Stat icon={<Users className="size-4" aria-hidden="true" />} label="Group" value={tour.pax} />
            <Stat icon={<Tag className="size-4" aria-hidden="true" />} label="Type" value="Private" />
          </dl>

          <RouteSection title="Tour route" stopNames={tourStops[tour.slug] ?? []} />

          <section className="mt-10">
            <h2 className="font-serif text-2xl font-semibold text-foreground">About this tour</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{tour.about}</p>
          </section>

          <section className="mt-10">
            <h2 className="font-serif text-2xl font-semibold text-foreground">Highlights</h2>
            <ul className="mt-4 space-y-3">
              {tour.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-3 text-foreground">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="leading-relaxed">{highlight}</span>
                </li>
              ))}
            </ul>
          </section>

          <Itinerary steps={tour.itinerary} important={tour.important} />

          {guides.length > 0 && (
            <section className="mt-10 rounded-2xl border border-gold/25 bg-gold/5 p-6">
              <h2 className="flex items-center gap-2 font-semibold text-foreground">
                <BookOpen className="size-5 text-gold" aria-hidden="true" />{' '}
                {guides.length > 1 ? 'Travel guides' : 'Travel guide'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Still planning? Our {guides.length > 1 ? 'guides cover' : 'guide covers'} distances, drive times
                and practical tips for this trip.
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {guides.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline underline-offset-4 transition hover:text-gold"
                    >
                      Read the guide: {guide.title} <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {stories.length > 0 && (
            <section className="mt-10 rounded-2xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 font-semibold text-foreground">
                <Newspaper className="size-5 text-gold" aria-hidden="true" /> Background reading
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The history behind {stories.length > 1 ? 'the places' : 'the place'} on this tour, from our blog.
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {stories.map((story) => (
                  <li key={story.href}>
                    <Link
                      href={story.href}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline underline-offset-4 transition hover:text-gold"
                    >
                      Read the story: {story.title} <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="md:sticky md:top-24 md:self-start">
          <div id="detail-booking-card" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">From</p>
            <p className="mt-1 text-4xl font-semibold text-foreground">€{tour.price}</p>
            <p className="text-sm text-muted-foreground">per car, private tour</p>
            <Link
              href={`/reserve?tour=${tour.slug}`}
                className="mt-5 flex items-center justify-center gap-1.5 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-gold-foreground shadow-sm transition hover:brightness-75"
            >
              Book this tour <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={site.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
            >
              Ask on WhatsApp
            </a>
          </div>
        </aside>
      </div>

      <section className="border-t border-border bg-secondary/50">
        <div className="mx-auto max-w-4xl px-6 pb-32 pt-14 md:py-14">
          <h2 className="font-serif text-2xl font-semibold text-foreground">More tours</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {otherTours.map((t) => (
              <Link
                key={t.slug}
                href={`/tours/${t.slug}`}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={t.image}
                    alt={t.alt}
                    fill
                    sizes="(min-width: 640px) 280px, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 font-semibold text-foreground group-hover:text-gold">{t.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t.duration} · from €{t.price}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <MobileBookingBar
        href={`/reserve?tour=${tour.slug}`}
        label="Book this tour"
        priceLabel={`From €${tour.price}`}
      />
    </article>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="text-gold">{icon}</span>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold text-foreground">{value}</dd>
    </div>
  )
}
