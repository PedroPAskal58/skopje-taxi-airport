import type { Metadata } from 'next'
import { breadcrumbList, pageMetadata } from '@/lib/seo'
import { SiteHeader } from '@/components/site-header'
import { Fleet } from '@/components/fleet'
import { Comfort } from '@/components/comfort'
import { BookingCta } from '@/components/booking-cta'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'

export const metadata: Metadata = pageMetadata({
  title: 'Our Fleet: Comfort Sedan & SUV | Skopje Airport Taxi',
  description:
    'Clean, air-conditioned sedan and SUV for Skopje Airport transfers and trips to Ohrid, Pristina and Thessaloniki. Professional drivers, fixed prices per car.',
  path: '/fleet',
})

const structuredData = {
  '@context': 'https://schema.org',
  ...breadcrumbList({ name: 'Fleet', path: '/fleet' }),
}

export default function FleetPage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <Fleet headingLevel="h1" heading="Our Fleet for Skopje Airport Transfers & Day Tours" />
        <Comfort />
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
