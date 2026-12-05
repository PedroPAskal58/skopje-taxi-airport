import type { Transfer } from '@/lib/transfers'
import { isSkiTransfer } from '@/lib/ski-transfers'

export function transferDistanceKm(transfer: Transfer) {
  return transfer.distance.replace('~', '').trim()
}

// Ski pages are written for people landing at Skopje Airport. The ride back starts at the resort instead.
export function startsAtAirportForSki(transfer: Transfer) {
  return isSkiTransfer(transfer) && !transfer.returnOf
}

export function transferHeading(transfer: Transfer) {
  if (transfer.heading) return transfer.heading
  return `${transfer.from} to ${transfer.to} Taxi`
}

export function transferFaqs(transfer: Transfer) {
  const { from, to, price } = transfer
  const km = transferDistanceKm(transfer)
  const time = transfer.duration.replace('~', '')
  const ski = isSkiTransfer(transfer)
  const fromAirport = startsAtAirportForSki(transfer)

  return [
    {
      q: `How many km is it from ${from} to ${to}?`,
      a: `${from} to ${to} is about ${km} by road. The drive takes around ${time}${ski ? ' in normal winter conditions' : ''}.`,
    },
    {
      q: `How much is a taxi from ${fromAirport ? 'Skopje Airport' : from} to ${to}?`,
      a: `A ${from} to ${to} taxi costs €${price} for the whole car, one way, for up to 4 passengers${fromAirport ? ', whether we pick you up at Skopje Airport or in the city' : ''}. The price is the same in the other direction. You agree the price before you travel and pay the driver at the end.`,
    },
    ...(transfer.faqs ?? []),
  ]
}
