import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { getTransfer, site } from '@/lib/site'
import { relatedGuides, type Guide, type GuideOption, type GuideSection, type GuideStep } from '@/lib/guides'
import { cn } from '@/lib/utils'
import { LandingFaq } from '@/components/landing/landing-faq'
import { GuideCard } from '@/components/guide-card'

export function GuideArticle({ guide }: { guide: Guide }) {
  const related = relatedGuides(guide)

  return (
    <article>
      {guide.kind === 'practical' ? <PracticalGuide guide={guide} /> : <PhotoGuide guide={guide} />}

      <LandingFaq id="guide-faq" title="Frequently asked questions" faqs={guide.faqs} />

      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-4xl px-6 py-14">
          <h2 className="font-serif text-2xl font-semibold text-foreground">More travel guides</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((other) => (
              <GuideCard key={other.slug} guide={other} />
            ))}
          </div>
        </div>
      </section>
    </article>
  )
}

function PracticalGuide({ guide }: { guide: Guide }) {
  const [fare, ...facts] = guide.facts

  return (
    <div className="mx-auto max-w-4xl px-6 pb-16 pt-8 md:pt-12">
      <div className="max-w-2xl">
        <header>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> All travel guides
          </Link>
          <h1 className="mt-6 text-balance font-serif text-3xl font-semibold leading-tight text-foreground md:text-4xl">
            {guide.title}
          </h1>
        </header>

        {fare && (
          <dl className="mt-8">
            <dt className="text-muted-foreground">{fare.label}</dt>
            <dd className="mt-1 text-balance text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
              {fare.value}
            </dd>
          </dl>
        )}

        {facts.length > 0 && (
          <table className="mt-8 w-full border-y border-border text-left">
            <caption className="sr-only">{guide.title}: key facts</caption>
            <tbody className="divide-y divide-border">
              {facts.map((fact) => (
                <tr key={fact.label}>
                  <th scope="row" className="w-36 py-3 pr-4 font-normal text-muted-foreground sm:w-44">
                    {fact.label}
                  </th>
                  <td className="py-3 font-medium text-foreground">{fact.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <p className="mt-8 text-pretty leading-relaxed text-muted-foreground md:text-lg">{guide.lede}</p>

        <GuideSummary guide={guide} />
        <GuidePicks guide={guide} />
        <GuideSections sections={guide.sections} />

        <aside className="mt-12">
          <PriceCard cta={guide.cta} wide />
        </aside>
      </div>
    </div>
  )
}

function PhotoGuide({ guide }: { guide: Guide }) {
  return (
    <>
      <header className="relative isolate overflow-hidden">
        <Image src={guide.image} alt={guide.alt} fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/75 to-background/20" />
        <div className="mx-auto flex min-h-[420px] max-w-4xl flex-col justify-end px-6 pb-10 pt-28 md:min-h-[480px]">
          <Link
            href="/guides"
            className="mb-6 inline-flex items-center gap-1.5 self-start rounded-full bg-background/80 px-3 py-1.5 text-sm font-medium text-foreground backdrop-blur transition hover:bg-background"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> All travel guides
          </Link>
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">{guide.category}</p>
          <h1 className="mt-2 text-balance font-serif text-4xl font-semibold leading-tight text-foreground md:text-5xl">
            {guide.title}
          </h1>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">{guide.lede}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-4xl gap-10 px-6 pb-16 md:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          {guide.kind === 'roundup' && <GuidePicks guide={guide} />}

          {guide.kind === 'route' ? (
            <RouteSummary guide={guide} />
          ) : (
            <>
              <dl className="mt-10 grid grid-cols-3 gap-3 rounded-2xl border border-border bg-card p-4 first:mt-0">
                {guide.facts.map((fact) => (
                  <div key={fact.label} className="flex flex-col items-center gap-1 text-center">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-semibold text-foreground">{fact.value}</dd>
                  </div>
                ))}
              </dl>

              <GuideSummary guide={guide} />
            </>
          )}

          {guide.kind !== 'roundup' && <GuidePicks guide={guide} />}

          <GuideSections sections={guide.sections} />
        </div>

        <aside className="md:sticky md:top-24 md:self-start">
          <PriceCard cta={guide.cta} />
        </aside>
      </div>
    </>
  )
}

function GuideSummary({ guide }: { guide: Guide }) {
  return (
    <section className="mt-8 rounded-2xl border border-gold/25 bg-gold/5 p-6">
      <h2 className="font-serif text-xl font-semibold text-foreground">{guide.summaryTitle}</h2>
      <ul className="mt-4 space-y-3">
        {guide.summary.map((point) => (
          <li key={point} className="flex items-start gap-3 text-foreground">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
              <Check className="size-3.5" aria-hidden="true" />
            </span>
            <span className="leading-relaxed">{point}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function GuideSections({ sections }: { sections: GuideSection[] }) {
  return sections.map((section) => (
    <section key={section.heading} className="mt-10">
      <h2 className="text-balance font-serif text-2xl font-semibold text-foreground">{section.heading}</h2>
      {section.paragraphs && section.paragraphs.length > 0 && (
        <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-pretty">
              {paragraph}
            </p>
          ))}
        </div>
      )}
      {section.options && section.options.length > 0 && (
        <OptionsTable caption={section.heading} options={section.options} />
      )}
      {section.steps && section.steps.length > 0 && <StepsTimeline steps={section.steps} />}
      {section.list && section.list.length > 0 && (
        <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted-foreground marker:text-gold">
          {section.list.map((item) => (
            <li key={item} className="pl-1 text-pretty">
              {item}
            </li>
          ))}
        </ul>
      )}
      {section.note && <SectionNote note={section.note} />}
      {section.after && section.after.length > 0 && (
        <div className="mt-5 space-y-4 leading-relaxed text-muted-foreground">
          {section.after.map((paragraph) => (
            <p key={paragraph} className="text-pretty">
              {paragraph}
            </p>
          ))}
        </div>
      )}
      {section.footnote && (
        <p className="mt-4 text-pretty text-xs leading-relaxed text-muted-foreground">{section.footnote}</p>
      )}
      {section.link && (
        <Link
          href={section.link.href}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline underline-offset-4 transition hover:text-gold"
        >
          {section.link.label} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </section>
  ))
}

function PriceCard({ cta, wide = false }: { cta: Guide['cta']; wide?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-card p-6 shadow-sm',
        wide && 'sm:flex sm:items-center sm:justify-between sm:gap-8',
      )}
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fixed price</p>
        <p className="mt-1 text-4xl font-semibold text-foreground">€{cta.price}</p>
        <p className="text-sm text-muted-foreground">{cta.priceNote}</p>
      </div>
      <div className={cn('mt-5', wide && 'sm:mt-0 sm:w-64 sm:shrink-0')}>
        <Link
          href={cta.href}
          className="flex items-center justify-center gap-1.5 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-gold-foreground shadow-sm transition hover:brightness-75"
        >
          {cta.label} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href={cta.secondary.href}
          className="mt-3 flex items-center justify-center rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
        >
          {cta.secondary.label}
        </Link>
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block text-center text-sm font-medium text-muted-foreground underline underline-offset-4 transition hover:text-foreground"
        >
          Ask on WhatsApp
        </a>
      </div>
    </div>
  )
}

function GuidePicks({ guide }: { guide: Guide }) {
  if (!guide.picks) return null
  const showPhotos = guide.kind === 'roundup'

  return (
    <section className="mt-10 first:mt-0">
      <h2 className="text-balance font-serif text-2xl font-semibold text-foreground">{guide.picksTitle}</h2>
      <ol className="mt-5 space-y-4">
        {guide.picks.map((pick, index) => {
          const photo = showPhotos ? pick.image : undefined

          return (
            <li key={pick.title} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className={photo ? 'sm:flex' : 'flex items-start gap-4 p-5'}>
                {photo ? (
                  <div className="relative aspect-[16/10] sm:aspect-auto sm:w-44 sm:shrink-0">
                    <Image
                      src={photo}
                      alt={pick.alt ?? ''}
                      fill
                      sizes="(min-width: 640px) 176px, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/10 text-sm font-semibold text-gold ring-1 ring-gold/30"
                  >
                    {index + 1}
                  </span>
                )}
                <div className={photo ? 'min-w-0 p-5' : 'min-w-0'}>
                  <h3 className="font-semibold leading-snug text-foreground">{pick.title}</h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gold">{pick.meta}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pick.text}</p>
                  <Link
                    href={pick.href}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline underline-offset-4 transition hover:text-gold"
                  >
                    View this trip <ArrowRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">: {pick.title}</span>
                  </Link>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function RouteSummary({ guide }: { guide: Guide }) {
  const transfer = guide.transferSlug ? getTransfer(guide.transferSlug) : undefined

  return (
    <>
      {transfer && (
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-4">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            {transfer.from}
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">to</span>
            {transfer.to}
          </span>
          <span className="text-muted-foreground">
            {transfer.distance} · {transfer.duration}
            {guide.crossesBorder && ' · border crossing'}
          </span>
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-balance font-serif text-2xl font-semibold text-foreground">{guide.summaryTitle}</h2>
        <div className="mt-4 flex flex-col gap-2 leading-relaxed text-foreground">
          {guide.summary.map((line) => (
            <p key={line} className="text-pretty">
              {line}
            </p>
          ))}
        </div>
      </section>
    </>
  )
}

function OptionsTable({ caption, options }: { caption: string; options: GuideOption[] }) {
  const showTime = options.some((option) => option.time)

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-secondary text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="py-3 pl-4 pr-3 font-semibold">
              Option
            </th>
            <th scope="col" className="px-3 py-3 font-semibold">
              Cost
            </th>
            {showTime && (
              <th scope="col" className="py-3 pl-3 pr-4 font-semibold">
                Time
              </th>
            )}
          </tr>
        </thead>
        {options.map((option) => (
          <tbody key={option.name} className="border-t border-border">
            <tr className="align-top text-foreground">
              <th scope="rowgroup" className="pb-1.5 pl-4 pr-3 pt-4 font-semibold">
                {option.name}
              </th>
              <td className="px-3 pb-1.5 pt-4">{option.cost}</td>
              {showTime && <td className="pb-1.5 pl-3 pr-4 pt-4">{option.time}</td>}
            </tr>
            <tr>
              <td colSpan={showTime ? 3 : 2} className="px-4 pb-4 leading-relaxed text-muted-foreground">
                {option.note}
              </td>
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  )
}

function StepsTimeline({ steps }: { steps: GuideStep[] }) {
  return (
    <ol className="mt-5">
      {steps.map((step) => (
        <li key={step.title} className="group/step flex gap-4">
          <span aria-hidden="true" className="flex flex-col items-center">
            <span className="h-1.25 w-px bg-border group-first/step:invisible" />
            <span className="size-3 shrink-0 rounded-full border-2 border-gold bg-background" />
            <span className="w-px flex-1 bg-border group-last/step:hidden" />
          </span>
          <div className="min-w-0 pb-6 group-last/step:pb-0">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h3 className="font-semibold leading-snug text-foreground">{step.title}</h3>
              {step.meta && <p className="text-sm font-medium text-gold">{step.meta}</p>}
            </div>
            <p className="mt-1 text-pretty leading-relaxed text-muted-foreground">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function SectionNote({ note }: { note: NonNullable<GuideSection['note']> }) {
  return (
    <div role="note" className="mt-5 rounded-xl bg-secondary px-5 py-4">
      <h3 className="font-semibold text-foreground">{note.title}</h3>
      <p className="mt-1 text-pretty leading-relaxed text-muted-foreground">{note.text}</p>
    </div>
  )
}
