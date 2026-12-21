import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ReserveForm } from '@/components/reserve-form'
import { tours, vehicles, type TourSlug, type VehicleSlug } from '@/lib/site'
import { SKOPJE_AIRPORT_PICKUP, getTransfer } from '@/lib/transfers'
import { towns } from '@/lib/macedonia-towns'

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
  searchParams: Promise<{
    car?: string
    tour?: string
    transfer?: string
    childSeat?: string
    pickup?: string
    to?: string
    passengers?: string
    trip?: string
  }>
}) {
  const { car, tour, transfer, childSeat, pickup, to, passengers, trip } = await searchParams
  const withChildSeat = childSeat === '1'
  // The price calculator sends its Return choice along, so the form opens on the trip that was quoted.
  const withReturn = trip === 'return'
  const initialPassengers = typeof passengers === 'string' && /^[1-4]$/.test(passengers) ? passengers : undefined

  if (transfer === 'custom') {
    // The price calculator sends its route along. Only a town it knows is prefilled.
    const town = towns.find((candidate) => candidate.name === to)
    // A custom request has no return section, so the ride back is asked for in the notes.
    const returnNote = town && withReturn ? `Return trip: I also need the ride back from ${town.name}.` : undefined
    return (
      <>
        <SiteHeader />
        <main>
          <ReserveForm
            key="transfer:custom"
            customTransfer
            childSeat={withChildSeat}
            initialPickup={town && pickup === 'airport' ? SKOPJE_AIRPORT_PICKUP : undefined}
            initialDropoff={town?.name}
            initialPassengers={initialPassengers}
            initialNotes={returnNote}
          />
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
          <ReserveForm
            key={`transfer:${transfer}`}
            transfer={transfer}
            car={carSlug}
            childSeat={withChildSeat}
            airportPickup={pickup === 'airport'}
            initialPassengers={initialPassengers}
            initialReturn={withReturn}
          />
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
