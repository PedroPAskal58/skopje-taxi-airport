import Link from 'next/link'
import { formatDate } from 'v0-cms/react'
import { journal } from '@/lib/blog'

function DoubleRule() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-1">
      <div className="h-1 bg-foreground" />
      <div className="h-px bg-foreground" />
    </div>
  )
}

export function JournalMasthead({ latestDate }: { latestDate?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-6 pt-8 md:pt-10">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-border py-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        <p>Skopje, North Macedonia</p>
        {latestDate && (
          <p>
            Latest story <span aria-hidden="true">·</span>{' '}
            <time dateTime={latestDate}>{formatDate(latestDate)}</time>
          </p>
        )}
      </div>

      <div className="py-8 text-center md:py-12">
        {/* Sized to the screen so the nameplate always sits on one line, as it would in print. */}
        <h1 className="whitespace-nowrap font-serif text-[clamp(2.5rem,11vw,8rem)] font-semibold leading-none tracking-tight text-foreground">
          {journal.name}
        </h1>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-gold md:mt-6">{journal.strapline}</p>
        <p className="mx-auto mt-4 max-w-2xl text-pretty font-serif text-lg leading-relaxed text-muted-foreground">
          Canyons, lakes, monasteries and old towns around Skopje: what they are, how they came to be and why
          people keep going back.
        </p>
      </div>

      <DoubleRule />
    </header>
  )
}

/** The top of an article: the nameplate leads back to the front page, and the trail shows where the reader is. */
export function JournalRunningHead({ title }: { title: string }) {
  const crumb = 'underline-offset-4 transition hover:text-foreground hover:underline'

  return (
    <div className="mx-auto max-w-6xl px-6 pt-6 md:pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pb-3">
        <Link href={journal.path} className="font-serif text-2xl font-semibold leading-none text-foreground">
          {journal.name}
        </Link>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-x-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <li>
              <Link href="/" className={crumb}>
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={journal.path} className={crumb}>
                Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="max-w-40 truncate text-foreground sm:max-w-xs">
              {title}
            </li>
          </ol>
        </nav>
      </div>
      <DoubleRule />
    </div>
  )
}
