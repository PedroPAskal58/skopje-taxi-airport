import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'
import { BlogArticle } from '@/components/blog/blog-article'
import {
  feedAlternate,
  getPost,
  getPosts,
  journal,
  journalRef,
  postImage,
  postImageUrl,
  postPath,
  postPlace,
  postSocialImageUrl,
  postUpdated,
  postWordCount,
  readingMinutes,
  type BlogPost,
} from '@/lib/blog'
import { breadcrumbList, fitTitle, pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { businessRef } from '@/lib/structured-data'

const MORE_POSTS = 3

export const dynamicParams = false

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return {}

  const metadata = pageMetadata({
    title: post.data.metaTitle ?? fitTitle(`${post.title} | ${site.name}`, post.title),
    description: post.data.description,
    path: postPath(post),
    keywords: post.data.tags,
    image: postImage(post),
  })

  return {
    ...metadata,
    authors: [{ name: site.name, url: site.url }],
    alternates: { ...metadata.alternates, types: feedAlternate },
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      publishedTime: post.data.date,
      modifiedTime: postUpdated(post),
      authors: [site.name],
      section: post.data.category,
      tags: post.data.tags,
    },
  }
}

function postJsonLd(post: BlogPost) {
  const path = postPath(post)
  const url = `${site.url}${path}`
  const place = postPlace(post)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList({ name: 'Blog', path: journal.path }, { name: post.title, path }),
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.data.description,
        // The JPG twin gives search results a 1200×630 crop alongside the original photo.
        image: [...new Set([postImageUrl(post), postSocialImageUrl(post)])],
        datePublished: post.data.date,
        dateModified: postUpdated(post),
        url,
        mainEntityOfPage: url,
        isPartOf: journalRef,
        inLanguage: 'en',
        articleSection: post.data.category,
        keywords: post.data.tags.join(', ') || undefined,
        about: place ? { '@type': 'Thing', name: place } : undefined,
        wordCount: postWordCount(post),
        timeRequired: `PT${readingMinutes(post)}M`,
        author: businessRef,
        publisher: businessRef,
      },
    ],
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [post, posts] = await Promise.all([getPost(slug), getPosts()])
  if (!post) notFound()

  const otherPosts = posts.filter((other) => other.slug !== post.slug)
  const { relatedStories } = post.data
  const morePosts = relatedStories.length
    ? relatedStories.flatMap(({ post: storySlug, image, imageAlt }) => {
        const story = otherPosts.find((entry) => entry.slug === storySlug)
        return story ? [{ ...story, data: { ...story.data, image, imageAlt } }] : []
      })
    : otherPosts.slice(0, MORE_POSTS)

  return (
    <>
      <JsonLd data={postJsonLd(post)} />
      <SiteHeader />
      <main>
        <BlogArticle post={post} morePosts={morePosts} />
      </main>
      <SiteFooter internalOnly={post.data.internalFooter} />
    </>
  )
}
