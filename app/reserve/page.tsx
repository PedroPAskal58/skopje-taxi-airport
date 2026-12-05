import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ReserveForm } from '@/components/reserve-form'
import { tours, vehicles, type TourSlug, type VehicleSlug } from '@/lib/site'
import { getTransfer } from '@/lib/transfers'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Reserve a Private Transfer | Skopje Airport Taxi',
    description:
      'Reserve your private transfer or day tour from Skopje. Send your trip details and we confirm availability and your fixed price.',
    path: '/reserve',
  }),
  robots: { index: false, follow: true },
}

export default async function ReservePage({
  searchParams,
}: {
  searchParams: Promise<{ car?: string; tour?: string; transfer?: string; childSeat?: string; pickup?: string }>
}) {
  const { car, tour, transfer, childSeat, pickup } = await searchParams
  const withChildSeat = childSeat === '1'

  if (transfer === 'custom') {
    return (
      <>
        <SiteHeader />
        <main>
          <ReserveForm key="transfer:custom" customTransfer childSeat={withChildSeat} />
        </main>
        <SiteFooter />
      </>
    )
  }

  if (transfer && getTransfer(transfer)) {
    const carSlug = car && car in vehicles ? (car as VehicleSlug) : undefined
    return (
      <>
        <SiteHeader />
        <main>
          <ReserveForm key={`transfer:${transfer}`} transfer={transfer} car={carSlug} childSeat={withChildSeat} airportPickup={pickup === 'airport'} />
        </main>
        <SiteFooter />
      </>
    )
  }

  if (tour === 'custom') {
    return (
      <>
        <SiteHeader />
        <main>
          <ReserveForm key="tour:custom" customTour childSeat={withChildSeat} />
        </main>
        <SiteFooter />
      </>
    )
  }

  if (tour && tour in tours) {
    return (
      <>
        <SiteHeader />
        <main>
          <ReserveForm key={`tour:${tour}`} tour={tour as TourSlug} childSeat={withChildSeat} />
        </main>
        <SiteFooter />
      </>
    )
  }

  const slug: VehicleSlug | undefined = car && car in vehicles ? (car as VehicleSlug) : undefined

  return (
    <>
      <SiteHeader />
      <main>
        <ReserveForm key={`car:${slug ?? ''}`} car={slug} />
      </main>
      <SiteFooter />
    </>
  )
}
