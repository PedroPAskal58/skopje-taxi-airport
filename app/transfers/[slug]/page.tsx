import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { TransferDetail } from '@/components/transfer-detail'
import { allTransfers, getTransfer, site, type Transfer } from '@/lib/site'
import { isSkiTransfer } from '@/lib/ski-transfers'
import { fitDescription, fitTitle, pageMetadata } from '@/lib/seo'
import { businessRef } from '@/lib/structured-data'
import { startsAtAirportForSki, transferFaqs } from '@/lib/transfer-faqs'

export function generateStaticParams() {
  return allTransfers.map((transfer) => ({ slug: transfer.slug }))
}

// Title, heading and description all name the route the same way ("Skopje to Bansko"),
// matching the distance and time on the page, which are measured from the city.
function transferTitle(transfer: Transfer) {
  if (transfer.seoTitle) return transfer.seoTitle
  const route = `${transfer.from} to ${transfer.to}`
  if (startsAtAirportForSki(transfer)) {
    return fitTitle(`${route} Ski Transfer €${transfer.price} | Private Taxi`, `${route} Ski Transfer €${transfer.price}`)
  }
  const base = `${route} Transfer €${transfer.price} | Private Taxi`
  return fitTitle(`${base} ${transfer.from}–${transfer.to}`, base)
}

function transferSummary(transfer: Transfer) {
  return `${transfer.from} to ${transfer.to} private transfer for €${transfer.price} per car, not per person. ${transfer.distance}, ${transfer.duration} door to door.`
}

function transferDescription(transfer: Transfer) {
  return `${transferSummary(transfer)} ${transfer.description}`
}

function transferMetaDescription(transfer: Transfer) {
  const firstSentence = transfer.description.split(/(?<=[.!?])\s+/)[0]
  const closing = startsAtAirportForSki(transfer) ? 'Pickup at Skopje Airport or in the city.' : 'English-speaking driver, 24/7.'
  return fitDescription(transferSummary(transfer), firstSentence, closing)
}

function transferKeywords(transfer: Transfer) {
  const from = transfer.from
  const to = transfer.to
  return [
    `${from} to ${to}`,
    `${from} ${to} transfer`,
    `${from} to ${to} transfer`,
    `${from} to ${to} taxi`,
    `${from} ${to} taxi price`,
    `${from}-${to} transfer`,
    `private transfer ${from} ${to}`,
    `how much is taxi from ${from} to ${to}`,
    `${to} to ${from} transfer`,
    `${from} ${to} km`,
    `${from} to ${to} distance`,
  ]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const transfer = getTransfer(slug)
  if (!transfer) return {}
  return {
    ...pageMetadata({
      title: transferTitle(transfer),
      description: transferMetaDescription(transfer),
      path: `/transfers/${transfer.slug}`,
      keywords: transferKeywords(transfer),
      image: { url: transfer.image, alt: transfer.alt },
    }),
    ...(transfer.templated ? { robots: { index: false, follow: true } } : {}),
  }
}

function transferJsonLd(transfer: Transfer) {
  const ski = isSkiTransfer(transfer)
  const url = `${site.url}/transfers/${transfer.slug}`
  const listing = ski
    ? { name: 'Ski Transfers', url: `${site.url}/ski-transfers` }
    : { name: 'Transfers', url: `${site.url}/transfers` }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
          { '@type': 'ListItem', position: 2, name: listing.name, item: listing.url },
          { '@type': 'ListItem', position: 3, name: `${transfer.from} to ${transfer.to}`, item: url },
        ],
      },
      {
        '@type': 'TaxiService',
        name: `${transfer.from} to ${transfer.to} private ${ski ? 'ski ' : ''}transfer`,
        serviceType: ski ? 'Private ski resort transfer' : 'Private transfer',
        description: transferDescription(transfer),
        image: `${site.url}${transfer.image}`,
        url,
        areaServed: [transfer.from, transfer.to],
        provider: businessRef,
        offers: {
          '@type': 'Offer',
          price: transfer.price,
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
          url,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: transferFaqs(transfer).map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  }
}

export default async function TransferPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const transfer = getTransfer(slug)
  if (!transfer) notFound()

  return (
    <>
      <SiteHeader />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(transferJsonLd(transfer)).replace(/</g, '\\u003c'),
          }}
        />
        <TransferDetail transfer={transfer} />
      </main>
      <SiteFooter />
    </>
  )
}
