import { validateBookingDetails, type BookingDetails } from '@/lib/booking-validation'
import { getPickupTimestamp } from '@/lib/booking-time'
import { durationMinutes } from '@/lib/duration'
import { roundTripTotal } from '@/lib/return-price'
import { hasLockedAirportPickup, SKOPJE_AIRPORT_PICKUP, type Transfer } from '@/lib/transfers'

// `null` means "follow the outbound ride": the return starts where the outbound ended, and ends where it began.
export type ReturnRide = { date: string; time: string; flight: string; pickup: string | null; dropoff: string | null }

export const emptyReturn: ReturnRide = { date: '', time: '', flight: '', pickup: null, dropoff: null }

export type RoundTrip = { outbound: Transfer; back: Transfer }

/** What both rides cost together, with the same return discount the price calculator quotes. */
export function roundTripPrice({ outbound, back }: RoundTrip) {
  const full = outbound.price + back.price
  const total = roundTripTotal(outbound.price, back.price)
  return { full, total, discount: full - total }
}

/** Opening line of the WhatsApp request, carrying the total the form showed. */
export function roundTripIntro(trip: RoundTrip) {
  const { total, discount } = roundTripPrice(trip)
  return `I'd like to book a round trip: ${trip.outbound.route} and back (€${trip.outbound.price} each way, €${total} in total after the €${discount} return discount).`
}

export type ReturnAddresses = { pickup: string; dropoff: string }

export function returnAddresses(
  ride: ReturnRide,
  trip: RoundTrip,
  outbound: { pickup: string; dropoff: string },
): ReturnAddresses {
  // A bare town name is not an address a driver can find, so ask for one instead of mirroring it.
  const mirrored = outbound.dropoff.trim() === trip.outbound.to ? '' : outbound.dropoff
  return {
    pickup: ride.pickup ?? (hasLockedAirportPickup(trip.back) ? SKOPJE_AIRPORT_PICKUP : mirrored),
    dropoff: ride.dropoff ?? outbound.pickup,
  }
}

function withLegNote(note: string, notes: string) {
  return [note, notes.trim()].filter(Boolean).join('\n')
}

/** Validates both rides of a round trip. Each one carries a note with the round-trip total that points at the other. */
export function validateRoundTrip({
  trip,
  shared,
  ride,
  addresses,
}: {
  trip: RoundTrip
  shared: { date: string; time: string; notes: string } & Record<string, unknown>
  ride: ReturnRide
  addresses: ReturnAddresses
}): { outbound: BookingDetails; back: BookingDetails } {
  const roundTrip = `Round trip, €${roundTripPrice(trip).total} in total.`
  const outbound = validateBookingDetails({
    ...shared,
    notes: withLegNote(`${roundTrip} Return ride: ${trip.back.route}, ${ride.date} at ${ride.time}.`, shared.notes),
  })
  let back: BookingDetails
  try {
    back = validateBookingDetails({
      ...shared,
      pickup: addresses.pickup,
      dropoff: addresses.dropoff,
      date: ride.date,
      time: ride.time,
      flight: ride.flight,
      notes: withLegNote(`${roundTrip} Outbound ride: ${trip.outbound.route}, ${shared.date} at ${shared.time}.`, shared.notes),
    })
  } catch (error) {
    throw new Error(`Return ride: ${error instanceof Error ? error.message : 'please check the details.'}`)
  }
  if (back.dropoff.length < 3) throw new Error('Return ride: please enter your drop-off location.')
  const arrivesAt = getPickupTimestamp(shared.date, shared.time)! + durationMinutes(trip.outbound.duration) * 60_000
  if (getPickupTimestamp(ride.date, ride.time)! <= arrivesAt) {
    throw new Error(
      `The return pickup must be after you arrive in ${trip.outbound.to}. The drive takes ${trip.outbound.duration.replace('~', 'about ')}, so please choose a later return time.`,
    )
  }
  return { outbound, back }
}
