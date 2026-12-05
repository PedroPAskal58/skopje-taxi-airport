import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { SkiTeaser } from '@/components/ski-teaser'
import { ToursTeaser } from '@/components/tours-teaser'
import { TransfersTeaser } from '@/components/transfers-teaser'
import { RouteExplorer } from '@/components/route-explorer'
import { Comfort } from '@/components/comfort'
import { Fleet } from '@/components/fleet'
import { GuidesTeaser } from '@/components/guides-teaser'
import { Faq } from '@/components/faq'
import { Reviews } from '@/components/reviews'
import { BookingCta } from '@/components/booking-cta'
import { SiteFooter } from '@/components/site-footer'
import { JsonLd } from '@/components/json-ld'
import { pageMetadata } from '@/lib/seo'
import { businessEntity, websiteEntity } from '@/lib/structured-data'

export const metadata: Metadata = pageMetadata({
  title: 'Skopje Airport Taxi from €25 | Private Transfers 24/7',
  description:
    'Private taxi from Skopje Airport. Skopje to Ohrid €140, Skopje €25, Pristina €100, Thessaloniki €185. Fixed price per car, English-speaking drivers, 24/7.',
  path: '/',
})

// The hero greets by season, so let the page pick up the date once a day.
export const revalidate = 86400

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [websiteEntity, businessEntity],
}

export default function Page() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <Hero />
        <SkiTeaser />
        <ToursTeaser />
        <TransfersTeaser />
        <RouteExplorer />
        <Comfort />
        <Fleet />
        <GuidesTeaser />
        <Reviews />
        <Faq />
        <BookingCta />
      </main>
      <SiteFooter />
    </>
  )
}
