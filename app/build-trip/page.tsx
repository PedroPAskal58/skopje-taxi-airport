import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { TripBuilder } from '@/components/trip-builder'

export const metadata: Metadata = pageMetadata({
  title: 'Build Your Trip – Transfers & Tours Quote | Skopje Airport Taxi',
  description:
    'Combine airport pickups, transfers, day tours and a driver by the hour into one trip and get a single fixed price. Free quote, no prepayment.',
  path: '/build-trip',
})

export default async function BuildTripPage({
  searchParams,
}: {
  searchParams: Promise<{ childSeat?: string }>
}) {
  const { childSeat } = await searchParams

  return (
    <>
      <SiteHeader />
      <main>
        <TripBuilder childSeat={childSeat === '1'} />
      </main>
      <SiteFooter />
    </>
  )
}
