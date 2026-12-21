import Image from 'next/image'
import { formatDate } from 'v0-cms/react'
import { JournalRunningHead } from '@/components/blog/journal-masthead'
import { PanoramicCover } from '@/components/blog/panoramic-cover'
import { PostBody, figureCaption } from '@/components/blog/post-body'
import { PostTours } from '@/components/blog/post-tours'
import { StoryList, kicker } from '@/components/blog/stories'
import { SmoothAnchor } from '@/components/smooth-anchor'
import {
  journal,
  postImage,
  postSections,
  postTours,
  postUpdated,
  readingMinutes,
  type BlogPost,
} from '@/lib/blog'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'

const railSection = 'border-t-2 border-foreground pt-3'
const railHeading = 'text-xs font-semibold uppercase tracking-widest text-foreground'

function Separator() {
  return <span aria-hidden="true">·</span>
}

function ClassicCover({ post }: { post: BlogPost }) {
  const image = postImage(post)
  const { date, imageCaption } = post.data
  const updated = postUpdated(post)

  return (
    <>
      <JournalRunningHead title={post.title} />

      <header className="mx-auto max-w-6xl px-6 pt-10 md:pt-14">
        <p className={kicker}>{post.data.category}</p>
        <h1 className="mt-4 max-w-5xl text-balance font-serif text-4xl font-semibold leading-[1.08] text-foreground md:text-6xl lg:text-7xl">
          {post.title}
        </h1>
        <p className="mt-6 max-w-3xl text-pretty font-serif text-xl leading-relaxed text-muted-foreground md:text-2xl">
          {post.data.description}
        </p>
        {/* The byline and the dates are two groups, so a narrow screen breaks between them and never leaves a stray dot. */}
        <p className="mt-8 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-y border-border py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <span>
            By <span className="text-foreground">{site.name}</span>
          </span>
          <span className="hidden sm:inline">
            <Separator />
          </span>
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {date && (
              <>
                <time dateTime={date}>{formatDate(date)}</time>
                <Separator />
              </>
            )}
            {updated && updated !== date && (
              <>
                <span>
                  Updated <time dateTime={updated}>{formatDate(updated)}</time>
                </span>
                <Separator />
              </>
            )}
            <span>{readingMinutes(post)} min read</span>
          </span>
        </p>
      </header>

      <figure className="mx-auto mt-8 max-w-6xl px-6 md:mt-10">
        <div className="relative aspect-[4/3] overflow-hidden bg-secondary sm:aspect-video lg:aspect-[21/9]">
          <Image
            src={image.url}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 1152px) 1104px, 100vw"
            className="object-cover"
          />
        </div>
        {imageCaption && <figcaption className={figureCaption}>{imageCaption}</figcaption>}
      </figure>
    </>
  )
}

export function BlogArticle({ post, morePosts }: { post: BlogPost; morePosts: BlogPost[] }) {
  const { intro, sections } = postSections(post.body)
  const { facts, panoramic, imageCaption } = post.data
  const showContents = sections.length > 1
  // The opening paragraphs and the sections are separate rows so that on narrow screens the facts and
  // contents fall between them; on wide screens the sidebar spans both rows and stays beside the text.
  const splitBody = Boolean(intro) && sections.length > 0

  return (
    // Long-form text is read while scrolling, so nothing in the article fades in.
    <article data-reveal="none" className="pb-16 md:pb-24">
      {panoramic ? <PanoramicCover post={post} /> : <ClassicCover post={post} />}
      {panoramic && imageCaption && (
        <div className="mx-auto max-w-6xl px-6">
          <p className={figureCaption}>{imageCaption}</p>
        </div>
      )}

      <div
        className={cn(
          'mx-auto mt-10 grid max-w-6xl gap-x-16 gap-y-12 px-6 md:mt-14 lg:grid-cols-[minmax(0,1fr)_18rem]',
          splitBody && 'lg:grid-rows-[auto_1fr]',
        )}
      >
        {intro && (
          <div className="min-w-0 max-w-2xl lg:col-start-1">
            <PostBody markdown={intro} opening />
          </div>
        )}

        {(facts.length > 0 || showContents) && (
          <aside
            className={cn(
              'flex flex-col gap-8 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:self-start',
              splitBody && 'lg:row-span-2',
            )}
          >
            {facts.length > 0 && (
              <section aria-labelledby="post-facts-title" className={railSection}>
                <h2 id="post-facts-title" className={railHeading}>
                  At a glance
                </h2>
                <dl className="mt-3 divide-y divide-border border-b border-border text-sm">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="shrink-0 text-muted-foreground">{fact.label}</dt>
                      <dd className="text-pretty text-right font-medium text-foreground">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {showContents && (
              <nav aria-labelledby="post-contents-title" className={railSection}>
                <h2 id="post-contents-title" className={railHeading}>
                  In this article
                </h2>
                <ol className="mt-3 flex flex-col gap-2.5 text-sm">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <SmoothAnchor
                        targetId={section.id}
                        className="text-pretty text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
                      >
                        {section.heading}
                      </SmoothAnchor>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </aside>
        )}

        {sections.length > 0 && (
          <div className="min-w-0 max-w-2xl lg:col-start-1">
            {sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id} className="mt-12 first:mt-0">
                <h2
                  id={section.id}
                  className="scroll-mt-28 text-balance font-serif text-2xl font-semibold leading-tight text-foreground md:text-3xl"
                >
                  {section.heading}
                </h2>
                <div className="mt-5">
                  <PostBody markdown={section.body} />
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <PostTours tours={postTours(post)} />

      {morePosts.length > 0 && (
        <section aria-labelledby="more-posts-title" className="mx-auto mt-16 max-w-6xl px-6 md:mt-24">
          <div className="border-t-4 border-foreground pt-6">
            <h2 id="more-posts-title" className={railHeading}>
              More from {journal.name}
            </h2>
            <StoryList posts={morePosts} />
          </div>
        </section>
      )}
    </article>
  )
}
