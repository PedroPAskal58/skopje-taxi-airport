'use client'

import { useRef, useState } from 'react'
import { BookingPhoneField } from '@/components/booking-phone-field'
import { BookingScheduleFields } from '@/components/booking-schedule-fields'
import { validateBookingDetails } from '@/lib/booking-validation'
import { ChildSeatField } from '@/components/child-seat-field'
import { BookingHoneypot } from '@/components/booking-honeypot'
import { describeChildSeats } from '@/lib/child-seats'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Users,
  Briefcase,
  Check,
  Phone,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Car,
  Compass,
  ArrowLeftRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { site, vehicles, tourList, type VehicleSlug } from '@/lib/site'
import { buildCustomerMessage, buildRoundTripMessage } from '@/lib/whatsapp-message'
import { saveBooking } from '@/lib/booking-memory'
import { formatPickupDate } from '@/lib/booking-time'
import { BookingCountdownPreview } from '@/components/booking-countdown-preview'
import { PickupPointChoice } from '@/components/pickup-point-choice'
import { DirectionSwitch } from '@/components/direction-switch'
import { ReturnRideCard } from '@/components/return-ride-card'
import {
  emptyReturn,
  returnAddresses,
  roundTripIntro,
  roundTripPrice,
  validateRoundTrip,
  type ReturnRide,
  type RoundTrip,
} from '@/lib/round-trip'
import { skiTransfers } from '@/lib/ski-transfers'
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
  transfers as forwardTransfers,
  type PickupPoint,
  type Transfer,
} from '@/lib/transfers'

// One entry per route. The direction is chosen on the details step.
const transfers: Transfer[] = [...forwardTransfers, ...skiTransfers]

const vehicleImages: Record<VehicleSlug, string> = {
  mondeo: '/images/fleet-mondeo.webp',
  kia: '/images/fleet-kia.webp',
  van: '/images/fleet-van.webp',
}

const vehicleOrder: VehicleSlug[] = ['mondeo', 'kia', 'van']

// The photos are landscape and cropped to a square, so the browser draws them almost twice as wide
// as the box. Asking for the box width alone loads a file too small for that, which looks blurred.
const thumbnailSizes = '(min-width: 640px) 160px, 128px'

type ServiceType = 'tour' | 'transfer'

const inputCls =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-gold focus:ring-2 focus:ring-gold/30'

export function BookingFlow({ initialCar }: { initialCar?: VehicleSlug }) {
  const [step, setStep] = useState(initialCar ? 2 : 1)
  const [chosenCar, setChosenCar] = useState<VehicleSlug | null>(initialCar ?? null)
  const [serviceType, setServiceType] = useState<ServiceType>('tour')
  const [tourSlug, setTourSlug] = useState<string | null>(null)
  const [transferSlug, setTransferSlug] = useState<string | null>(null)
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const requestId = useRef<string | null>(null)
  const honeypot = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    pickup: '',
    dropoff: '',
    date: '',
    time: '',
    passengers: '',
    flight: '',
    notes: '',
  })
  const [childAges, setChildAges] = useState<string[]>([])

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const selectedTour = tourSlug ? tourList.find((t) => t.slug === tourSlug) : undefined
  const selectedTransfer = transferSlug ? getTransfer(transferSlug) : undefined
  const car = chosenCar ? vehicles[chosenCar] : undefined
  const [pickupPoint, setPickupPoint] = useState<PickupPoint>('city')
  const [dropoffPoint, setDropoffPoint] = useState<PickupPoint>('city')
  const isTransferBooking = serviceType === 'transfer'
  const showPickupChoice = isTransferBooking && hasPickupPointChoice(selectedTransfer)
  const airportPickup = showPickupChoice && pickupPoint === 'airport'
  const pickupLocked = isTransferBooking && hasLockedAirportPickup(selectedTransfer)
  const showDropoffChoice = isTransferBooking && hasDropoffPointChoice(selectedTransfer)
  const airportDropoff = showDropoffChoice
    ? dropoffPoint === 'airport'
    : isTransferBooking && endsAtSkopjeAirport(selectedTransfer)
  const flightLabel = airportDropoff ? 'Departure flight' : 'Flight number'
  const transferDropoff = showDropoffChoice ? form.dropoff : selectedTransfer?.to ?? form.dropoff

  const [addReturn, setAddReturn] = useState(false)
  const [returnRide, setReturnRide] = useState<ReturnRide>(emptyReturn)
  const returnRequestId = useRef<string | null>(null)
  const reverse = isTransferBooking ? getReverse(selectedTransfer) : undefined
  const returnOption: RoundTrip | null = selectedTransfer && reverse ? { outbound: selectedTransfer, back: reverse } : null
  const roundTrip = addReturn ? returnOption : null
  const tripPrice = roundTrip ? roundTripPrice(roundTrip) : null
  const returnAddress = returnOption
    ? returnAddresses(returnRide, returnOption, { pickup: form.pickup, dropoff: transferDropoff })
    : { pickup: '', dropoff: '' }
  const returnWhen = roundTrip ? formatPickupDate(returnRide.date, returnRide.time) : null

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

  // Fills the address fields for a route. Tours keep whatever the guest already typed.
  function prepareDetails(route?: Transfer) {
    setPickupPoint('city')
    setDropoffPoint('city')
    setReturnRide((prev) => ({ ...prev, pickup: null, dropoff: null }))
    if (!route) return
    setForm((prev) => ({
      ...prev,
      pickup:
        hasPickupPointChoice(route) || route.returnOf
          ? ''
          : hasLockedAirportPickup(route)
            ? SKOPJE_AIRPORT_PICKUP
            : route.from,
      dropoff: hasDropoffPointChoice(route) ? '' : route.to,
    }))
  }

  function chooseDirection(slug: string) {
    setTransferSlug(slug)
    prepareDetails(getTransfer(slug))
  }

  const serviceChosen =
    (serviceType === 'tour' && !!selectedTour) || (serviceType === 'transfer' && !!selectedTransfer)

  function buildMessage(bookingId?: string) {
    const intro = isTransferBooking
      ? `I'd like to book a transfer: ${selectedTransfer?.route ?? ''} (€${selectedTransfer?.price ?? ''}).`
      : `I'd like to book the tour "${selectedTour?.title ?? ''}" (from €${selectedTour?.price ?? ''}, ${selectedTour?.duration ?? ''}).`

    return buildCustomerMessage({
      intro,
      details: [
        ['Date', form.date],
        ['Time', form.time],
        ['Passengers', form.passengers],
        ['Child seats', describeChildSeats(childAges.join(','))],
        ['Pickup', form.pickup],
        ['Drop-off', isTransferBooking ? transferDropoff : ''],
        [flightLabel, isTransferBooking ? form.flight : ''],
        ['Vehicle', car ? `${car.name} (${car.type})` : ''],
        ['Notes', form.notes],
      ],
      name: form.name,
      phone: form.phone,
      bookingId: bookingId || undefined,
    })
  }

  const subjectName =
    serviceType === 'tour' ? selectedTour?.title ?? '' : selectedTransfer?.route ?? ''

  function buildRoundTripText(trip: RoundTrip, ids: { outbound: string; back: string }) {
    const { outbound, back } = trip
    return buildRoundTripMessage({
      intro: roundTripIntro(trip),
      legs: [
        {
          label: 'Outbound',
          title: outbound.route,
          bookingId: ids.outbound,
          details: [
            ['Date', form.date],
            ['Time', form.time],
            ['Pickup', form.pickup],
            ['Drop-off', transferDropoff],
            [flightLabel, form.flight],
          ],
        },
        {
          label: 'Return',
          title: back.route,
          bookingId: ids.back,
          details: [
            ['Date', returnRide.date],
            ['Time', returnRide.time],
            ['Pickup', returnAddress.pickup],
            ['Drop-off', returnAddress.dropoff],
            ['Flight', returnRide.flight],
          ],
        },
      ],
      shared: [
        ['Passengers', form.passengers],
        ['Child seats', describeChildSeats(childAges.join(','))],
        ['Vehicle', car ? `${car.name} (${car.type})` : ''],
        ['Notes', form.notes],
      ],
      name: form.name,
      phone: form.phone,
    })
  }

  async function persistRoundTrip(channel: 'web' | 'whatsapp', trip: RoundTrip) {
    setSubmitError('')
    try {
      const legs = validateRoundTrip({
        trip,
        shared: { ...form, dropoff: transferDropoff, childSeats: childAges.join(',') },
        ride: returnRide,
        addresses: returnAddress,
      })
      // Stable ids make a retry safe: a leg that was already saved is returned, not created twice.
      requestId.current ??= crypto.randomUUID()
      returnRequestId.current ??= crypto.randomUUID()
      const ids = { outbound: requestId.current, back: returnRequestId.current }
      // Open the tab synchronously so mobile browsers don't treat it as a blocked popup.
      if (channel === 'whatsapp') window.open(`${site.whatsapp}?text=${encodeURIComponent(buildRoundTripText(trip, ids))}`, '_blank', 'noopener,noreferrer')
      setSaving(true)
      const common = { channel, car: chosenCar ?? undefined, website: honeypot.current?.value ?? '' }
      await saveBooking(
        { ...legs.outbound, ...common, id: ids.outbound, key: `transfer:${trip.outbound.slug}`, title: trip.outbound.route },
        { celebrate: false },
      )
      await saveBooking({ ...legs.back, ...common, id: ids.back, key: `transfer:${trip.back.slug}`, title: trip.back.route })
      router.replace('/bookings')
    } catch (error) { setSubmitError(error instanceof Error ? error.message : 'Please try again.') }
    finally { setSaving(false) }
  }

  async function persist(channel: 'web' | 'whatsapp') {
    if (saving) return
    if (roundTrip) return persistRoundTrip(channel, roundTrip)
    setSubmitError('')
    try {
      const details = validateBookingDetails({ ...form, childSeats: childAges.join(','), dropoff: isTransferBooking ? transferDropoff : '' })
      requestId.current ??= crypto.randomUUID()
      const id = requestId.current
      // Open the tab synchronously so mobile browsers don't treat it as a blocked popup.
      if (channel === 'whatsapp') window.open(`${site.whatsapp}?text=${encodeURIComponent(buildMessage(id))}`, '_blank', 'noopener,noreferrer')
      setSaving(true)
      const booking = await saveBooking({
        ...details, id, channel,
        key: serviceType === 'tour' ? `tour:${tourSlug}` : `transfer:${transferSlug}`,
        title: subjectName, car: chosenCar ?? undefined,
        website: honeypot.current?.value ?? '',
      })
      router.replace(`/bookings/${booking.id}`)
    } catch (error) { setSubmitError(error instanceof Error ? error.message : 'Please try again.') }
    finally { setSaving(false) }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    void persist('web')
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 md:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to home
      </Link>

      <div className="mt-6">
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          Book a taxi in Skopje
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {initialCar
            ? `Your ${vehicles[initialCar].name} is selected. Choose a tour or transfer, then send us your details.`
            : 'Choose your car, pick a tour or a transfer, and send us the details.'}{' '}
          We&apos;ll confirm availability and your fixed price on WhatsApp within minutes.
        </p>
      </div>

      <BookingCountdownPreview />

      {/* Stepper */}
      {(() => {
        const steps = initialCar
          ? [
              { n: 2, label: 'Tour or transfer' },
              { n: 3, label: 'Your details' },
            ]
          : [
              { n: 1, label: 'Choose your car' },
              { n: 2, label: 'Tour or transfer' },
              { n: 3, label: 'Your details' },
            ]
        const currentIndex = Math.max(
          0,
          steps.findIndex((s) => s.n === step),
        )
        return (
          <nav aria-label="Booking progress" className="mt-8">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
                Step {currentIndex + 1} of {steps.length}
              </p>
              <p className="text-sm font-medium text-foreground sm:hidden">
                {steps[currentIndex].label}
              </p>
            </div>
            <ol className={`mt-3 grid gap-2 ${steps.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {steps.map((s, i) => {
                const active = i === currentIndex
                const done = i < currentIndex
                return (
                  <li key={s.n} aria-current={active ? 'step' : undefined}>
                    <span
                      className={`block h-1.5 rounded-full transition-colors ${
                        active ? 'bg-gold' : done ? 'bg-gold/50' : 'bg-secondary'
                      }`}
                    />
                    <span
                      className={`mt-2 hidden items-center gap-1.5 text-sm sm:flex ${
                        active ? 'font-medium text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {done && <Check className="size-3.5 text-gold" aria-hidden="true" />}
                      {s.label}
                    </span>
                    <span className="sr-only sm:hidden">
                      {s.label}
                      {done ? ' (completed)' : active ? ' (current)' : ''}
                    </span>
                  </li>
                )
              })}
            </ol>
          </nav>
        )
      })()}

      <div className="mt-8">
        {/* STEP 1 — vehicle */}
        {step === 1 && (
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-gold">
              <Car className="size-4" aria-hidden="true" /> Step 1 · Choose your car
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vehicleOrder.map((slug) => {
                const v = vehicles[slug]
                const active = chosenCar === slug
                const soon = slug === 'van'
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => !soon && setChosenCar(slug)}
                    disabled={soon}
                    aria-pressed={active}
                    aria-disabled={soon}
                    className={`overflow-hidden rounded-2xl border text-left transition ${
                      soon
                        ? 'cursor-not-allowed border-border opacity-70'
                        : active
                          ? 'border-gold ring-2 ring-gold/30 luxury-glow'
                          : 'border-border hover:border-gold/50'
                    }`}
                  >
                    <span className="relative block aspect-[16/10] bg-secondary">
                      <Image
                        src={vehicleImages[slug] || '/placeholder.svg'}
                        alt={v.name}
                        fill
                        className={`object-cover ${soon ? 'opacity-40 grayscale' : ''}`}
                      />
                      {soon ? (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold text-muted-foreground ring-1 ring-border backdrop-blur">
                          <Clock className="size-3.5" aria-hidden="true" /> Coming soon
                        </span>
                      ) : (
                        active && (
                          <span className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-gold text-gold-foreground">
                            <Check className="size-4" aria-hidden="true" />
                          </span>
                        )
                      )}
                    </span>
                    <span className="block p-4">
                      <span className="block font-serif text-lg font-semibold text-foreground">
                        {v.name}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium uppercase tracking-wide text-gold">
                        {v.type}
                      </span>
                      <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="size-4 text-gold" aria-hidden="true" /> {v.seats}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="size-4 text-gold" aria-hidden="true" /> {v.luggage}
                        </span>
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="mt-8 flex justify-end">
              <Button
                type="button"
                disabled={!chosenCar}
                onClick={() => setStep(2)}
                className="bg-gold text-gold-foreground hover:bg-gold/90"
              >
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2 — service */}
        {step === 2 && (
          <div>
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              What are you booking?
            </h2>

            <div
              role="group"
              aria-label="Booking type"
              className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-secondary/40 p-1"
            >
              {(
                [
                  { value: 'tour', label: 'Day tour', Icon: Compass },
                  { value: 'transfer', label: 'Transfer', Icon: ArrowLeftRight },
                ] as const
              ).map(({ value, label, Icon }) => {
                const active = serviceType === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setServiceType(value)}
                    aria-pressed={active}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      active
                        ? 'bg-gold text-gold-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {label}
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
              {serviceType === 'tour'
                ? 'Explore North Macedonia with your own private driver. Pick a tour below.'
                : 'Airport or city-to-city, door to door. Pick your route below.'}
            </p>

            {/* Options list */}
            <div className="mt-6 grid grid-cols-1 gap-3">
              {serviceType === 'tour'
                ? tourList.map((tour) => {
                    const active = tourSlug === tour.slug
                    return (
                      <button
                        key={tour.slug}
                        type="button"
                        onClick={() => setTourSlug(tour.slug)}
                        aria-pressed={active}
                        className={`flex w-full min-w-0 items-center gap-4 rounded-2xl border p-3 text-left transition ${
                          active
                            ? 'border-gold bg-gold/10 ring-2 ring-gold/30'
                            : 'border-border hover:border-gold/50'
                        }`}
                      >
                        <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-20">
                          <Image
                            src={tour.image || '/placeholder.svg'}
                            alt={tour.alt}
                            fill
                            className="object-cover"
                            sizes={thumbnailSizes}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-medium uppercase tracking-wide text-gold">
                            {tour.tag}
                          </span>
                          <span className="block line-clamp-2 font-semibold leading-snug text-foreground">
                            {tour.title}
                          </span>
                          <span className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3.5 text-gold" aria-hidden="true" />
                              {tour.duration}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3.5 text-gold" aria-hidden="true" /> from €
                              {tour.price}
                            </span>
                          </span>
                        </span>
                        {active && (
                          <Check className="size-5 shrink-0 text-gold" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })
                : transfers.map((transfer) => {
                    const active =
                      transferSlug === transfer.slug || selectedTransfer?.returnOf === transfer.slug
                    return (
                      <button
                        key={transfer.slug}
                        type="button"
                        onClick={() => setTransferSlug(transfer.slug)}
                        aria-pressed={active}
                        className={`flex w-full min-w-0 items-center gap-4 rounded-2xl border p-3 text-left transition ${
                          active
                            ? 'border-gold bg-gold/10 ring-2 ring-gold/30'
                            : 'border-border hover:border-gold/50'
                        }`}
                      >
                        <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-20">
                          <Image
                            src={transfer.image || '/placeholder.svg'}
                            alt={transfer.alt}
                            fill
                            className="object-cover"
                            sizes={thumbnailSizes}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-medium uppercase tracking-wide text-gold">
                            {transfer.tag}
                          </span>
                          <span className="block line-clamp-2 font-semibold leading-snug text-foreground">
                            {transfer.route}
                          </span>
                          <span className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3.5 text-gold" aria-hidden="true" />
                              {transfer.duration}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3.5 text-gold" aria-hidden="true" /> €{transfer.price} per car
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <ArrowLeftRight className="size-3.5 text-gold" aria-hidden="true" /> Both
                              directions
                            </span>
                          </span>
                        </span>
                        {active && (
                          <Check className="size-5 shrink-0 text-gold" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })}
            </div>

            <div className="mt-8 flex items-center justify-between">
              {initialCar ? (
                <Button asChild variant="outline" className="bg-transparent">
                  <Link href="/fleet">
                    <ArrowLeft className="size-4" aria-hidden="true" /> Back to fleet
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="bg-transparent"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" /> Back
                </Button>
              )}
              <Button
                type="button"
                disabled={!serviceChosen}
                onClick={() => {
                  prepareDetails(isTransferBooking ? selectedTransfer : undefined)
                  setStep(3)
                }}
                className="bg-gold text-gold-foreground hover:bg-gold/90"
              >
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3 — details */}
        {step === 3 && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Summary */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="overflow-hidden rounded-3xl border border-gold/40 bg-card luxury-glow">
                <div className="relative aspect-[16/10] bg-secondary">
                  <Image
                    src={
                      (serviceType === 'tour' ? selectedTour?.image : selectedTransfer?.image) ||
                      '/placeholder.svg'
                    }
                    alt={subjectName}
                    fill
                    className="object-cover"
                    priority
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-gold-foreground">
                    <Check className="size-3.5" aria-hidden="true" />
                    {serviceType === 'tour' ? 'You are booking this tour' : 'You are booking this transfer'}
                  </span>
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">
                    {serviceType === 'tour' ? selectedTour?.tag : selectedTransfer?.tag}
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-foreground">
                    {subjectName}
                  </h2>
                  <dl className="mt-4 grid gap-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Vehicle</dt>
                      <dd className="text-right font-medium text-foreground">{car?.name}</dd>
                    </div>
                    {showPickupChoice && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Pickup from</dt>
                        <dd className="text-right font-medium text-foreground">
                          {pickupPointLabels[pickupPoint]}
                        </dd>
                      </div>
                    )}
                    {showDropoffChoice && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Drop-off at</dt>
                        <dd className="text-right font-medium text-foreground">
                          {dropoffPointLabels[dropoffPoint]}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Duration</dt>
                      <dd className="text-right font-medium text-foreground">
                        {serviceType === 'tour' ? selectedTour?.duration : selectedTransfer?.duration}
                      </dd>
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
                    {roundTrip && tripPrice ? (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Total price</dt>
                        <dd className="text-right font-semibold text-gold">
                          €{tripPrice.total}
                          <span className="block text-xs font-normal text-muted-foreground">
                            2 rides × €{roundTrip.outbound.price}, less €{tripPrice.discount} return discount
                          </span>
                        </dd>
                      </div>
                    ) : (
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">{serviceType === 'tour' ? 'Price from' : 'Fixed price'}</dt>
                        <dd className="text-right font-semibold text-gold">
                          €{serviceType === 'tour' ? selectedTour?.price : selectedTransfer?.price}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="mt-5 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Change tour / transfer
                  </button>
                </div>
              </div>
            </aside>

            {/* Form */}
            <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <>
                  <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-gold">
                    Step {initialCar ? 2 : 3} · Your details
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-foreground md:text-3xl">
                    Book the <span className="text-gold">{subjectName}</span>
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your request is tagged to the <strong className="text-foreground">{car?.name}</strong>{' '}
                    and this {serviceType}, so we always know exactly what you booked and when.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {isTransferBooking && selectedTransfer && (
                      <DirectionSwitch
                        transfer={selectedTransfer}
                        onChange={chooseDirection}
                        className="sm:col-span-2"
                      />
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
                          isTransferBooking && selectedTransfer?.returnOf
                            ? `Pickup address in ${pickupArea(selectedTransfer)}`
                            : serviceType === 'tour'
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
                            isTransferBooking && selectedTransfer?.returnOf
                              ? 'Hotel name or street & number'
                              : serviceType === 'tour'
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
                    {isTransferBooking && selectedTransfer && !showDropoffChoice && (
                      <Field label="Drop-off location">
                        <input
                          readOnly
                          aria-readonly="true"
                          value={selectedTransfer.to}
                          className={`${inputCls} cursor-not-allowed border-border bg-secondary text-muted-foreground`}
                        />
                      </Field>
                    )}
                    <BookingScheduleFields date={form.date} time={form.time} passengers={form.passengers} onChange={(field, value) => setForm(previous => ({ ...previous, [field]: value }))} />
                    {serviceType === 'transfer' && (
                      <Field label={flightLabel}>
                        <input
                          value={form.flight}
                          onChange={update('flight')}
                          maxLength={30}
                          className={inputCls}
                          placeholder={
                            airportDropoff
                              ? 'e.g. W6 4322, so we plan around your departure'
                              : airportPickup
                                ? 'e.g. W6 4321, so we can track your landing'
                                : 'Optional'
                          }
                        />
                      </Field>
                    )}
                    {returnOption && (
                      <ReturnRideCard
                        trip={returnOption}
                        enabled={addReturn}
                        onToggle={setAddReturn}
                        ride={returnRide}
                        addresses={returnAddress}
                        onChange={(field, value) => setReturnRide((prev) => ({ ...prev, [field]: value }))}
                        minDate={form.date}
                        className="sm:col-span-2"
                      />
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
                            serviceType === 'tour'
                              ? 'Preferred language, dietary needs, anything else...'
                              : 'Extra luggage, pushchair, anything else...'
                          }
                        />
                      </Field>
                    </div>

                    <div className="sm:col-span-2 mt-2 flex flex-col gap-3">
                      <BookingHoneypot ref={honeypot} />
                      {submitError && <p role="alert" className="text-sm text-foreground">{submitError}</p>}
                      <Button
                        disabled={saving}
                        aria-busy={saving}
                        type="submit"
                        className="w-full bg-gold text-gold-foreground hover:bg-gold/90"
                      >
                        <MessageCircle className="size-5" aria-hidden="true" />
                        {saving ? 'Saving request…' : roundTrip ? 'Book round trip' : 'Book now'}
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
                </>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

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
