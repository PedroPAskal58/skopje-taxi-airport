'use client'

import { useRef, useState } from 'react'
import { BookingPhoneField } from '@/components/booking-phone-field'
import { BookingScheduleFields } from '@/components/booking-schedule-fields'
import { bookingDateBounds, validateBookingDetails } from '@/lib/booking-validation'
import { formatPickupDate, getPickupTimestamp } from '@/lib/booking-time'
import { durationMinutes } from '@/lib/duration'
import { ChildSeatField } from '@/components/child-seat-field'
import { BookingHoneypot } from '@/components/booking-honeypot'
import { describeChildSeats } from '@/lib/child-seats'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Baby,
  Users,
  Briefcase,
  Check,
  Phone,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Clock,
  MapPin,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { site, vehicles, tours, type VehicleSlug, type TourSlug } from '@/lib/site'
import { buildCustomerMessage, buildRoundTripMessage } from '@/lib/whatsapp-message'
import {
  dropoffPointLabels,
  endsAtSkopjeAirport,
  getReverse,
  getTransfer,
  hasDropoffPointChoice,
  hasPickupPointChoice,
  hasLockedAirportPickup,
  pickupArea,
  pickupPointLabels,
  SKOPJE_AIRPORT_PICKUP,
  type PickupPoint,
  type Transfer,
} from '@/lib/transfers'
import { PickupPointChoice } from '@/components/pickup-point-choice'
import { DirectionSwitch } from '@/components/direction-switch'
import { RoutePicker } from '@/components/route-picker'
import { saveBooking } from '@/lib/booking-memory'

import { CarOptionCard } from '@/components/car-option-card'

const vehicleImages: Record<VehicleSlug, string> = {
  mondeo: '/images/fleet-mondeo.webp',
  kia: '/images/fleet-kia.webp',
  van: '/images/fleet-van.webp',
}

type Subject =
  | {
      kind: 'vehicle'
      label: string
      title: string
      subtitle: string
      image: string
      seats: string
      luggage: string
    }
  | {
      kind: 'tour'
      label: string
      title: string
      subtitle: string
      image: string
      pax: string
      duration: string
      price: number
      about: string
      highlights: string[]
    }
  | {
      kind: 'custom'
      label: string
      title: string
      subtitle: string
      image: string
    }
  | {
      kind: 'transfer'
      label: string
      title: string
      subtitle: string
      image: string
      from: string
      to: string
      price: number
      distance: string
      duration: string
      description: string
    }
  | {
      kind: 'customTransfer'
      label: string
      title: string
      subtitle: string
      image: string
    }

function defaultPickup(transfer?: Transfer) {
  // Rides back to Skopje start at the guest's own address, so there is nothing sensible to prefill.
  if (hasPickupPointChoice(transfer) || transfer?.returnOf) return ''
  return hasLockedAirportPickup(transfer) ? SKOPJE_AIRPORT_PICKUP : transfer?.from ?? ''
}

function defaultDropoff(transfer?: Transfer) {
  return hasDropoffPointChoice(transfer) ? '' : transfer?.to ?? ''
}

// `null` means "follow the outbound ride": the return starts where the outbound ended, and ends where it began.
type ReturnRide = { date: string; time: string; flight: string; pickup: string | null; dropoff: string | null }

const emptyReturn: ReturnRide = { date: '', time: '', flight: '', pickup: null, dropoff: null }

function withLegNote(note: string, notes: string) {
  return [note, notes.trim()].filter(Boolean).join('\n')
}

export function ReserveForm({
  car,
  tour: initialTour,
  customTour: initialCustomTour,
  customTransfer: initialCustomTransfer,
  transfer: initialTransfer,
  childSeat,
  airportPickup,
}: {
  car?: VehicleSlug
  tour?: TourSlug
  customTour?: boolean
  customTransfer?: boolean
  transfer?: string
  childSeat?: boolean
  airportPickup?: boolean
}) {
  const [routeKey, setRouteKey] = useState(
    initialTransfer
      ? `transfer:${initialTransfer}`
      : initialCustomTransfer
        ? 'transfer:custom'
        : initialCustomTour
          ? 'tour:custom'
          : initialTour
            ? `tour:${initialTour}`
            : '',
  )
  const [routeKind, routeSlug] = routeKey.split(':')
  const customTransfer = routeKey === 'transfer:custom'
  const customTour = routeKey === 'tour:custom'
  const transferSlug = routeKind === 'transfer' && !customTransfer ? routeSlug : undefined
  const tour = routeKind === 'tour' && !customTour ? (routeSlug as TourSlug) : undefined
  const transfer = transferSlug ? getTransfer(transferSlug) : undefined
  const showRoutePicker = !!childSeat && routeKey !== ''
  const comfortCars: VehicleSlug[] = ['mondeo', 'kia']
  const carOptions = comfortCars
  const initialCar: VehicleSlug = car && (!transfer || car !== 'van') ? car : 'mondeo'
  const isVehicle = !tour && !customTour && !customTransfer && !transfer
  const canChooseCar = !!transfer || !!tour || !!customTour || !!customTransfer
  const [chosenCar, setChosenCar] = useState<VehicleSlug>(initialCar)
  const [vehicleLocked, setVehicleLocked] = useState(!!car || !isVehicle)

  const subject: Subject = transfer
    ? {
        kind: 'transfer',
        label: 'transfer',
        title: transfer.route,
        subtitle: `Private transfer · ${transfer.tag}`,
        image: transfer.image,
        from: transfer.from,
        to: transfer.to,
        price: transfer.price,
        distance: transfer.distance,
        duration: transfer.duration,
        description: transfer.description,
      }
    : customTransfer
    ? {
        kind: 'customTransfer',
        label: 'custom transfer',
        title: 'Custom Transfer Request',
        subtitle: 'Tailor-made private ride',
        image: '/images/transfer-airport.webp',
      }
    : customTour
    ? {
        kind: 'custom',
        label: 'custom tour',
        title: 'Custom Tour Request',
        subtitle: 'Tailor-made day trip',
        image: '/images/tour-matka.webp',
      }
    : tour
      ? (() => {
          const t = tours[tour]
          return {
            kind: 'tour',
            label: 'tour',
            title: t.title,
            subtitle: t.tag,
            image: t.image,
            pax: t.pax,
            duration: t.duration,
            price: t.price,
            about: t.about,
            highlights: t.highlights,
          }
        })()
      : (() => {
          const v = vehicles[chosenCar]
          return {
            kind: 'vehicle',
            label: 'vehicle',
            title: v.name,
            subtitle: v.type,
            image: vehicleImages[v.slug],
            seats: v.seats,
            luggage: v.luggage,
          }
        })()

  const isCustom = subject.kind === 'custom'
  const isCustomTransfer = subject.kind === 'customTransfer'
  const isTour = subject.kind === 'tour' || subject.kind === 'custom'
  const isTransfer = subject.kind === 'transfer'
  const isTransferRequest = isTransfer || isCustomTransfer
  const kindWord = isTour ? 'tour' : isTransferRequest ? 'transfer' : 'vehicle'

  const showPickupChoice = hasPickupPointChoice(transfer)
  const pickupLocked = isTransfer && hasLockedAirportPickup(transfer)
  const [startsAtAirport] = useState(() => !!airportPickup && showPickupChoice)
  const [pickupPoint, setPickupPoint] = useState<PickupPoint>(startsAtAirport ? 'airport' : 'city')
  const fromLabel = showPickupChoice ? pickupPointLabels[pickupPoint] : transfer?.from
  const showDropoffChoice = hasDropoffPointChoice(transfer)
  const [dropoffPoint, setDropoffPoint] = useState<PickupPoint>('city')
  const toLabel = showDropoffChoice ? dropoffPointLabels[dropoffPoint] : transfer?.to
  const airportDropoff = showDropoffChoice ? dropoffPoint === 'airport' : endsAtSkopjeAirport(transfer)
  const flightLabel = airportDropoff ? 'Departure flight' : 'Flight number'

  const reverse = getReverse(transfer)
  const [addReturn, setAddReturn] = useState(false)
  const [returnRide, setReturnRide] = useState<ReturnRide>(emptyReturn)
  const returnRequestId = useRef<string | null>(null)
  const dateBounds = bookingDateBounds()

  function choosePickupPoint(point: PickupPoint) {
    setPickupPoint(point)
    setForm((prev) => ({
      ...prev,
      pickup: point === 'airport' ? SKOPJE_AIRPORT_PICKUP : '',
    }))
  }

  function chooseDropoffPoint(point: PickupPoint) {
    setDropoffPoint(point)
    setForm((prev) => ({
      ...prev,
      dropoff: point === 'airport' ? SKOPJE_AIRPORT_PICKUP : '',
    }))
  }

  function chooseRoute(nextKey: string) {
    const [kind, slug] = nextKey.split(':')
    const next = kind === 'transfer' ? getTransfer(slug) : undefined
    setRouteKey(nextKey)
    setPickupPoint('city')
    setDropoffPoint('city')
    setReturnRide((prev) => ({ ...prev, pickup: null, dropoff: null }))
    setForm((prev) => ({
      ...prev,
      pickup: defaultPickup(next),
      dropoff: defaultDropoff(next),
      destination: '',
      flight: kind === 'tour' ? '' : prev.flight,
    }))
    // Keep the address in step with the chosen route, so a reload or a shared link opens the same form.
    const params = new URLSearchParams(window.location.search)
    params.delete('transfer')
    params.delete('tour')
    params.delete('pickup')
    params.set(kind, slug)
    window.history.replaceState(null, '', `?${params}`)
  }

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    pickup: startsAtAirport ? SKOPJE_AIRPORT_PICKUP : defaultPickup(transfer),
    dropoff: defaultDropoff(transfer),
    destination: '',
    date: '',
    time: '',
    passengers: '',
    flight: '',
    notes: '',
  })
  const [childAges, setChildAges] = useState<string[]>(childSeat ? [''] : [])
  const childSeatSummary = describeChildSeats(childAges.join(','))
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const requestId = useRef<string | null>(null)
  const honeypot = useRef<HTMLInputElement>(null)

  const roundTrip = addReturn && transfer && reverse ? { outbound: transfer, back: reverse } : null
  // A bare town name is not an address a driver can find, so ask for one instead of mirroring it.
  const returnPickup = returnRide.pickup ?? (form.dropoff.trim() === transfer?.to ? '' : form.dropoff)
  const returnDropoff = returnRide.dropoff ?? form.pickup
  const returnWhen = roundTrip ? formatPickupDate(returnRide.date, returnRide.time) : null

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  function updateReturn(field: keyof ReturnRide) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setReturnRide((prev) => ({ ...prev, [field]: e.target.value }))
  }

  function buildRoundTripText(ids?: { outbound: string; back: string }) {
    if (!roundTrip) return ''
    const car = vehicles[chosenCar]
    const { outbound, back } = roundTrip
    return buildRoundTripMessage({
      intro: `I'd like to book a round trip: ${outbound.route} and back (€${outbound.price} each way, €${outbound.price + back.price} in total).`,
      legs: [
        {
          label: 'Outbound',
          title: outbound.route,
          bookingId: ids?.outbound,
          details: [
            ['Date', form.date],
            ['Time', form.time],
            ['Pickup', form.pickup],
            ['Drop-off', form.dropoff],
            [flightLabel, form.flight],
          ],
        },
        {
          label: 'Return',
          title: back.route,
          bookingId: ids?.back,
          details: [
            ['Date', returnRide.date],
            ['Time', returnRide.time],
            ['Pickup', returnPickup],
            ['Drop-off', returnDropoff],
            ['Flight', returnRide.flight],
          ],
        },
      ],
      shared: [
        ['Passengers', form.passengers],
        ['Child seats', childSeatSummary],
        ['Vehicle', car ? `${car.name} (${car.type})` : ''],
        ['Notes', form.notes],
      ],
      name: form.name,
      phone: form.phone,
    })
  }

  function buildMessage(bookingId?: string) {
    const car = vehicles[chosenCar]
    const vehicle = car ? `${car.name} (${car.type})` : ''
    const common = {
      name: form.name,
      phone: form.phone,
      bookingId: bookingId || undefined,
    }

    if (subject.kind === 'custom') {
      return buildCustomerMessage({
        ...common,
        intro: `I'd like to arrange a custom tour${form.destination.trim() ? ` to ${form.destination.trim()}` : ''}.`,
        details: [
          ['Date', form.date],
          ['Time', form.time],
          ['Passengers', form.passengers],
          ['Child seats', childSeatSummary],
          ['Pickup / hotel', form.pickup],
          ['Vehicle', vehicle],
          ['Notes', form.notes],
        ],
      })
    }

    if (subject.kind === 'tour') {
      return buildCustomerMessage({
        ...common,
        intro: `I'd like to book the tour "${subject.title}" (from €${subject.price}, ${subject.duration}).`,
        details: [
          ['Date', form.date],
          ['Time', form.time],
          ['Passengers', form.passengers],
          ['Child seats', childSeatSummary],
          ['Pickup / hotel', form.pickup],
          ['Vehicle', vehicle],
          ['Notes', form.notes],
        ],
      })
    }

    const intro =
      subject.kind === 'transfer'
        ? `I'd like to book a transfer: ${subject.title} (€${subject.price}).`
        : subject.kind === 'customTransfer'
          ? `I'd like to request a private transfer.`
          : `I'd like to reserve a ${subject.title} (${subject.subtitle}).`

    return buildCustomerMessage({
      ...common,
      intro,
      details: [
        ['Date', form.date],
        ['Time', form.time],
        ['Passengers', form.passengers],
        ['Child seats', childSeatSummary],
        ['Pickup', form.pickup],
        ['Drop-off', form.dropoff],
        [flightLabel, form.flight],
        ['Vehicle', subject.kind === 'transfer' || subject.kind === 'customTransfer' ? vehicle : ''],
        ['Notes', form.notes],
      ],
    })
  }

  const subjectName = subject.title

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    void persist('web')
  }

  async function persistRoundTrip(channel: 'web' | 'whatsapp', { outbound, back }: { outbound: Transfer; back: Transfer }) {
    setSubmitError('')
    try {
      const shared = { ...form, childSeats: childAges.join(',') }
      const outboundDetails = validateBookingDetails({
        ...shared,
        notes: withLegNote(`Round trip. Return ride: ${back.route}, ${returnRide.date} at ${returnRide.time}.`, form.notes),
      })
      let backDetails
      try {
        backDetails = validateBookingDetails({
          ...shared,
          pickup: returnPickup,
          dropoff: returnDropoff,
          date: returnRide.date,
          time: returnRide.time,
          flight: returnRide.flight,
          notes: withLegNote(`Round trip. Outbound ride: ${outbound.route}, ${form.date} at ${form.time}.`, form.notes),
        })
      } catch (error) {
        throw new Error(`Return ride: ${error instanceof Error ? error.message : 'please check the details.'}`)
      }
      if (backDetails.dropoff.length < 3) throw new Error('Return ride: please enter your drop-off location.')
      const arrivesAt = getPickupTimestamp(form.date, form.time)! + durationMinutes(outbound.duration) * 60_000
      if (getPickupTimestamp(returnRide.date, returnRide.time)! <= arrivesAt) {
        throw new Error(
          `The return pickup must be after you arrive in ${outbound.to}. The drive takes ${outbound.duration.replace('~', 'about ')}, so please choose a later return time.`,
        )
      }
      // Stable ids make a retry safe: a leg that was already saved is returned, not created twice.
      requestId.current ??= crypto.randomUUID()
      returnRequestId.current ??= crypto.randomUUID()
      const ids = { outbound: requestId.current, back: returnRequestId.current }
      // Open the tab synchronously so mobile browsers don't treat it as a blocked popup.
      if (channel === 'whatsapp') window.open(`${site.whatsapp}?text=${encodeURIComponent(buildRoundTripText(ids))}`, '_blank', 'noopener,noreferrer')
      setSaving(true)
      await saveBooking(
        { ...outboundDetails, id: ids.outbound, channel, key: `transfer:${outbound.slug}`, title: outbound.route, car: chosenCar, website: honeypot.current?.value ?? '' },
        { celebrate: false },
      )
      await saveBooking({ ...backDetails, id: ids.back, channel, key: `transfer:${back.slug}`, title: back.route, car: chosenCar, website: honeypot.current?.value ?? '' })
      router.replace('/bookings')
    } catch (error) { setSubmitError(error instanceof Error ? error.message : 'Please try again.') }
    finally { setSaving(false) }
  }

  async function persist(channel: 'web' | 'whatsapp') {
    if (saving) return
    if (roundTrip) return persistRoundTrip(channel, roundTrip)
    setSubmitError('')
    try {
      const details = validateBookingDetails({ ...form, childSeats: childAges.join(','), dropoff: form.destination || form.dropoff })
      requestId.current ??= crypto.randomUUID()
      const id = requestId.current
      // Open the tab synchronously so mobile browsers don't treat it as a blocked popup.
      if (channel === 'whatsapp') window.open(`${site.whatsapp}?text=${encodeURIComponent(buildMessage(id))}`, '_blank', 'noopener,noreferrer')
      setSaving(true)
      const booking = await saveBooking({
        ...details, id, channel,
        key: routeKey || `car:${chosenCar}`,
        title: subject.title, car: chosenCar,
        website: honeypot.current?.value ?? '',
      })
      router.replace(`/bookings/${booking.id}`)
    } catch (error) { setSubmitError(error instanceof Error ? error.message : 'Please try again.') }
    finally { setSaving(false) }
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 md:py-16">
      <Link
        href={
          transfer
            ? `/transfers/${transfer.slug}`
            : isCustomTransfer
              ? '/transfers'
              : isTour
                ? '/tours'
                : '/fleet'
        }
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {transfer
          ? 'Back to this transfer'
          : isCustomTransfer
            ? 'Back to transfers'
            : isTour
              ? 'Back to tours'
              : 'Back to the fleet'}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Subject summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-gold/40 bg-card luxury-glow">
            <div className="relative aspect-[16/10] bg-secondary">
              <Image
                src={subject.image || '/placeholder.svg'}
                alt={`${subject.title} ${isCustomTransfer ? 'transfer' : isTour ? 'tour' : 'reserved vehicle'}`}
                fill
                className="object-cover"
                priority
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-gold-foreground">
                <Check className="size-3.5" aria-hidden="true" />
                {isCustomTransfer
                  ? 'Tell us your route'
                  : isCustom
                    ? 'Tell us your dream trip'
                    : isTour
                      ? 'You are booking this tour'
                    : isTransfer
                      ? 'You are booking this transfer'
                      : 'You are reserving this car'}
              </span>
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
                {subject.subtitle}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-foreground">
                {subject.title}
              </h2>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {subject.kind === 'vehicle' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4 text-gold" aria-hidden="true" /> {subject.seats}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="size-4 text-gold" aria-hidden="true" /> {subject.luggage}
                    </span>
                  </>
                ) : subject.kind === 'transfer' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-4 text-gold" aria-hidden="true" /> {subject.distance}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-gold" aria-hidden="true" /> {subject.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                      €{subject.price} per car
                    </span>
                  </>
                ) : subject.kind === 'tour' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4 text-gold" aria-hidden="true" /> {subject.pax}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-gold" aria-hidden="true" /> {subject.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-4 text-gold" aria-hidden="true" /> from €{subject.price}
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4 text-gold" aria-hidden="true" /> Private, fully
                    tailor-made
                  </span>
                )}
              </div>
              {subject.kind === 'transfer' && (
                <div className="mt-5 border-t border-border pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
                    Your booking
                  </p>
                  <dl className="mt-3 grid gap-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">From</dt>
                      <dd className="text-right font-medium text-foreground">{fromLabel}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">To</dt>
                      <dd className="text-right font-medium text-foreground">{toLabel}</dd>
                    </div>
                    {roundTrip && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Return ride</dt>
                        <dd className="text-right font-medium text-foreground">
                          {roundTrip.back.from} to {roundTrip.back.to}
                          {returnWhen && <span className="block text-muted-foreground">{returnWhen}</span>}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Vehicle</dt>
                      <dd className="text-right font-medium text-foreground">
                        {vehicles[chosenCar].name}
                      </dd>
                    </div>
                    {childAges.length > 0 && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Child seat</dt>
                        <dd className="text-right font-medium text-foreground">
                          {childAges.length} · free
                        </dd>
                      </div>
                    )}
                    {roundTrip ? (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Total price</dt>
                        <dd className="text-right font-semibold text-gold">
                          €{roundTrip.outbound.price + roundTrip.back.price}
                          <span className="block text-xs font-normal text-muted-foreground">
                            2 rides × €{subject.price}
                          </span>
                        </dd>
                      </div>
                    ) : (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Fixed price</dt>
                        <dd className="text-right font-semibold text-gold">€{subject.price}</dd>
                      </div>
                    )}
                  </dl>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {subject.description}
                  </p>
                </div>
              )}
              {subject.kind === 'tour' && (
                <div className="mt-5 border-t border-border pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
                    About this trip
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {subject.about}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {subject.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-foreground">
                        <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="mt-4 flex items-start gap-2 rounded-xl bg-secondary/60 p-3 text-xs text-muted-foreground">
                <CalendarClock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                {subject.kind === 'transfer'
                  ? 'This price is fixed for the whole car, with no extra charge for luggage, night rides or flight delays. We confirm it in writing when we reply.'
                  : 'We confirm your fixed price in writing when we reply, before you travel.'}
              </p>
            </div>
          </div>
        </aside>

        {/* Form / confirmation */}
        <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <>
              <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
                {isCustomTransfer ? (
                  <>
                    Request a <span className="text-gold">private transfer</span>
                  </>
                ) : (
                  <>
                    {isTour || isTransfer ? 'Book ' : 'Reserve the '}
                    {isTour && 'the '}
                    <span className="text-gold">{subjectName}</span>
                  </>
                )}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {isCustomTransfer
                  ? 'Share your pickup and drop-off details and we’ll confirm availability and a fixed price.'
                  : (
                    <>
                      Fill in your trip details below. Your request is tagged to{' '}
                      <strong className="text-foreground">{subjectName}</strong> so we always know exactly
                      which {kindWord} you booked.
                    </>
                  )}
              </p>

              {childSeat && childAges.length > 0 && (
                <a
                  href="#child-seat"
                  className="mt-4 flex items-center gap-2.5 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-3 text-sm font-medium text-foreground transition hover:bg-gold/15"
                >
                  <Baby className="size-5 shrink-0 text-gold" aria-hidden="true" />
                  <span>A free child seat is added to this booking. Choose your child&apos;s age below.</span>
                </a>
              )}

              {isVehicle && !car && !vehicleLocked ? (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Choose your car
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {carOptions.map((slug) => (
                      <CarOptionCard
                        key={slug}
                        {...vehicles[slug]}
                        image={vehicleImages[slug]}
                        active={chosenCar === slug}
                        onSelect={() => setChosenCar(slug)}
                      />
                    ))}
                  </div>
                  <Button
                    type="button"
                    onClick={() => setVehicleLocked(true)}
                    className="mt-5 w-full bg-gold text-gold-foreground hover:bg-gold/90"
                  >
                    Lock in {vehicles[chosenCar].name}
                  </Button>
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                {showRoutePicker && <RoutePicker value={routeKey} onChange={chooseRoute} />}
                {transfer && (
                  <DirectionSwitch
                    transfer={transfer}
                    onChange={(slug) => chooseRoute(`transfer:${slug}`)}
                    className="sm:col-span-2"
                  />
                )}
                {canChooseCar && (
                  <div className="sm:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Choose your car
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      {carOptions.map((slug) => (
                        <CarOptionCard
                          key={slug}
                          {...vehicles[slug]}
                          image={vehicleImages[slug]}
                          active={chosenCar === slug}
                          onSelect={() => setChosenCar(slug)}
                        />
                      ))}
                    </div>
                  </div>
                )}
                <Field label="Full name" required>
                  <input
                    required
                    value={form.name}
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    onChange={update('name')}
                    className={inputCls}
                    placeholder="Your name"
                  />
                </Field>
                <BookingPhoneField value={form.phone} onChange={phone => setForm(previous => ({ ...previous, phone }))} />
                <Field label="Email address" required>
                  <input
                    required
                    type="email"
                    value={form.email}
                    maxLength={254}
                    autoComplete="email"
                    inputMode="email"
                    onChange={update('email')}
                    className={inputCls}
                    placeholder="you@example.com"
                  />
                </Field>
                {showPickupChoice && (
                  <PickupPointChoice
                    value={pickupPoint}
                    onChange={choosePickupPoint}
                    address={form.pickup}
                    onAddressChange={(pickup) => setForm((prev) => ({ ...prev, pickup }))}
                  />
                )}
                {!showPickupChoice && (
                  <Field
                    label={
                      transfer?.returnOf
                        ? `Pickup address in ${pickupArea(transfer)}`
                        : isTour
                          ? 'Pickup / hotel'
                          : 'Pickup location'
                    }
                    required
                  >
                    <input
                      required
                      readOnly={pickupLocked}
                      aria-readonly={pickupLocked}
                      value={pickupLocked ? SKOPJE_AIRPORT_PICKUP : form.pickup}
                      onChange={pickupLocked ? undefined : update('pickup')}
                      className={
                        pickupLocked
                          ? `${inputCls} cursor-not-allowed border-border bg-secondary text-muted-foreground`
                          : inputCls
                      }
                      placeholder={
                        transfer?.returnOf
                          ? 'Hotel name or street & number'
                          : isTour
                            ? 'e.g. Your hotel in Skopje'
                            : 'e.g. Skopje Airport (SKP)'
                      }
                    />
                  </Field>
                )}
                {showDropoffChoice && (
                  <PickupPointChoice
                    mode="dropoff"
                    value={dropoffPoint}
                    onChange={chooseDropoffPoint}
                    address={form.dropoff}
                    onAddressChange={(dropoff) => setForm((prev) => ({ ...prev, dropoff }))}
                  />
                )}
                {!isTour && !showDropoffChoice && (
                  <Field label="Drop-off location" required={!isTransfer}>
                    <input
                      required={!isTransfer}
                      readOnly={isTransfer}
                      value={isTransfer ? subject.to : form.dropoff}
                      onChange={isTransfer ? undefined : update('dropoff')}
                      className={
                        isTransfer
                          ? `${inputCls} cursor-not-allowed border-border bg-secondary text-muted-foreground`
                          : inputCls
                      }
                      placeholder="e.g. Hotel name or address"
                      aria-readonly={isTransfer}
                    />
                  </Field>
                )}
                {isCustom && (
                  <div className="sm:col-span-2">
                    <Field label="Where would you like to go?" required>
                      <input
                        required
                        value={form.destination}
                        onChange={update('destination')}
                        className={inputCls}
                        placeholder="e.g. Ohrid, Bitola & Heraclea, or a multi-day trip"
                      />
                    </Field>
                  </div>
                )}
                <BookingScheduleFields date={form.date} time={form.time} passengers={form.passengers} onChange={(field, value) => setForm(previous => ({ ...previous, [field]: value }))} />
                {!isTour && (
                  <Field label={flightLabel}>
                    <input
                      value={form.flight}
                      onChange={update('flight')}
                      maxLength={30}
                      className={inputCls}
                      placeholder={
                        airportDropoff
                          ? 'e.g. W6 4322, so we plan around your departure'
                          : showPickupChoice && pickupPoint === 'airport'
                            ? 'e.g. W6 4321, so we can track your landing'
                            : 'Optional'
                      }
                    />
                  </Field>
                )}
                {transfer && reverse && (
                  <div className="rounded-2xl border border-border bg-secondary/30 p-4 sm:col-span-2">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={addReturn}
                        onChange={(e) => setAddReturn(e.target.checked)}
                        className="mt-0.5 size-5 shrink-0 accent-gold"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-foreground">Add a return ride</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
                          {reverse.from}
                          <ArrowRight className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                          <span className="sr-only">to</span>
                          {reverse.to} · €{reverse.price}
                        </span>
                      </span>
                    </label>
                    {addReturn && (
                      <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                        <Field label="Return date" required>
                          <input
                            required
                            type="date"
                            min={form.date || dateBounds.min}
                            max={dateBounds.max}
                            value={returnRide.date}
                            onChange={updateReturn('date')}
                            className={inputCls}
                          />
                        </Field>
                        <Field label="Return time (Skopje)" required>
                          <input
                            required
                            type="time"
                            value={returnRide.time}
                            onChange={updateReturn('time')}
                            className={inputCls}
                          />
                        </Field>
                        <Field label={`Return pickup in ${pickupArea(reverse)}`} required>
                          <input
                            required
                            minLength={3}
                            maxLength={250}
                            value={returnPickup}
                            onChange={updateReturn('pickup')}
                            className={inputCls}
                            placeholder="Hotel name or street & number"
                          />
                        </Field>
                        <Field label="Return drop-off" required>
                          <input
                            required
                            minLength={3}
                            maxLength={250}
                            value={returnDropoff}
                            onChange={updateReturn('dropoff')}
                            className={inputCls}
                            placeholder="Airport, hotel name or street & number"
                          />
                        </Field>
                        <Field label="Return flight number">
                          <input
                            maxLength={30}
                            value={returnRide.flight}
                            onChange={updateReturn('flight')}
                            className={inputCls}
                            placeholder="Optional"
                          />
                        </Field>
                        <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-2">
                          Sent as two rides in one request, €{transfer.price + reverse.price} in total. Each
                          ride is confirmed and tracked on its own.
                        </p>
                      </div>
                    )}
                  </div>
                )}
                <ChildSeatField ages={childAges} onChange={setChildAges} />
                <div className="sm:col-span-2">
                  <Field label="Notes">
                    <textarea
                      value={form.notes}
                      onChange={update('notes')}
                      rows={3}
                      className={`${inputCls} resize-y`}
                      placeholder={
                        isTour
                          ? 'Preferred language, dietary needs, anything else...'
                          : showPickupChoice && pickupPoint === 'city'
                            ? 'Your hotel or address in Skopje, extra luggage, pushchair...'
                            : 'Extra luggage, pushchair, anything else...'
                      }
                    />
                  </Field>
                </div>

                <div className="sm:col-span-2 mt-2 flex flex-col gap-3">
                  <BookingHoneypot ref={honeypot} />
                  {submitError && <p role="alert" className="text-sm text-foreground">{submitError}</p>}
                  <Button type="submit" disabled={saving} aria-busy={saving} className="w-full bg-gold text-gold-foreground hover:bg-gold/90">
                    <MessageCircle className="size-5" aria-hidden="true" />
                    {saving ? 'Saving request…' : roundTrip
                      ? 'Send round-trip request'
                      : isCustomTransfer
                      ? 'Send transfer request'
                      : isTour
                        ? 'Send tour booking request'
                        : isTransfer
                          ? 'Send transfer booking request'
                          : 'Send reservation request'}
                  </Button>
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={(e) => {
                      if (e.currentTarget.form?.reportValidity()) void persist('whatsapp')
                    }}
                    className="w-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                  >
                    <MessageCircle className="size-5" aria-hidden="true" />
                    Send on WhatsApp
                  </Button>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <a href={site.phoneHref}>
                      <Phone className="size-5" aria-hidden="true" />
                      Prefer to call? {site.phoneDisplay}
                    </a>
                  </Button>
                </div>
              </form>
              )}
            </>
        </div>
      </div>
    </section>
  )
}

const inputCls =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-gold focus:ring-2 focus:ring-gold/30'

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
        {required && <span className="ml-0.5 text-gold">*</span>}
      </span>
      {children}
    </label>
  )
}
