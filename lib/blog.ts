import { formatDate } from 'v0-cms/react'
import { cms } from '@/lib/cms'
import { socialImage } from '@/lib/seo'
import { site, tours, type TourSlug } from '@/lib/site'

const FALLBACK_IMAGE = '/images/hero-macedonia.webp'
const WORDS_PER_MINUTE = 220

/** The blog's own name: printed as the nameplate, and used in the feed and structured data. */
export const journal = {
  name: 'Around Skopje',
  strapline: 'The places behind the day trips',
  description:
    'Stories about the places around Skopje and across North Macedonia: canyons, lakes, monasteries and ancient sites, and how they came to be.',
  path: '/blog',
  feedPath: '/blog/rss.xml',
}

/** Lets other structured data point at the blog without describing it again. */
export const journalRef = {
  '@type': 'Blog',
  '@id': `${site.url}${journal.path}#blog`,
  name: journal.name,
  url: `${site.url}${journal.path}`,
}

/** Advertises the feed in the page head, where feed readers and crawlers look for it. */
export const feedAlternate = {
  'application/rss+xml': [{ url: journal.feedPath, title: `${journal.name} | ${site.name}` }],
}

export async function getPosts() {
  const posts = await cms.getEntries('blog')
  return posts
    .filter((post) => post.data.status === 'published')
    .sort((a, b) =>
      (b.data.date ?? '').localeCompare(a.data.date ?? '') ||
      Number(b.data.panoramic) - Number(a.data.panoramic) ||
      (b.data.updated ?? '').localeCompare(a.data.updated ?? ''),
    )
}

export type BlogPost = Awaited<ReturnType<typeof getPosts>>[number]

export async function getPost(slug: string) {
  const post = await cms.getEntry('blog', slug)
  return post?.data.status === 'published' ? post : null
}

export async function getPostsForTour(slug: TourSlug) {
  const posts = await getPosts()
  return posts.filter((post) => post.data.tours.includes(slug))
}

export function postPath(post: Pick<BlogPost, 'slug'>) {
  return `/blog/${post.slug}`
}

export function postImage(post: BlogPost) {
  return { url: post.data.image || FALLBACK_IMAGE, alt: post.data.imageAlt || post.title }
}

/** Cover images uploaded in the dashboard are site-relative; a pasted link may already be absolute. */
function absoluteUrl(url: string) {
  return new URL(url, site.url).href
}

export function postImageUrl(post: BlogPost) {
  return absoluteUrl(postImage(post).url)
}

/** The 1200×630 JPG twin of the cover, which link previews and feed readers handle better than WebP. */
export function postSocialImageUrl(post: BlogPost) {
  return absoluteUrl(socialImage(postImage(post)).url)
}

/** Every photo in a post, cover first, for the image sitemap. */
export function postImageUrls(post: BlogPost) {
  const inBody = postBlocks(post.body).flatMap((block) => (block.type === 'image' ? [absoluteUrl(block.src)] : []))
  return [...new Set([postImageUrl(post), ...inBody])]
}

export function postUpdated(post: BlogPost) {
  return post.data.updated ?? post.data.date
}

/** A post's first tag is the place it is about. */
export function postPlace(post: BlogPost) {
  return post.data.tags.at(0)
}

export function postTours(post: BlogPost) {
  return post.data.tours.map((slug) => tours[slug])
}

/** The day trips that the given posts lead to, each listed once. */
export function toursInPosts(posts: BlogPost[]) {
  return [...new Set(posts.flatMap((post) => post.data.tours))].map((slug) => tours[slug])
}

export function postWordCount(post: BlogPost) {
  const text = post.body.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/[#>*_`]/g, ' ')
  return text.trim().split(/\s+/).length
}

export function readingMinutes(post: BlogPost) {
  return Math.max(1, Math.round(postWordCount(post) / WORDS_PER_MINUTE))
}

export function postMeta(post: BlogPost) {
  const read = `${readingMinutes(post)} min read`
  return post.data.date ? `${formatDate(post.data.date)} · ${read}` : read
}

export type PostSection = { id: string; heading: string; body: string }

function headingId(heading: string) {
  return heading
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Splits a post body at its `##` headings. The page renders those headings itself, so each one
 * gets an id the contents list can link to.
 */
export function postSections(body: string): { intro: string; sections: PostSection[] } {
  const intro: string[] = []
  const sections: { heading: string; lines: string[] }[] = []
  let inCodeBlock = false

  for (const line of body.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inCodeBlock = !inCodeBlock
    const heading = inCodeBlock ? null : /^##\s+(.+?)\s*#*\s*$/.exec(line)
    if (heading) sections.push({ heading: heading[1].replace(/[*_`]/g, ''), lines: [] })
    else (sections.at(-1)?.lines ?? intro).push(line)
  }

  const used = new Map<string, number>()
  return {
    intro: intro.join('\n').trim(),
    sections: sections.map(({ heading, lines }) => {
      const base = headingId(heading) || 'section'
      const count = used.get(base) ?? 0
      used.set(base, count + 1)
      return { id: count ? `${base}-${count + 1}` : base, heading, body: lines.join('\n').trim() }
    }),
  }
}

export type PostBlock =
  | { type: 'text'; markdown: string }
  | { type: 'image'; src: string; alt: string; caption?: string }

const IMAGE_LINE = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/

/**
 * Separates the photos that stand on a line of their own from the text around them. The page
 * renders those itself, so they get a reserved space, responsive sizes and lazy loading, which
 * the Markdown renderer's bare `<img>` does not. A quoted title, `![alt](url "caption")`,
 * becomes the caption.
 */
export function postBlocks(markdown: string): PostBlock[] {
  const blocks: PostBlock[] = []
  let text: string[] = []
  let inCodeBlock = false

  const closeText = () => {
    const pending = text.join('\n').trim()
    if (pending) blocks.push({ type: 'text', markdown: pending })
    text = []
  }

  for (const line of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inCodeBlock = !inCodeBlock
    const image = inCodeBlock ? null : IMAGE_LINE.exec(line.trim())
    if (!image) {
      text.push(line)
      continue
    }
    closeText()
    blocks.push({ type: 'image', alt: image[1], src: image[2], caption: image[3] || undefined })
  }
  closeText()

  return blocks
}
