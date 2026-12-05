import { getTransfer, tours, type TourSlug, type Transfer } from '@/lib/site'
import { isSkiTransfer, skiFromPrice, skiResortCountWord } from '@/lib/ski-transfers'
import { routeGuides } from '@/lib/route-guides'
import type { Guide, GuidePick } from '@/lib/guide-types'

export const GUIDES_PUBLISHED = '2026-11-14'
export const GUIDES_UPDATED = '2026-12-03'

export function guideUpdated(guide: Pick<Guide, 'updated'>) {
  return guide.updated ?? GUIDES_UPDATED
}

export type { Guide, GuideLink, GuideOption, GuidePick, GuideSection, GuideStep } from '@/lib/guide-types'

function tourPick(slug: keyof typeof tours, title: string, text: string): GuidePick {
  const tour = tours[slug]
  return {
    title,
    text,
    meta: `${tour.duration} · €${tour.price} per car`,
    href: `/tours/${tour.slug}`,
    image: tour.image,
    alt: tour.alt,
  }
}

function transferPick(slug: string, title: string, text: string): GuidePick[] {
  const transfer = getTransfer(slug)
  if (!transfer) return []
  return [
    {
      title,
      text,
      meta: `${transfer.duration} each way · €${transfer.price} per car, one way`,
      href: `/transfers/${transfer.slug}`,
      image: transfer.image,
      alt: transfer.alt,
    },
  ]
}

const dayTripFaqsShared = [
  {
    q: 'Are the day trips private?',
    a: 'Yes. The car is only for your group, up to 4 passengers, and the price is per car rather than per person.',
  },
  {
    q: 'Is a tour guide included?',
    a: 'No. These are private driver trips: your driver takes you between the stops and waits while you explore at your own pace. Entrance fees, boat rides and lunch are paid on site.',
  },
]

const topicalGuides: Guide[] = [
  {
    slug: 'best-winter-day-trips-from-skopje',
    kind: 'roundup',
    category: 'Seasonal guide',
    title: 'Best winter day trips from Skopje',
    metaTitle: 'Best Winter Day Trips from Skopje | Fixed Price per Car',
    description:
      'Six winter day trips from Skopje by private car: Matka Canyon, Mavrovo snow, Ohrid without the crowds, Kosovo, Stobi and Heraclea. Fixed prices per car.',
    lede: 'Cold months are a quiet, good-value time to see North Macedonia. These are the trips that work best from December to February, all door to door in a warm car.',
    image: '/images/hero-winter.webp',
    alt: 'Stone church beside a frozen lake with snow-covered mountains behind',
    keywords: [
      'winter day trips from Skopje',
      'best day trips from Skopje in winter',
      'Skopje in winter',
      'things to do in Skopje in winter',
      'Skopje winter tours',
      'Mavrovo day trip from Skopje',
      'Ohrid in winter',
    ],
    facts: [
      { label: 'Season', value: 'Dec – Feb' },
      { label: 'Trips from', value: `€${tours['matka-self-guided'].price} per car` },
      { label: 'Group size', value: 'Up to 4' },
    ],
    summaryTitle: 'In short: our winter picks',
    summary: [
      'Matka Canyon, a short half-day close to the city',
      'Mavrovo, for snow, skiing and the half-submerged church',
      'Ohrid, the UNESCO lake town at its calmest',
      'Pristina and Prizren, two Kosovo cities in one day',
      'Stobi and Heraclea, ancient sites with hardly another visitor',
    ],
    sections: [
      {
        heading: 'Why winter works for day trips from Skopje',
        paragraphs: [
          'From December to February the well-known sights are close to empty and the pace is slower. Old towns, monasteries and archaeological sites that are busy in July can feel like they are yours alone.',
          'A private car takes the weather out of the equation. You are picked up at your door in Skopje, the car is heated, and the driver adjusts timing and stops to the conditions on the day. None of the trips below needs hiking gear.',
        ],
      },
      {
        heading: 'Practical tips for a winter trip',
        paragraphs: [
          'Days are short, so the longer trips to Ohrid and Kosovo start early to make the most of the light. Bring a warm jacket and shoes with grip: open sites and lakefronts are exposed, and Mavrovo is properly cold.',
          'Some seasonal services, such as boats on the lakes, run less often in winter or depend on the weather. The Matka boats leave on demand in daylight, at about 500 denars per person, so a short winter afternoon leaves less time for them. Ask us when you book and we will tell you what is operating.',
          'Winter tyres are compulsory in North Macedonia from 15 November to 15 March, and our cars are fitted for it. Carry some cash in denars for entrance tickets and cafés; Kosovo uses the euro.',
        ],
      },
      {
        heading: 'Going skiing instead?',
        paragraphs: [
          `If the plan is skiing rather than sightseeing, we also run private ski transfers from Skopje and Skopje Airport to ${skiResortCountWord} resorts, from Popova Šapka and Mavrovo close to the city to Bansko, Kopaonik and Jahorina further away. Prices are fixed per car from €${skiFromPrice}, with room planned for your skis and boards.`,
        ],
        link: { href: '/ski-transfers', label: 'See all ski transfers from Skopje' },
      },
    ],
    picksTitle: 'Our top winter day trips from Skopje',
    picks: [
      tourPick(
        'matka-self-guided',
        'Matka Canyon, half a day from the city',
        'Only 25 minutes from Skopje, so it fits even a short winter afternoon. Walk the cliffside path above the green water and warm up in the lakeside café while your driver waits.',
      ),
      ...transferPick(
        'skopje-mavrovo',
        'Mavrovo for snow and skiing',
        'The closest proper winter landscape to Skopje: a frozen lakeshore, the half-submerged Church of St. Nicholas and the ski slopes above the village. Book the ride there and a return for the same day.',
      ),
      tourPick(
        'ohrid',
        'Ohrid without the crowds',
        'The old town, St. John at Kaneo and the lakefront are peaceful in winter, sometimes with snow on the surrounding mountains. A full day with the drive handled both ways.',
      ),
      tourPick(
        'kosovo-pristina-prizren',
        'Kosovo: Pristina and Prizren',
        'Cities are a good choice when it is cold. See the Newborn monument and the National Library in Pristina, then the Ottoman bridge and old streets of Prizren, with plenty of cafés along the way.',
      ),
      tourPick(
        'stobi',
        'Stobi and Heraclea Lyncestis',
        'Two major archaeological sites that are often almost empty in winter. Walk among Roman mosaics and a theatre in crisp air, with a warm lunch stop between them.',
      ),
      tourPick(
        'bigorski-mavrovo-naum',
        'Mavrovo, Bigorski Monastery and St. Naum',
        'The long western loop for anyone who wants mountains, a monastery and the lake in one day. Expect an early start and a late return in the short winter days.',
      ),
    ],
    faqs: [
      {
        q: 'What are the best day trips from Skopje in winter?',
        a: 'Matka Canyon for a short outing, Mavrovo for snow and skiing, Ohrid for a quiet lake town, Pristina and Prizren for two cities in a day, and Stobi with Heraclea for ancient history. All are done by private car.',
      },
      {
        q: 'Is winter a good time to visit North Macedonia?',
        a: 'Yes, if you like quiet sights and do not mind the cold. Places that are crowded in summer are calm, and a private car keeps the travel itself warm and simple.',
      },
      {
        q: 'What happens if it snows on the day?',
        a: 'Your driver follows the forecast and road conditions and adjusts the timing or the route when needed. If a trip is not sensible on the day, we will suggest an alternative.',
      },
      {
        q: 'How much does a winter day trip from Skopje cost?',
        a: `Each trip has one fixed price per car, agreed before you travel. They start at €${tours['matka-self-guided'].price} for Matka Canyon and go up to €${tours['bigorski-mavrovo-naum'].price} for the longest full-day routes.`,
      },
      ...dayTripFaqsShared,
    ],
    cta: {
      href: '/build-trip',
      label: 'Plan a winter day trip',
      price: tours['matka-self-guided'].price,
      priceNote: 'per car, day trips from',
      secondary: { href: '/tours', label: 'See all day tours' },
    },
  },
  {
    slug: 'best-day-trips-from-skopje',
    kind: 'roundup',
    category: 'Travel guide',
    title: 'Best day trips from Skopje',
    metaTitle: 'Best Day Trips from Skopje | Private Driver, Fixed Price',
    updated: '2026-12-04',
    description:
      'The best day trips from Skopje by private car: Matka Canyon, Lake Ohrid, Kosovo, Kokino, Stobi and Mavrovo. Durations and fixed prices per car.',
    lede: 'Skopje sits in the middle of a small country, which makes it an excellent base. These are the day trips our guests book most, from a three-hour escape to a full day at the lake.',
    image: '/images/hero-macedonia.webp',
    alt: 'Dark sedan driving a lakeside mountain road at sunset',
    keywords: [
      'day trips from Skopje',
      'best day trips from Skopje',
      'Skopje day tours',
      'things to do near Skopje',
      'Matka Canyon day trip',
      'Ohrid day trip from Skopje',
      'Kosovo day trip from Skopje',
    ],
    facts: [
      { label: 'Shortest trip', value: tours['matka-self-guided'].duration },
      { label: 'Trips from', value: `€${tours['matka-self-guided'].price} per car` },
      { label: 'Group size', value: 'Up to 4' },
    ],
    summaryTitle: 'In short: the best day trips',
    summary: [
      'Matka Canyon, the easy half-day 25 minutes from the city',
      'Lake Ohrid, the UNESCO old town everyone comes for',
      'Pristina and Prizren, a second country in one day',
      'Kokino, a Bronze Age observatory on a hilltop',
      'Stobi and Heraclea, the great Roman-era sites',
    ],
    sections: [
      {
        heading: 'How to choose a day trip from Skopje',
        paragraphs: [
          'Start with how much time you have. Matka Canyon fits into a morning or afternoon, Kokino takes half a day, and Ohrid, Kosovo and the western loop through Mavrovo are full days with an early start.',
          'Then decide what you want from the day: water and cliffs at Matka, a lake town and Byzantine churches in Ohrid, city life across the border in Kosovo, or quiet ruins at Stobi and Heraclea.',
        ],
      },
      {
        heading: 'How the trips work',
        paragraphs: [
          'Every trip is private. Your driver collects you from your address in Skopje, drives you between the stops, waits while you explore and brings you back. You set the pace and can add coffee or photo stops.',
          'Prices are fixed per car for up to 4 passengers and agreed before you travel. Want a different combination of places? Use the trip builder to put together your own route.',
        ],
        link: { href: '/build-trip', label: 'Build your own trip' },
      },
      {
        heading: 'What you pay on the day',
        paragraphs: [
          'The car and driver are covered by the fixed price. Entrance tickets, boats and lunch are paid on site, mostly in cash denars. At Matka, a boat to Vrelo Cave costs about 500 denars per person, roughly €8, and kayaks rent for about 200 to 500 denars an hour.',
          'Kosovo uses the euro, so the Pristina and Prizren trip needs no exchange if you carry euros. Bring your passport, or a biometric ID card if you are an EU or Schengen citizen. The border at Blace usually takes 10 to 20 minutes and longer on summer weekends.',
        ],
      },
    ],
    picksTitle: 'Our most popular day trips',
    picks: [
      tourPick(
        'matka-self-guided',
        'Matka Canyon',
        'The quickest way out of the city: a boat ride to Vrelo Cave, a cliffside walk to St. Andrew\u2019s Monastery or simply a drink by the water.',
      ),
      tourPick(
        'matka',
        'Vodno, St. Panteleimon and Matka Canyon',
        'The fuller version: the Millennium Cross above Skopje, 12th-century frescoes at St. Panteleimon and then free time in the canyon.',
      ),
      tourPick(
        'ohrid',
        'Lake Ohrid',
        'The UNESCO-listed old town, St. John at Kaneo, Samuel\u2019s Fortress and free time by one of the oldest lakes in Europe.',
      ),
      tourPick(
        'kosovo-pristina-prizren',
        'Kosovo: Pristina and Prizren',
        'Cross the border for the capital\u2019s landmarks and the Ottoman old town of Prizren, with its stone bridge and fortress view.',
      ),
      tourPick(
        'kokino',
        'Kokino megalithic observatory',
        'A 3,800-year-old observatory on a volcanic hilltop about 90 km from Skopje, with wide views over the countryside.',
      ),
      tourPick(
        'stobi',
        'Stobi and Heraclea Lyncestis',
        'Mosaics, basilicas and theatres at two of the most important archaeological sites in the country.',
      ),
      tourPick(
        'bigorski-mavrovo-naum',
        'Mavrovo, Bigorski Monastery and St. Naum',
        'The grand western loop through Mavrovo National Park to the springs of St. Naum on Lake Ohrid.',
      ),
    ],
    faqs: [
      {
        q: 'What is the best day trip from Skopje?',
        a: 'For a short outing, Matka Canyon. For a full day, Lake Ohrid is the trip most visitors choose, followed by Pristina and Prizren in Kosovo.',
      },
      {
        q: 'Can I visit Ohrid as a day trip from Skopje?',
        a: `Yes. The drive is about ${getTransfer('skopje-ohrid')?.duration.replace('~', '') ?? '2h 30m'} each way, so it is a full day of ${tours.ohrid.duration}. The private day trip costs €${tours.ohrid.price} per car.`,
      },
      {
        q: 'How much do day trips from Skopje cost?',
        a: `Between €${tours['matka-self-guided'].price} and €${tours['bigorski-mavrovo-naum'].price} per car depending on distance and duration. The price covers up to 4 passengers.`,
      },
      {
        q: 'Do I need a passport for the Kosovo day trip?',
        a: 'Yes. You cross an international border, so bring a passport or an ID card that Kosovo accepts for your nationality.',
      },
      ...dayTripFaqsShared,
    ],
    cta: {
      href: '/tours',
      label: 'See all day tours',
      price: tours['matka-self-guided'].price,
      priceNote: 'per car, day trips from',
      secondary: { href: '/build-trip', label: 'Build your own trip' },
    },
  },
]

export const PRACTICAL_CATEGORY = 'Practical guide'

const airportTransfer = getTransfer('skopje-airport-city')
const airportPrice = airportTransfer?.price ?? 25

const airportCta: Guide['cta'] = {
  href: '/reserve?transfer=skopje-airport-city',
  label: 'Book an airport transfer',
  price: airportPrice,
  priceNote: 'per car, airport to city',
  secondary: { href: '/prices', label: 'See all prices' },
}

const practicalGuides: Guide[] = [
  {
    slug: 'skopje-airport-bus',
    kind: 'practical',
    category: PRACTICAL_CATEGORY,
    title: 'Skopje Airport bus: fare, stops and timetable',
    metaTitle: 'Skopje Airport Bus: Timetable, Stops, Fare and Tickets',
    description:
      'The Skopje Airport bus costs 199 denars, about €3, and stops at the Holiday Inn and the Central Bus Station. Departures, tickets and when a car is better.',
    lede: 'The airport bus is the cheapest way into Skopje. Here is what it costs, where it stops, how often it runs and how to tell whether it fits your flight.',
    image: '/images/transfer-airport.webp',
    alt: 'Black Ford Mondeo waiting outside the departures entrance of Skopje International Airport at dusk',
    keywords: [
      'Skopje airport bus',
      'Skopje airport bus timetable',
      'Skopje airport bus schedule',
      'Skopje airport bus stop',
      'Skopje airport shuttle bus price',
      'Skopje airport bus to Skopje',
      'Skopje airport to bus station',
      'Skopje to airport bus',
    ],
    facts: [
      { label: 'Fare', value: '199 MKD, about €3' },
      { label: 'Stops', value: '3 in Skopje' },
      { label: 'Departures', value: '7 to 9 a day' },
    ],
    summaryTitle: 'In short',
    summary: [
      'One way costs 199 denars, about €3 per person.',
      'The bus stops at the Holiday Inn, the Central Bus Station and Blvd. Aleksandar Makedonski.',
      'It runs seven to nine times a day, on a timetable set around scheduled flights.',
      'It is the only public transport from the terminal. There is no train and no city bus.',
    ],
    sections: [
      {
        heading: 'How much is the Skopje Airport bus?',
        paragraphs: [
          'A one-way ticket costs 199 denars, about €3 per person. The price is per seat, so a couple pays about €6 and a family of four about €12.',
          'The bus is run by Erak Transporter, the official shuttle between Skopje Airport and the city.',
        ],
      },
      {
        heading: 'Where to buy a ticket',
        paragraphs: [
          'Tickets are sold at the counter in the airport from 08:00 to 20:00. At night you buy the ticket on the bus. You can pay in denars or by card.',
        ],
      },
      {
        heading: 'Where does the airport bus stop?',
        paragraphs: [
          'There are three stops in the city: the Holiday Inn, the Central Bus Station and Blvd. Aleksandar Makedonski.',
          'The Central Bus Station is next to the railway station, and it is where intercity coaches to Ohrid and other towns leave from. The bus takes you to a stop, not to your address, so most visitors still have a walk with their bags or a short city taxi ride at the end.',
        ],
      },
      {
        heading: 'Skopje Airport bus timetable',
        paragraphs: [
          'In winter 2026/27 there are seven to nine departures a day, set around scheduled flights. Daytime buses run two to four hours apart, and nothing leaves the airport between 19:30 and midnight.',
          'The timetable changes with the flight schedule, so check the departures for your day on the Erak Transporter website before you rely on a connection, and again if your flight is delayed.',
        ],
      },
      {
        heading: 'From the city back to the airport',
        paragraphs: [
          'The shuttle also runs from the city to the airport. Check the timetable and the departure stop for your day with Erak Transporter, and leave enough time to check in.',
        ],
      },
      {
        heading: 'When the bus is the right choice',
        paragraphs: [
          'Travelling alone with a small bag, staying near the Holiday Inn or the Central Bus Station, and landing shortly before a departure? Take the bus. Nothing with four wheels beats 199 denars.',
        ],
      },
      {
        heading: 'When a car is the better choice',
        paragraphs: [
          `With a family, heavy luggage, a late landing or an address away from the three stops, a car that waits for you and drives to the door is usually worth the difference. A private transfer costs €${airportPrice} for the whole car, up to 4 passengers, and your driver meets you in the arrivals hall whenever you land.`,
          `The official taxi rank outside the terminal charges a fixed 1,500 denars, about €25, to Skopje. There is no Uber or Bolt in Skopje.`,
        ],
        link: { href: '/why-us', label: 'Compare the bus, a local taxi and a private transfer' },
      },
    ],
    faqs: [
      {
        q: 'Is there a bus from Skopje Airport to Skopje?',
        a: 'Yes. Erak Transporter runs the official airport shuttle for 199 denars one way, about €3. It stops at the Holiday Inn, the Central Bus Station and Blvd. Aleksandar Makedonski.',
      },
      {
        q: 'How often does the Skopje Airport bus run?',
        a: 'Seven to nine times a day in winter 2026/27, on a timetable set around scheduled flights. Check the departures for the day you travel.',
      },
      {
        q: 'Does the airport bus run at night?',
        a: 'There are night departures linked to flights, with tickets sold on the bus. Nothing leaves the airport between 19:30 and midnight, so check the timetable if you land in the evening.',
      },
      {
        q: 'Can I pay for the airport bus by card or in euros?',
        a: 'You can pay in denars or by card. For a ride you can pay for in euros, a private transfer with us is paid in cash in euros, British pounds or US dollars.',
      },
      {
        q: 'How do I get from Skopje Airport to the bus station?',
        a: `The airport bus stops at the Central Bus Station. A private transfer to the bus station costs €${airportPrice} per car, the same as to any address in the city.`,
      },
      {
        q: 'Should I take the airport bus or book a private transfer?',
        a: `Alone, with a small bag and a hotel near one of the stops, take the bus. With a family, heavy luggage, a late landing or an address away from the centre, a car is usually worth the difference. Our price is €${airportPrice} per car, not per person.`,
      },
    ],
    cta: airportCta,
  },
  {
    slug: 'skopje-taxi-fares',
    kind: 'practical',
    category: PRACTICAL_CATEGORY,
    title: 'Are taxis in Skopje safe? Fares and tips for visitors',
    metaTitle: 'Are Taxis in Skopje Safe? Fares and Tips for Visitors',
    description:
      'What a taxi in Skopje should cost, where visitors sometimes pay more than the usual fare at the airport and the bus station, and how to avoid it.',
    lede: 'A licensed taxi on the meter is a cheap and ordinary way to cross Skopje. This guide covers where visitors pay too much, what a fair fare looks like and how to stay on the right side of it.',
    image: '/images/transfer-skopje.webp',
    alt: 'Stone Bridge over the Vardar river in Skopje with the fortress behind',
    keywords: [
      'are taxis safe in Skopje',
      'Skopje taxi fare',
      'Skopje airport taxi fare',
      'Skopje taxi prices',
      'Skopje taxi meter',
      'Skopje taxi tips for visitors',
      'Skopje airport taxi reviews',
    ],
    facts: [
      { label: 'Airport rank', value: '1,500 MKD fixed' },
      { label: 'City meter', value: 'From 50 MKD' },
      { label: 'Uber or Bolt', value: 'Not available' },
    ],
    summaryTitle: 'In short',
    summary: [
      'Use the official rank outside the terminal or a licensed taxi with a roof sign and a visible meter.',
      'Ignore drivers who approach you inside the airport or outside the bus station.',
      'The official airport taxi to Skopje is a fixed 1,500 denars, about €25.',
      'In the city, make sure the meter is running. A 5 km ride comes to roughly €4.',
    ],
    sections: [
      {
        heading: 'Are taxis in Skopje safe?',
        paragraphs: [
          'A licensed city taxi has a roof sign and has to run its meter. Used that way, taxis in Skopje are cheap: the meter starts at 50 to 60 denars and adds 30 to 35 denars per km.',
          'Where visitors lose money is the fare, usually in the first hour after they arrive. The cases below are the ones to know about. None of them needs more than a little preparation to avoid.',
        ],
      },
      {
        heading: 'What a taxi in Skopje should cost',
        paragraphs: [
          'From the airport, the official taxi rank outside the terminal charges a fixed 1,500 denars, about €25, to Skopje.',
          'Inside the city, a 5 km ride across town on the meter comes to roughly €4. Waiting is charged at 420 denars an hour, so traffic, an ATM stop or a hard-to-find address all add to the fare.',
        ],
        link: { href: '/prices', label: 'See our fixed price list' },
      },
      {
        heading: 'The driver who finds you first',
        paragraphs: [
          'Drivers who approach you in the arrivals hall or outside the bus station are not the official rank. They set their own fare, and it is rarely the published one. Walk past them to the rank outside the terminal.',
        ],
      },
      {
        heading: 'No meter, no ceiling',
        paragraphs: [
          'When a driver names a flat price for a ride in the city and leaves the meter off, you have nothing to check it against. Ask for the meter before you get in, and take the next car if the answer is no.',
        ],
      },
      {
        heading: 'A luggage fee at the end',
        paragraphs: [
          'Unofficial drivers sometimes add a fee for luggage after your bags are already in the boot. It is not on any tariff.',
        ],
      },
      {
        heading: 'Paying in euros at the driver’s rate',
        paragraphs: [
          'Street taxis work in cash denars and few take cards. If you only have euros, the driver decides the exchange rate. Take some denars from an ATM for city rides, or use the Wizi app, which lets you pay by card.',
        ],
      },
      {
        heading: 'Long trips agreed at the kerb',
        paragraphs: [
          'Rides to Ohrid, Pristina or Thessaloniki are priced by quote, not by meter. Agreeing that at the kerb, tired and holding luggage, is a weak position to bargain from. Compare the quote with a price published in advance before you say yes.',
        ],
      },
      {
        heading: 'How to pay the normal fare',
        paragraphs: [
          'At the airport, use the official rank outside the terminal. In the city, use a licensed taxi with a roof sign and a visible meter, and agree that the meter will run. Carry denars for short rides.',
          'Or book ahead, so the price is settled before you land. That is what we do: the price is confirmed in writing, your driver waits in arrivals with your name on a sign, and you pay in euros, pounds or dollars at the end of the ride.',
        ],
        link: { href: '/why-us', label: 'How a private transfer compares with a local taxi' },
      },
      {
        heading: 'When a local taxi is the right choice',
        paragraphs: [
          'For short rides inside Skopje, a licensed taxi on the meter costs a few euros and you do not need us. Travelling alone and light from the airport, the bus costs 199 denars, about €3.',
        ],
        link: { href: '/guides/skopje-airport-bus', label: 'Read the Skopje Airport bus guide' },
      },
    ],
    faqs: [
      {
        q: 'Are taxis safe in Skopje?',
        a: 'Licensed taxis with a roof sign and a running meter are a cheap way to get around the city. Visitors sometimes pay more than the usual fare with drivers who approach them at the airport or the bus station and name their own price.',
      },
      {
        q: 'How do I make sure I pay the normal taxi fare in Skopje?',
        a: 'Use the official rank outside the terminal or a licensed city taxi with a visible meter, agree that the meter will run, and ignore drivers who approach you inside the airport or the bus station. Or book ahead, so the price is settled before you land.',
      },
      {
        q: 'How much should a taxi from Skopje Airport to the city cost?',
        a: `The official airport taxi charges a fixed 1,500 denars, about €25, to Skopje. Our pre-booked price is €${airportPrice} per car to any address in Skopje.`,
      },
      {
        q: 'Do Skopje taxis use a meter?',
        a: 'A licensed city taxi has to run its meter. The meter starts at 50 to 60 denars and adds 30 to 35 denars per km, so a 5 km ride comes to roughly €4.',
      },
      {
        q: 'Is there Uber or Bolt in Skopje?',
        a: 'No. Uber and Bolt do not operate in Skopje or anywhere in North Macedonia.',
      },
      {
        q: 'Can I pay a taxi in Skopje by card or in euros?',
        a: 'Most street taxis take cash in denars only, and some accept euros at their own rate. We take cash in euros, pounds or dollars, or crypto. We do not take cards.',
      },
    ],
    cta: airportCta,
  },
]

export const guides: Guide[] = [
  ...routeGuides,
  ...topicalGuides,
  ...practicalGuides,
]

export function getGuide(slug: string) {
  return guides.find((guide) => guide.slug === slug)
}

const WINTER_GUIDE = 'best-winter-day-trips-from-skopje'
const DAY_TRIPS_GUIDE = 'best-day-trips-from-skopje'
const OHRID_GUIDE = 'skopje-to-ohrid'
const PRISTINA_GUIDE = 'skopje-to-pristina'

const tourGuides: Record<TourSlug, string> = {
  matka: DAY_TRIPS_GUIDE,
  stobi: DAY_TRIPS_GUIDE,
  kokino: DAY_TRIPS_GUIDE,
  ohrid: OHRID_GUIDE,
  'matka-village-panteleimon': DAY_TRIPS_GUIDE,
  'matka-self-guided': DAY_TRIPS_GUIDE,
  'kosovo-pristina-prizren': PRISTINA_GUIDE,
  'bigorski-mavrovo-naum': DAY_TRIPS_GUIDE,
  'tetovo-ohrid-bitola': OHRID_GUIDE,
  'tetovo-ohrid-naum': OHRID_GUIDE,
}

const MATKA_GUIDE = 'skopje-airport-to-matka-canyon'
const BITOLA_GUIDE = 'skopje-to-bitola'

const extraTourGuides: Partial<Record<TourSlug, string>> = {
  matka: MATKA_GUIDE,
  'matka-village-panteleimon': MATKA_GUIDE,
  'matka-self-guided': MATKA_GUIDE,
  stobi: BITOLA_GUIDE,
  'tetovo-ohrid-bitola': BITOLA_GUIDE,
}

export function getGuidesForTour(tour: { slug: TourSlug }) {
  return [tourGuides[tour.slug], extraTourGuides[tour.slug]].flatMap((slug) => {
    const guide = slug ? getGuide(slug) : undefined
    return guide ? [guide] : []
  })
}

// A ride back to Skopje has no guide of its own, so it shares the one written for the way out.
export function getGuideForTransfer(transfer: Pick<Transfer, 'slug' | 'tag' | 'returnOf'>) {
  if (isSkiTransfer(transfer)) return getGuide(WINTER_GUIDE)
  return (
    guides.find((guide) => guide.transferSlug === transfer.slug) ??
    (transfer.returnOf ? guides.find((guide) => guide.transferSlug === transfer.returnOf) : undefined)
  )
}

export function relatedGuides(guide: Guide, count = 3) {
  const others = guides.filter((other) => other.slug !== guide.slug)
  const sameKind = others.filter((other) => Boolean(other.transferSlug) === Boolean(guide.transferSlug))
  const start = sameKind.findIndex((other) => other.slug > guide.slug)
  const rotated = [...sameKind.slice(Math.max(start, 0)), ...sameKind.slice(0, Math.max(start, 0))]
  return [...rotated, ...others.filter((other) => !sameKind.includes(other))].slice(0, count)
}
