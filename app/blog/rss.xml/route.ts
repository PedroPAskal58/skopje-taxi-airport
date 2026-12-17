import { getPosts, journal, postPath, postSocialImageUrl, postUpdated } from '@/lib/blog'
import { site } from '@/lib/site'

// Built once with the site, like the posts themselves.
export const dynamic = 'force-static'

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

function escapeXml(text: string) {
  return text.replace(/[&<>"']/g, (char) => XML_ENTITIES[char])
}

function feedDate(date: string) {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00Z` : date).toUTCString()
}

export async function GET() {
  const posts = await getPosts()
  const feedUrl = `${site.url}${journal.feedPath}`
  const lastChange = posts
    .flatMap((post) => postUpdated(post) ?? [])
    .sort()
    .at(-1)

  // Summaries only: the full text stays on the site, so copies of the feed cannot outrank the posts.
  const items = posts.map((post) => {
    const url = `${site.url}${postPath(post)}`
    return [
      '<item>',
      `<title>${escapeXml(post.title)}</title>`,
      `<link>${url}</link>`,
      `<guid isPermaLink="true">${url}</guid>`,
      `<description>${escapeXml(post.data.description)}</description>`,
      post.data.date && `<pubDate>${feedDate(post.data.date)}</pubDate>`,
      `<category>${escapeXml(post.data.category)}</category>`,
      `<media:content url="${escapeXml(postSocialImageUrl(post))}" medium="image" />`,
      '</item>',
    ]
      .filter(Boolean)
      .join('')
  })

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">',
    '<channel>',
    `<title>${escapeXml(`${journal.name} | ${site.name}`)}</title>`,
    `<link>${site.url}${journal.path}</link>`,
    `<description>${escapeXml(journal.description)}</description>`,
    '<language>en</language>',
    `<atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    lastChange && `<lastBuildDate>${feedDate(lastChange)}</lastBuildDate>`,
    ...items,
    '</channel>',
    '</rss>',
  ]
    .filter(Boolean)
    .join('')

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
