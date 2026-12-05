import type { Metadata } from 'next'
import { breadcrumbList, pageMetadata } from '@/lib/seo'
import { SiteHeader } from '@/components/site-header'
import { Reviews } from '@/components/reviews'
import { BookingCta } from '@/components/booking-cta'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'

export const metadata: Metadata = pageMetadata({
  title: 'Reviews – 4.9★ from Travellers | Skopje Airport Taxi',
  description:
    'Read reviews from guests who booked Skopje Airport transfers, Skopje to Ohrid rides and private day tours across North Macedonia.',
  path: '/reviews',
})

const structuredData = {
  '@context': 'https://schema.org',
  ...breadcrumbList({ name: 'Reviews', path: '/reviews' }),
}

export default function ReviewsPage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <Reviews headingLevel="h1" heading="Skopje Airport Taxi Reviews" />
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
