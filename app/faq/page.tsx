import type { Metadata } from 'next'
import { breadcrumbList, pageMetadata } from '@/lib/seo'
import { SiteHeader } from '@/components/site-header'
import { Faq, faqs } from '@/components/faq'
import { BookingCta } from '@/components/booking-cta'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'

export const metadata: Metadata = pageMetadata({
  title: 'FAQ – Prices, Pickup & Payment | Skopje Airport Taxi',
  description:
    'How much is a taxi from Skopje to Ohrid? How does airport pickup work? Answers about fixed prices, payment, child seats and destinations.',
  path: '/faq',
})

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    breadcrumbList({ name: 'FAQ', path: '/faq' }),
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ],
}

export default function FaqPage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <Faq headingLevel="h1" />
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
