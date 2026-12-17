import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'
import { JournalMasthead } from '@/components/blog/journal-masthead'
import { LeadStory, StoryList } from '@/components/blog/stories'
import { TripsRail } from '@/components/blog/trips-rail'
import {
  feedAlternate,
  getPosts,
  journal,
  journalRef,
  postImageUrl,
  postPath,
  postUpdated,
  toursInPosts,
} from '@/lib/blog'
import { breadcrumbList, pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { businessRef } from '@/lib/structured-data'
import { cn } from '@/lib/utils'

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPosts()

  const metadata = pageMetadata({
    title: 'Blog: Canyons, Ancient Sites & Places Around Skopje',
    description: journal.description,
    path: journal.path,
    // A post's first tag is the place it is about, so the keywords keep up as posts are added.
    keywords: [
      ...posts.flatMap((post) => post.data.tags.slice(0, 1)),
      'places near Skopje',
      'North Macedonia travel blog',
      'Skopje blog',
    ],
  })

  return { ...metadata, alternates: { ...metadata.alternates, types: feedAlternate } }
}

export default async function BlogPage() {
  const posts = await getPosts()
  const [latest, ...older] = posts
  const trips = toursInPosts(posts)

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList({ name: 'Blog', path: journal.path }),
      {
        ...journalRef,
        alternateName: `${site.name} blog`,
        description: journal.description,
        inLanguage: 'en',
        publisher: businessRef,
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.data.description,
          url: `${site.url}${postPath(post)}`,
          image: postImageUrl(post),
          datePublished: post.data.date,
          dateModified: postUpdated(post),
          author: businessRef,
        })),
      },
    ],
  }

  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      {/* A front page is scanned top to bottom, so its stories stay put instead of fading in. */}
      <main data-reveal="none">
        <JournalMasthead latestDate={latest?.data.date} />

        <div className="mx-auto max-w-6xl px-6 pb-16 pt-8 md:pb-24 md:pt-10">
          {latest ? (
            <LeadStory post={latest} />
          ) : (
            <p className="py-12 text-center font-serif text-lg text-muted-foreground">
              The first story is on its way.
            </p>
          )}

          <div className="mt-10 grid gap-x-10 gap-y-12 border-t border-foreground pt-6 md:mt-14 lg:grid-cols-12">
            {older.length > 0 && (
              <section aria-labelledby="more-stories-title" className="lg:col-span-8">
                <h2
                  id="more-stories-title"
                  className="text-xs font-semibold uppercase tracking-widest text-foreground"
                >
                  More stories
                </h2>
                <StoryList posts={older} />
              </section>
            )}
            <div
              className={cn(
                older.length > 0 ? 'lg:col-span-4 lg:border-l lg:border-border lg:pl-10' : 'max-w-xl lg:col-span-12',
              )}
            >
              <TripsRail tours={trips} />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
