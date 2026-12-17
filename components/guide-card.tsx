import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Guide } from '@/lib/guides'
import { getTransfer, type Transfer } from '@/lib/site'
import { cn } from '@/lib/utils'

export type ArticleCardProps = {
  href: string
  image: string
  alt: string
  category: string
  title: string
  meta: string
  sizes?: string
}

export function ArticleCard({
  href,
  image,
  alt,
  category,
  title,
  meta,
  sizes = '(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw',
}: ArticleCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10]">
        <Image
          src={image}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-gold">{category}</p>
        <p className="mt-1 text-pretty font-semibold leading-snug text-foreground group-hover:text-gold">{title}</p>
        <p className="mt-2 text-sm text-muted-foreground">{meta}</p>
      </div>
    </Link>
  )
}

// The wrapper is a size container, so the card lays out as a row where it has the width (the guides index)
// and stacks where it sits in a narrow grid column (homepage teaser, related guides).
function PlainCard({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <div className="@container h-full">
      <Link
        href={href}
        className={cn(
          'group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-gold/50 @xl:rounded-xl @xl:px-5',
          className,
        )}
      >
        {children}
      </Link>
    </div>
  )
}

function RouteCard({ guide, transfer }: { guide: Guide; transfer: Transfer }) {
  // Route titles read "Skopje to Ohrid: bus or car, …". The part before the colon is already the headline here.
  const angle = guide.title.split(': ')[1]

  return (
    <PlainCard href={`/guides/${guide.slug}`} className="@xl:flex-row @xl:items-center @xl:gap-8">
      <div className="min-w-0 @xl:flex-1">
        <p className="flex flex-wrap items-center gap-x-2 font-semibold leading-snug text-foreground transition-colors group-hover:text-gold">
          {transfer.from}
          <ArrowRight className="size-4 shrink-0 text-gold" aria-hidden="true" />
          <span className="sr-only"> to </span>
          {transfer.to}
        </p>
        {angle && (
          <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground first-letter:uppercase">
            {angle}
          </p>
        )}
      </div>
      <div className="mt-auto flex flex-col gap-1 @2xs:flex-row @2xs:items-baseline @2xs:justify-between @2xs:gap-6 @xl:mt-0 @xl:items-center @xl:gap-8">
        <p className="whitespace-nowrap text-sm text-muted-foreground @xl:w-36">
          {transfer.distance} · {transfer.duration}
        </p>
        <p className="flex items-baseline gap-1.5 @xl:w-20 @xl:flex-col @xl:items-end @xl:gap-0">
          <span className="font-serif text-xl font-semibold tabular-nums leading-tight text-foreground">
            €{transfer.price}
          </span>
          <span className="text-xs text-muted-foreground">per car</span>
        </p>
      </div>
    </PlainCard>
  )
}

function FactsCard({ guide }: { guide: Guide }) {
  return (
    <PlainCard href={`/guides/${guide.slug}`}>
      <div>
        <p className="text-pretty font-semibold leading-snug text-foreground transition-colors group-hover:text-gold">
          {guide.title}
        </p>
        <p className="mt-1.5 line-clamp-4 max-w-2xl text-sm leading-relaxed text-muted-foreground @xl:line-clamp-none">
          {guide.lede}
        </p>
      </div>
      <dl className="mt-auto flex flex-wrap gap-x-6 gap-y-1 text-sm">
        {guide.facts.map((fact) => (
          <div key={fact.label} className="flex gap-1.5">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd className="text-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </PlainCard>
  )
}

export function GuideCard({ guide }: { guide: Guide }) {
  if (guide.kind === 'roundup') {
    return (
      <ArticleCard
        href={`/guides/${guide.slug}`}
        image={guide.image}
        alt={guide.alt}
        category={guide.category}
        title={guide.title}
        meta={guide.facts.map((fact) => fact.value).join(' · ')}
      />
    )
  }

  const transfer = guide.kind === 'route' && guide.transferSlug ? getTransfer(guide.transferSlug) : undefined
  if (transfer) return <RouteCard guide={guide} transfer={transfer} />

  return <FactsCard guide={guide} />
}
