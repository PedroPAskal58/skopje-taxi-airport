import type { RouteStep, Transfer } from '@/lib/transfers'

export type ReturnCopy = {
  slug: string
  tag?: string
  description: string
  about: string[]
  highlights: string[]
  journey: RouteStep[]
  important: string
  goodToKnow: string[]
  seoTitle?: string
  heading?: string
  faqs?: { q: string; a: string }[]
}

const FLIGHT_NOTE = 'Catching a flight? Tell us the departure time and we will plan the pickup around it.'

// Keyed by the forward route's slug. Price, distance, duration and tag come from the forward route.
export const returnCopy: Record<string, ReturnCopy> = {
  'skopje-airport-city': {
    slug: 'skopje-city-airport',
    tag: 'Airport drop-off',
    description:
      'Flying out of Skopje? We pick you up at your hotel or address in the city and drop you at the departures entrance, timed around your flight.',
    about: [
      'The ride to the airport is the one you cannot afford to be late for. Your driver is at your door at the agreed minute, helps with the bags and takes the highway east, straight to the terminal.',
      'Skopje International Airport is about 21 km from Skopje and the drive takes 20 to 30 minutes. Tell us your departure time and we suggest a pickup that gets you to check-in with time to spare, including very early morning flights.',
    ],
    highlights: [
      'Pickup from any hotel, apartment or address in Skopje',
      'Drop-off right at the departures entrance',
      'Pickup time planned around your flight',
      'One fixed price per car, agreed before you travel',
      'Available day and night, every day of the year',
    ],
    journey: [
      { title: 'Pickup — Your address in Skopje', text: 'Driver at your door at the agreed time' },
      { title: 'Out of the city', text: 'East along the highway' },
      { title: 'Drop-off — Skopje Airport', text: 'At the departures entrance, 20–30 min after pickup' },
    ],
    important: 'Send your departure time when booking. For early morning flights, book the evening before at the latest.',
    goodToKnow: [
      'Aim to be at the airport about two hours before departure.',
      'Child seats are free, just mention the age of the child.',
      'Landing in Skopje as well? Book the airport pickup in the same request.',
    ],
    seoTitle: 'Skopje to Skopje Airport Taxi €25 | Fixed Price 24/7',
    heading: 'Skopje to Skopje Airport Taxi',
  },
  'skopje-pristina': {
    slug: 'pristina-skopje',
    description:
      'From Pristina to Skopje or Skopje Airport in about an hour and a half. We collect you at your address or at Pristina Airport and handle the border for you.',
    about: [
      'Many people in Kosovo fly from Skopje because the choice of flights is wider. Instead of a bus to the station and a taxi from there, we pick you up at your door in Pristina and drive you straight to the terminal or to any address in Skopje.',
      'The route runs south on the highway to the Blace crossing and then down into Skopje. Our drivers cross here all the time and will tell you what to have ready, so the stop is short.',
    ],
    highlights: [
      'Pickup from any address in Pristina or at Pristina Airport',
      'Drop-off at Skopje Airport or anywhere in Skopje',
      'Pickup timed around your flight from Skopje',
      'Experienced drivers who cross this border regularly',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Pristina', text: 'At the time you choose' },
      { title: 'South through Kosovo', text: 'Highway toward the border' },
      { title: 'Blace border crossing', text: 'Passport or ID ready' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 1h 30m after departure' },
    ],
    important: 'Bring a valid passport or national ID accepted by North Macedonia. Allow extra time at the border if you have a flight.',
    goodToKnow: [
      'Border waits are longer on weekends and holidays, so leave a margin for flights.',
      'Child seats are free, just mention the age of the child.',
      'Need the ride back to Pristina too? Add it to the same request.',
    ],
    faqs: [
      {
        q: 'Do you speak Albanian? (Taxi Prishtinë Shkup)',
        a: 'Yes, several of our drivers speak Albanian as well as English and Macedonian. You can message us in Albanian on WhatsApp to book a taxi Prishtinë – Shkup or to the airport in Skopje.',
      },
    ],
  },
  'skopje-bitola': {
    slug: 'bitola-skopje',
    description:
      'From Bitola to Skopje or Skopje Airport in about two hours, door to door. No bus station and no change on the way.',
    about: [
      'Bitola has no airport of its own, so most trips abroad start in Skopje. We pick you up at your hotel or home in Bitola and take you directly to the terminal or to any address in the capital.',
      'The road leaves the Pelagonia valley, crosses the hills and joins the highway north to Skopje. It is an easy, pleasant drive, and the driver will stop for coffee if you ask.',
    ],
    highlights: [
      'Pickup from any address in Bitola',
      'Drop-off at Skopje Airport or anywhere in Skopje',
      'Pickup timed around your flight',
      'No border crossing on this route',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Bitola', text: 'At the time that suits you or your flight' },
      { title: 'Out of the Pelagonia valley', text: 'Over the hills toward the highway' },
      { title: 'Coffee break on request', text: 'Halfway stop at a roadside café' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 2 hours after departure' },
    ],
    important: `No border crossing — your usual ID is all you need. ${FLIGHT_NOTE}`,
    goodToKnow: [
      'For early flights, book the evening before at the latest.',
      'Child seats are free, just mention the age of the child.',
      'Coming back to Bitola later? Add the return ride to the same request.',
    ],
  },
  'skopje-ohrid': {
    slug: 'ohrid-skopje',
    tag: 'Domestic',
    description:
      'Heading back from the lake? We pick you up at your hotel in Ohrid and take you to any address in Skopje or straight to Skopje Airport.',
    about: [
      'After a few days by Lake Ohrid, the last thing you want is a long bus journey with a heavy suitcase. We collect you from your door in Ohrid, Struga or St. Naum and drive you back east in comfort.',
      'The road winds through Kichevo, Gostivar and Tetovo before joining the highway into Skopje. If you have a flight, we time the pickup so you reach Skopje Airport with plenty of time to spare.',
    ],
    highlights: [
      'Pickup from any hotel in Ohrid, Struga or St. Naum',
      'Direct drop-off at Skopje Airport for your flight',
      'Photo stops along the mountain road on request',
      'No bus station, no luggage hassle',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your hotel in Ohrid', text: 'At the time that suits you or your flight' },
      { title: 'Over the mountains', text: 'Forest road past Kichevo' },
      { title: 'Past Gostivar and Tetovo', text: 'Onto the highway toward the capital' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 2h 30m after departure' },
    ],
    important: FLIGHT_NOTE,
    goodToKnow: [
      'No border crossing, so your usual ID is enough.',
      'For early flights, book the evening before at the latest.',
      'Child seats are free, just mention the age of the child.',
    ],
  },
  'skopje-sofia': {
    slug: 'sofia-skopje',
    description:
      'Landed at Sofia Airport or finishing a stay in Bulgaria? We collect you in Sofia and drive you to any address in Skopje or to Skopje Airport.',
    about: [
      'Buses from Sofia to Skopje are few and slow, and there is no train. A lot of people fly into Sofia because the fares are cheaper, then need a way across the border. We pick you up at Sofia Airport arrivals or your hotel and take you straight to your door in Skopje.',
      'The road heads west past Kyustendil, crosses at Deve Bair and comes down through Kriva Palanka and Kumanovo into Skopje. It is a quiet, green route, and the driver will stop for coffee or food whenever you want.',
    ],
    highlights: [
      'Pickup at Sofia Airport arrivals or any address in Sofia',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Flight tracked if you are landing in Sofia',
      'Drivers who cross at Deve Bair every week',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Sofia Airport or your hotel', text: 'We track your flight if you are landing' },
      { title: 'West past Kyustendil', text: 'Out of the city and into the hills' },
      { title: 'Deve Bair border crossing', text: 'Passport or ID ready for both sides' },
      { title: 'Drop-off — Your address in Skopje', text: 'About 3h 30m after departure' },
    ],
    important: 'Send your flight number if we are meeting you at Sofia Airport. Bring a passport or ID valid for both countries.',
    goodToKnow: [
      'Flying into Sofia is often cheaper than flying into Skopje.',
      'Weekend and holiday queues at Deve Bair can add 30 minutes or more.',
      'The same car can take you back to Sofia on any later date.',
    ],
    seoTitle: 'Sofia to Skopje Transfer €180 | Private Taxi Sofia–Skopje',
    heading: 'Sofia to Skopje Taxi',
    faqs: [
      {
        q: 'Can you pick me up at Sofia Airport?',
        a: 'Yes. Your driver waits in the arrivals hall at Sofia Airport with a name sign. Send your flight number and we follow any delay.',
      },
    ],
  },
  'skopje-thessaloniki': {
    slug: 'thessaloniki-skopje',
    description:
      'Landed in Thessaloniki or finishing a holiday in Greece? We collect you at the airport, the port or your hotel and drive you to Skopje in about three hours.',
    about: [
      'Thessaloniki Airport has many low-cost flights, so plenty of visitors to North Macedonia arrive there. Public transport north is limited, and a private car takes you from the arrivals hall to your door in Skopje without a single change.',
      'The route follows the highway north to the border at Bogorodica, then runs up the Vardar valley past Gevgelija and Veles into Skopje.',
    ],
    highlights: [
      'Pickup at Thessaloniki Airport, the port or any address in the city',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Flight tracked if you are landing in Thessaloniki',
      'Pickups from Halkidiki on request',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Thessaloniki Airport or your address', text: 'We track your flight if you are landing' },
      { title: 'North on the highway', text: 'Short run to the border' },
      { title: 'Bogorodica border crossing', text: 'Passport or ID ready' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 3h after departure' },
    ],
    important: 'Send your flight number if we are meeting you at Thessaloniki Airport. Summer weekends can bring longer border queues.',
    goodToKnow: [
      'Bring a passport or ID valid for both countries.',
      'Leave plenty of extra time if you are catching a flight in Skopje.',
      'Ask us about pickups from Halkidiki and other Greek destinations.',
    ],
  },
  'skopje-tirana': {
    slug: 'tirana-skopje',
    description:
      'From Tirana or Tirana Airport to Skopje in one private car. We handle the mountain road and the border while you enjoy the view.',
    about: [
      'Public transport between the two capitals is slow and infrequent. With a private car you leave Tirana when it suits you and arrive at your address in Skopje or at Skopje Airport about four and a half hours later.',
      'The road climbs out of Tirana through the mountains, crosses into North Macedonia near Lake Ohrid and continues past Gostivar and Tetovo to Skopje. There are plenty of good places for a break on the way.',
    ],
    highlights: [
      'Pickup from any address in Tirana or at Tirana Airport',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Optional stop by Lake Ohrid on the way',
      'Drivers who know the roads and the border well',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Tirana', text: 'Hotel, address or airport' },
      { title: 'Through the Albanian mountains', text: 'Winding road with wide views' },
      { title: 'Border near Lake Ohrid', text: 'Short passport check' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 4h 30m after departure' },
    ],
    important: 'Bring a passport or ID accepted by North Macedonia. Mountain roads are winding — tell us if you get car sick.',
    goodToKnow: [
      'Send your flight number if we are meeting you at Tirana Airport.',
      'We can also pick you up in Durres or on the Albanian coast on request.',
      'Child seats are free, just mention the age of the child.',
    ],
  },
  'skopje-belgrade': {
    slug: 'belgrade-skopje',
    description:
      'A private car from Belgrade all the way to Skopje, with breaks whenever you want them and one clear price up front.',
    about: [
      'It is a long way between the two capitals, which is exactly why it is worth doing in comfort. We pick you up at your address in Belgrade or at Belgrade Airport and drive you to your door in Skopje or to Skopje Airport.',
      'Almost the whole route is motorway, running south through Serbia past Niš and over the border at Tabanovce, a short drive from Skopje. We plan in regular breaks, and you are free to ask for more at any time.',
    ],
    highlights: [
      'Pickup anywhere in Belgrade or at Belgrade Airport',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Motorway almost the whole way for a smooth ride',
      'Rest and meal stops built into the journey',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Belgrade', text: 'Hotel, address or airport' },
      { title: 'South through Serbia', text: 'Motorway past Niš with a lunch or coffee break' },
      { title: 'Tabanovce border crossing', text: 'Passport or ID ready' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 5h after departure' },
    ],
    important: 'A long ~5-hour ride with regular breaks. Motorway tolls are included in the price.',
    goodToKnow: [
      'Motorway tolls are already included in the price.',
      'Let us know if you want to stop in Niš for a proper meal.',
      'Catching a flight in Skopje? Leave a wide margin for the border.',
    ],
  },
  'skopje-ferizaj': {
    slug: 'ferizaj-skopje',
    description:
      'From Ferizaj to Skopje or Skopje Airport in about an hour. Door to door, with a driver who crosses this border every week.',
    about: [
      'Ferizaj is the closest larger town in Kosovo to Skopje Airport, and many families use it for flights. We pick you up at your address and take you straight to the terminal or to any address in Skopje.',
      'The route goes south on the highway to the Blace crossing and then down into Skopje. With a private car you choose the departure time and skip the bus timetables.',
    ],
    highlights: [
      'Pickup from any address in Ferizaj',
      'Drop-off at Skopje Airport or anywhere in Skopje',
      'Pickup timed around your flight',
      'Experienced drivers who cross this border regularly',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Ferizaj', text: 'At the time you choose' },
      { title: 'South on the highway', text: 'Short stretch to the border' },
      { title: 'Blace border crossing', text: 'Passport or ID ready' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 1 hour after departure' },
    ],
    important: 'Bring a valid passport or national ID accepted by North Macedonia. Allow extra time at the border if you have a flight.',
    goodToKnow: [
      'Border waits can be longer during summer and holidays.',
      'We can also pick you up in Prizren or Pristina on request.',
      'Child seats are free, just mention the age of the child.',
    ],
    faqs: [
      {
        q: 'Can I book a taxi from Ferizaj to Skopje Airport?',
        a: 'Yes. We pick up from any address in Ferizaj and drive you to Skopje Airport or the city for €80 per car. If you are searching for a taxi Ferizaj or taksi Ferizaj to the airport, just message us your pickup time.',
      },
    ],
  },
  'skopje-nis': {
    slug: 'nis-skopje',
    description:
      'Landed at Niš Airport or leaving southern Serbia? A smooth motorway ride south to Skopje or Skopje Airport in about two and a half hours.',
    about: [
      'Niš Airport is served by many budget airlines, and Skopje is close enough to reach by car the same afternoon. We meet you at arrivals or at your address in the city and drive you to your door.',
      'The route is motorway almost all the way, running south through Leskovac and Vranje and crossing into North Macedonia at Tabanovce.',
    ],
    highlights: [
      'Pickup at Niš Airport or anywhere in the city',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Flight tracked if you are landing in Niš',
      'Motorway tolls included',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Niš or Niš Airport', text: 'We track your flight if you are landing' },
      { title: 'Past Leskovac and Vranje', text: 'Motorway through southern Serbia' },
      { title: 'Tabanovce border crossing', text: 'Passport or ID ready' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 2h 30m after departure' },
    ],
    important: 'Send your flight number if we are meeting you at Niš Airport. Bring a passport or ID accepted by North Macedonia.',
    goodToKnow: [
      'Motorway tolls are already included in the price.',
      'Allow extra time at the border if you have a flight in Skopje.',
      'Child seats are free, just mention the age of the child.',
    ],
  },
  'skopje-athens': {
    slug: 'athens-skopje',
    description:
      'From Athens to Skopje in one private car. A long distance made comfortable, with breaks whenever you need them.',
    about: [
      'Getting from Athens to Skopje by public transport means a string of buses and connections. In a private car it becomes a relaxed road trip. We pick you up at your hotel, at the port of Piraeus or at Athens Airport.',
      'The route crosses central Greece, follows the coast near Mount Olympus, passes Thessaloniki and enters North Macedonia at Bogorodica before the final run up the Vardar valley to Skopje.',
    ],
    highlights: [
      'Pickup at Athens Airport, Piraeus port or any address',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Regular rest and meal stops',
      'Wi-Fi and water on board',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Athens', text: 'Early start, heading north' },
      { title: 'Past Olympus and Thessaloniki', text: 'Lunch break along the coast' },
      { title: 'Bogorodica border crossing', text: 'Passport or ID ready' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 7h 30m after departure' },
    ],
    important: 'A full-day journey. Greek motorway tolls are included in the price.',
    goodToKnow: [
      'Book a few days in advance for this long route.',
      'Greek motorway tolls are already included.',
      'Arriving by ferry? Tell us the ferry time so we plan the pickup at Piraeus.',
    ],
  },
  'skopje-podgorica': {
    slug: 'podgorica-skopje',
    description:
      'From Podgorica to Skopje with no connections, and a driver who handles every border along the way.',
    about: [
      'There is no simple direct public transport between Podgorica and Skopje, which makes a private car the easiest way to travel. We pick you up at your address or at Podgorica Airport and take you to your door in Skopje or to Skopje Airport.',
      'The route climbs through the mountains of Montenegro, crosses Kosovo and comes down to Skopje through the Blace crossing. It is one of the most beautiful drives in the region.',
    ],
    highlights: [
      'Pickup anywhere in Podgorica or at the airport',
      'Drop-off anywhere in Skopje or at Skopje Airport',
      'Dramatic mountain scenery',
      'Drivers experienced with all crossings on the route',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: 'Pickup — Your address in Podgorica', text: 'Morning start recommended' },
      { title: 'Through the mountains', text: 'Winding road with stunning views' },
      { title: 'Across Kosovo', text: 'Coffee break, then the Blace crossing' },
      { title: 'Drop-off — Skopje or Skopje Airport', text: 'About 6 hours after departure' },
    ],
    important: 'The route crosses two borders — bring a valid passport.',
    goodToKnow: [
      'A passport is recommended for this route.',
      'Mountain roads are winding, so let us know if you get car sick.',
      'We can also pick you up in Budva or on the coast on request.',
    ],
  },
}

function returnSlug(forwardSlug: string) {
  if (forwardSlug.startsWith('skopje-airport-')) return `${forwardSlug.slice('skopje-airport-'.length)}-skopje-airport`
  return `${forwardSlug.replace(/^skopje-/, '')}-skopje`
}

// Generic text for routes that do not have their own return copy yet. These pages stay out of search results.
export function templatedReturnCopy(
  forward: Pick<Transfer, 'slug' | 'from' | 'to' | 'duration' | 'important'>,
): ReturnCopy {
  const place = forward.to
  const toAirport = forward.from === 'Skopje Airport'
  const destination = toAirport ? 'Skopje Airport' : 'Skopje or Skopje Airport'
  const time = forward.duration.replace('~', '')

  return {
    slug: returnSlug(forward.slug),
    description: `Heading back from ${place}? We pick you up at your hotel or address and drive you to ${
      toAirport ? 'Skopje Airport' : 'any address in Skopje or straight to Skopje Airport'
    }, for the same fixed price as the ride out.`,
    about: [
      `This is the return leg of our ${forward.from} to ${place} transfer. The price, the car and the drive time of about ${time} are the same in both directions.`,
      `Tell us where you are staying in ${place} and when you need to be in Skopje. If you have a flight, give us the departure time and we plan the pickup around it.`,
    ],
    highlights: [
      `Pickup from your hotel or address in ${place}`,
      toAirport ? 'Drop-off at the departures entrance of Skopje Airport' : 'Drop-off at Skopje Airport or any address in Skopje',
      'Pickup timed around your flight',
      'Same fixed price as the ride out',
      'Fixed price for the whole car, not per person',
    ],
    journey: [
      { title: `Pickup — Your address in ${place}`, text: 'At the time that suits you or your flight' },
      { title: 'The drive back', text: `About ${time} on the road, with stops on request` },
      { title: `Drop-off — ${destination}`, text: toAirport ? 'At the departures entrance' : 'At your door or at the departures entrance' },
    ],
    important: toAirport ? FLIGHT_NOTE : `${forward.important} ${FLIGHT_NOTE}`,
    goodToKnow: [
      'For early flights, book the evening before at the latest.',
      'Child seats are free, just mention the age of the child.',
      'Booking both directions? Add the return ride in the booking form and send one request.',
    ],
  }
}
