import { getTransfer, tours } from '@/lib/site'
import { fitTitle } from '@/lib/seo'
import type { Guide, GuideLink } from '@/lib/guide-types'

const CHECKED_NOTE =
  'Fares and timetables were checked in December 2026 and change with the season, so confirm them with the operator or the station before relying on a connection.'
const EU_ID_NOTE = 'Citizens of EU countries can enter with a biometric national ID card. Everyone else needs a passport.'
const KOSOVO_ID_NOTE =
  'Citizens of EU and Schengen countries can enter Kosovo with a biometric national ID card. Everyone else needs a passport.'
const EES_NOTE =
  'This is an external Schengen border. Under the EU Entry/Exit System, travellers without an EU passport have their photo and fingerprints registered the first time they cross, which can add time. A separate ETIAS travel authorisation is being introduced for visa-exempt visitors, so check the official EU travel site before you go.'
const PAYMENT_NOTE =
  'You pay the driver at the end of the ride, in cash (euros, British pounds or US dollars) or in crypto. We do not take cards.'

type RouteFacts = {
  price: number
  share: number
  km: string
  time: string
  transfer: GuideLink
}

type RouteCopy = Pick<Guide, 'slug' | 'title' | 'lede' | 'summaryTitle' | 'summary' | 'sections' | 'faqs' | 'updated'> & {
  metaTitle?: string
  crossesBorder?: boolean
}

function route(transferSlug: string, write: (t: RouteFacts) => RouteCopy): Guide[] {
  const transfer = getTransfer(transferSlug)
  if (!transfer) return []

  const { from, to, price, distance, duration } = transfer
  const { metaTitle, crossesBorder, ...copy } = write({
    price,
    share: Math.round(price / 4),
    km: distance.replace('~', ''),
    time: duration.replace('~', ''),
    transfer: { href: `/transfers/${transfer.slug}`, label: `${from} to ${to} transfer: price and details` },
  })

  return [
    {
      ...copy,
      kind: 'route',
      category: 'Route guide',
      metaTitle:
        metaTitle ??
        fitTitle(
          `How to Get from ${from} to ${to} | Taxi €${price}, Time & Tips`,
          `${from} to ${to}: How to Get There, Taxi €${price}`,
          `${from} to ${to}: Taxi €${price} & Travel Time`,
        ),
      description: `${from} to ${to} is ${distance} and takes ${duration} by car. A private taxi costs €${price} per car, not per person. Route, ${crossesBorder ? 'border' : 'pickup'} and booking tips.`,
      image: transfer.image,
      alt: transfer.alt,
      keywords: [
        `${from} to ${to}`,
        `how to get from ${from} to ${to}`,
        `${from} to ${to} taxi`,
        `${from} to ${to} distance`,
        `${from} to ${to} bus or taxi`,
        `${from} ${to} taxi price`,
        `${from} to ${to} by car`,
      ],
      facts: [
        { label: 'Distance', value: distance },
        { label: 'Travel time', value: duration },
        { label: 'Taxi price', value: `€${price} per car` },
      ],
      cta: {
        href: `/reserve?transfer=${transfer.slug}`,
        label: 'Book this transfer',
        price,
        priceNote: 'per car, one way',
        secondary: { href: `/transfers/${transfer.slug}`, label: 'Transfer details' },
      },
      transferSlug: transfer.slug,
      crossesBorder,
    },
  ]
}

export const routeGuides: Guide[] = [
  ...route('skopje-airport-city', (t) => ({
    slug: 'skopje-airport-to-city-centre',
    title: 'Skopje Airport to Skopje: Bus, Taxi or Transfer?',
    metaTitle: 'Skopje Airport to Skopje: Bus, Taxi & Transfer Prices',
    lede: `Skopje Airport is ${t.km} east of town. There is no train, no city bus and no Uber, which leaves three ways in: the shuttle bus, the taxi rank outside the terminal, or a car booked before you fly.`,
    summaryTitle: 'Before you land',
    summary: [
      'The shuttle bus costs 199 denars a seat, about €3, and runs seven to nine times a day.',
      'The official taxi rank charges a fixed 1,500 denars, about €25.',
      `A car booked with us is €${t.price} for up to 4 people, with the driver waiting in arrivals.`,
      'Uber and Bolt do not operate anywhere in North Macedonia.',
    ],
    sections: [
      {
        heading: 'What each option costs',
        options: [
          {
            name: 'Airport shuttle bus',
            cost: '199 MKD, about €3 per person',
            time: 'Seven to nine departures a day',
            note: 'Run by Erak Transporter. It stops at the Holiday Inn, the Central Bus Station and Blvd. Aleksandar Makedonski, not at your hotel.',
          },
          {
            name: 'Official taxi rank',
            cost: '1,500 MKD, about €25 per car',
            time: 'Outside the terminal',
            note: 'A fixed fare to Skopje. City taxis expect denars, so have some ready.',
          },
          {
            name: 'Pre-booked transfer',
            cost: `€${t.price} per car`,
            time: `${t.time}, door to door`,
            note: 'Your driver waits in the arrivals hall with your name on a sign and follows your flight. Paid in euros, pounds or dollars.',
          },
        ],
        footnote: CHECKED_NOTE,
      },
      {
        heading: 'Bus or car?',
        paragraphs: [
          `The bus is priced per seat and a car per vehicle, and that settles most cases. One person pays about €3 on the bus against €${t.price} for a car. Four people pay about €12 between them on the bus, and at that point the gap is small enough that most groups take the car to the door.`,
          'The bus also keeps its own hours. It leaves when the timetable says and lets you off at one of three stops. If your hotel is near the Holiday Inn or the Central Bus Station and you travel light, take it. If you land late, have children or heavy bags, or are staying somewhere else, a car is the easier answer.',
        ],
        link: { href: '/guides/skopje-airport-bus', label: 'Stops, tickets and timetable for the airport bus' },
      },
      {
        heading: 'The rank, and the drivers who are not the rank',
        paragraphs: [
          'The official rank is outside the terminal and charges the fixed 1,500 denars. Drivers who approach you inside the arrivals hall are not the rank. They set their own fare, and it is rarely the published one. Walk past them.',
        ],
        link: { href: '/guides/skopje-taxi-fares', label: 'What a taxi in Skopje should cost' },
      },
      {
        heading: 'How it goes if you book with us',
        steps: [
          {
            title: 'When you book',
            text: 'Send us your flight number. We follow the flight and move the pickup if it lands early or late.',
          },
          {
            title: 'In the arrivals hall',
            text: 'Your driver stands just past the exit doors with your name on a sign. Waiting is free for 60 minutes after landing.',
          },
          {
            title: 'On the road',
            meta: t.time,
            text: 'The airport lies east of the city and the whole ride is on the highway, so the time stays predictable outside rush hour.',
          },
          {
            title: 'At your door',
            text: 'We go to any address in Skopje. Around the Old Bazaar and the Stone Bridge some streets are pedestrian, so the driver stops at the closest point a car can reach and helps with your bags.',
          },
        ],
        after: [PAYMENT_NOTE],
        link: t.transfer,
      },
      {
        heading: 'Denars or euros?',
        paragraphs: [
          'The local currency is the Macedonian denar (MKD). The bus takes denars or a card. City taxis and small shops expect denars in cash, so take some from an ATM if you plan to use them.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje Airport to Skopje?',
        a: `The official rank charges a fixed 1,500 denars, about €25. A transfer booked with us is €${t.price} per car for up to 4 passengers.`,
      },
      {
        q: 'How far is Skopje Airport from Skopje?',
        a: `About ${t.km} by road. The ride takes ${t.time} on the highway.`,
      },
      {
        q: 'Where do I meet the driver at Skopje Airport?',
        a: 'Inside the arrivals hall, just past the exit doors. Your driver holds a sign with your name on it.',
      },
      {
        q: 'What happens if my flight is delayed?',
        a: 'Send us your flight number when you book. We track the flight and adjust the pickup automatically, and 60 minutes of free waiting after landing is included.',
      },
      {
        q: 'Is there Uber at Skopje Airport?',
        a: 'No. Uber and Bolt do not operate in Skopje or anywhere in North Macedonia, so a pre-booked transfer is the closest thing to an app ride.',
      },
    ],
  })),

  ...route('skopje-pristina', (t) => ({
    slug: 'skopje-to-pristina',
    crossesBorder: true,
    title: 'Skopje to Pristina: the road, the Blace border and the price',
    lede: `Pristina is about ${t.km} north of Skopje, closer than most visitors expect. The drive itself is short. What you plan around is the border at Blace.`,
    summaryTitle: 'What to know',
    summary: [
      `About ${t.km} and ${t.time} by car, plus the stop at the border.`,
      `€${t.price} for the whole car with us, or roughly €7 to €13 a seat on the bus.`,
      'Blace usually takes 10 to 20 minutes. In July and August it can take one to two hours.',
      'Kosovo uses the euro and keeps the same time as Skopje.',
    ],
    sections: [
      {
        heading: 'The drive, stage by stage',
        steps: [
          {
            title: 'Skopje to Blace',
            meta: 'About 30 minutes',
            text: 'North out of the city to the border. A new motorway is being built on this stretch. The existing road stays open, but roadworks can slow you down.',
          },
          {
            title: 'The border',
            meta: 'Usually 10 to 20 minutes',
            text: 'Blace on the Macedonian side, Hani i Elezit on the Kosovo side. It is open 24 hours a day and you stay in the car while documents are checked.',
          },
          {
            title: 'Hani i Elezit to Pristina',
            text: 'Highway through southern Kosovo, straight to the capital.',
          },
        ],
      },
      {
        heading: 'How long to allow for Blace',
        paragraphs: [
          'Under normal conditions the stop takes 10 to 20 minutes. Summer weekends often bring 30 to 45 minutes. In July and August, when families living abroad drive home, queues of one to two hours are possible.',
          'If you are flying out of Pristina Airport in those months, give us the flight time and we will set the pickup with the queue in mind.',
          KOSOVO_ID_NOTE,
        ],
      },
      {
        heading: 'Bus or private car',
        options: [
          {
            name: 'Bus',
            cost: '€7 to €13 per person',
            time: 'About 2 hours, plus the border',
            note: 'Around 20 departures a day from the Skopje Central Bus Station, run by several companies. Tickets are easiest to buy at the station counter.',
          },
          {
            name: 'Private car',
            cost: `€${t.price} per car`,
            time: `${t.time}, plus the border`,
            note: `Up to 4 passengers, so about €${t.share} each when the car is full. It leaves from your address at the time you choose.`,
          },
        ],
        after: [
          'The bus is the cheap way to do this, and there are plenty of them. What it costs you is the trip to the station in Skopje and the trip from the station in Pristina. With luggage, a flight to catch or a late arrival, that is where the car earns its price.',
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'In Pristina',
        paragraphs: [
          'We drop you at any address in the city, including the hotels around Mother Teresa Boulevard, or at Pristina Airport.',
          'If you would rather see the city and come back the same day, our Kosovo day trip pairs Pristina with the old town of Prizren.',
        ],
        link: { href: `/tours/${tours['kosovo-pristina-prizren'].slug}`, label: 'Pristina and Prizren in one day' },
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Pristina?',
        a: `€${t.price} one way for the whole car, up to 4 passengers. The price is fixed and confirmed before you travel.`,
      },
      {
        q: 'How long is the drive from Skopje to Pristina?',
        a: `About ${t.time} for ${t.km}, plus the wait at the Blace border.`,
      },
      {
        q: 'Do I need a passport to travel from Skopje to Pristina?',
        a: 'Yes, you cross an international border. Bring a valid passport, or a national ID card if Kosovo accepts one for your nationality.',
      },
      {
        q: 'Can you drop me at Pristina Airport?',
        a: 'Yes. Drop-off anywhere in Pristina is included, and that covers Pristina Airport. Tell us your departure time so we can plan the pickup around the border.',
      },
      {
        q: 'Can I book a return trip from Pristina to Skopje?',
        a: 'Yes. Return trips can be booked for the same day or any later date.',
      },
    ],
  })),

  ...route('skopje-ferizaj', (t) => ({
    slug: 'skopje-to-ferizaj',
    crossesBorder: true,
    title: 'Skopje to Ferizaj: the shortest trip into Kosovo',
    lede: `Ferizaj is the first larger town after the Kosovo border, about ${t.time} from Skopje. On a quiet day the border is the longest stop of the trip.`,
    summaryTitle: 'At a glance',
    summary: [
      `About ${t.km} and ${t.time} by car.`,
      `€${t.price} per car, about €${t.share} each for four.`,
      'One border, at Blace, half an hour out of Skopje.',
      'Kosovo uses the euro. No clock change.',
    ],
    sections: [
      {
        heading: 'An hour, half of it before the border',
        paragraphs: [
          'You drive north to Blace, cross, and continue a short way along the Kosovo highway. That is the whole route.',
        ],
      },
      {
        heading: 'At Blace',
        paragraphs: [
          'The post is open 24 hours a day and you stay in the car while documents are checked. The stop usually takes 10 to 20 minutes, with 30 to 45 minutes common on summer weekends and longer queues in July and August.',
          KOSOVO_ID_NOTE,
        ],
      },
      {
        heading: 'Is the bus worth it for a trip this short?',
        paragraphs: [
          'Around 20 buses a day run from Skopje toward Pristina, and many can set passengers down at Ferizaj, about an hour into the trip. Confirm the stop when you buy the ticket. Fares on that line are roughly €7 to €13.',
          'The trouble is that on a journey this short, most of your time goes on getting to the station in Skopje and from the stop in Ferizaj to wherever you are going. The car picks you up at one address and leaves you at the other.',
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'Going further into Kosovo',
        paragraphs: [
          'We take you to any address in Ferizaj or the area around it. If you are continuing to Pristina or Prizren afterwards, ask and we will quote that leg at a fixed price too.',
        ],
        link: { href: '/guides/skopje-to-pristina', label: 'Read the Skopje to Pristina guide' },
      },
    ],
    faqs: [
      {
        q: 'How much does a taxi from Skopje to Ferizaj cost?',
        a: `€${t.price} one way for the car, with room for up to 4 passengers.`,
      },
      {
        q: 'Which border crossing is used between Skopje and Ferizaj?',
        a: 'The Blace crossing, the main border post between North Macedonia and Kosovo.',
      },
      {
        q: 'What documents do I need for Kosovo?',
        a: 'A valid passport, or a national ID card if Kosovo accepts one for your nationality.',
      },
      {
        q: 'Do I need to change money for Ferizaj?',
        a: 'Not if you carry euros. Kosovo uses the euro.',
      },
    ],
  })),

  ...route('skopje-ohrid', (t) => ({
    slug: 'skopje-to-ohrid',
    title: 'Skopje to Ohrid: bus or car, and the road over the mountains',
    lede: `Almost every visitor to North Macedonia makes the trip to Lake Ohrid. It is about ${t.km} from Skopje with no border on the way. The first half follows the valley and the second half crosses the mountains.`,
    summaryTitle: 'The trip in four lines',
    summary: [
      `About ${t.km} and ${t.time} by car, hotel to hotel.`,
      'The bus takes 3 to 3.5 hours and costs about €14 to €16.',
      `A private car is €${t.price}, about €${t.share} each for four.`,
      'Expect roadworks on the mountain stretch until the new motorway is finished.',
    ],
    sections: [
      {
        heading: 'The road',
        steps: [
          {
            title: 'Skopje to Gostivar',
            meta: 'Motorway',
            text: 'West along the valley, past Tetovo. There are four toll booths on this part.',
          },
          {
            title: 'Over the mountains near Kichevo',
            meta: 'Curves',
            text: 'The road climbs through forest and winds over the pass. Tell your driver if you would like a break or a stop for photos.',
          },
          {
            title: 'Down to the lake',
            meta: 'Roadworks',
            text: 'A new motorway between Kichevo and Ohrid is being built. Some sections are open and the rest is due in 2027, so parts of this stretch are slow for now.',
          },
        ],
      },
      {
        heading: 'Bus or car',
        options: [
          {
            name: 'Bus',
            cost: '850 to 980 MKD, about €14 to €16',
            time: '3 to 3.5 hours',
            note: 'Galeb and Klasik Kompani run the route, with departures from about 06:00 to 19:30. The Ohrid bus station is about 2 km from the old town.',
          },
          {
            name: 'Private car',
            cost: `€${t.price} per car`,
            time: t.time,
            note: 'From your address in Skopje to your hotel in Ohrid, for up to 4 passengers.',
          },
        ],
        after: [
          'The bus is fine if you are on your own and not in a hurry. In summer and at weekends, buy the ticket at the station counter ahead of time. Keep in mind that it leaves you 2 km short of the old town, so the trip ends with a walk or a local taxi.',
          `Split four ways the car comes to about €${t.share} a head against €14 to €16 on the bus, and it saves the taxi at each end.`,
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'Day trip or overnight?',
        paragraphs: [
          `You can see Ohrid in a day. It is a long one, about ${t.time} each way. Our Ohrid day trip is priced for the return journey with the waiting time included, and gives you free time in the old town and at the Church of St. John at Kaneo.`,
        ],
        link: { href: `/tours/${tours.ohrid.slug}`, label: 'See the Ohrid day trip' },
      },
      {
        heading: 'Once you are there',
        paragraphs: [
          'We drop you at your hotel in Ohrid, or carry on to Struga or St. Naum if you ask.',
          'Everything in Ohrid is paid in denars. Lakefront restaurants usually take cards. Boats and small kiosks prefer cash.',
        ],
      },
      {
        heading: 'When to book',
        paragraphs: [
          'The lake is busiest in July and August, so book as early as you can for those months. For the rest of the year a day or two ahead is usually enough.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Ohrid?',
        a: `€${t.price} one way for the car, up to 4 passengers. That is about €${t.share} each when four travel together.`,
      },
      {
        q: 'Can I visit Ohrid from Skopje in one day?',
        a: `Yes. It is a long but comfortable day by private car, about ${t.time} each way. Our Ohrid day trip is priced for the return journey with waiting time included.`,
      },
      {
        q: 'Is the road from Skopje to Ohrid winding?',
        a: 'The first half follows the valley. The second half crosses the mountains and has curves. Tell your driver if you would like a break along the way.',
      },
      {
        q: 'Where does the bus from Skopje arrive in Ohrid?',
        a: 'At the Ohrid bus station, about 2 km from the old town. From there it is a walk or a local taxi.',
      },
    ],
  })),

  ...route('ohrid-skopje', (t) => ({
    slug: 'ohrid-to-skopje',
    title: 'Ohrid to Skopje: getting back, and timing it for a flight',
    lede: 'The road back from the lake is the one you came on. What changes is the clock, especially when there is a flight at the other end.',
    summaryTitle: 'For the day you leave',
    summary: [
      `Ohrid to Skopje is about ${t.km}, ${t.time} by car.`,
      'For a flight, leave Ohrid about five hours before departure.',
      'The bus ends at the Skopje Central Bus Station, not at the airport.',
      `€${t.price} per car, to any address in Skopje or straight to the airport.`,
    ],
    sections: [
      {
        heading: 'If you have a flight',
        paragraphs: [
          `Plan to leave Ohrid about five hours before departure. The drive is about ${t.time}, which leaves two hours at the airport and a margin for the road.`,
          'The margin matters. A new motorway between Ohrid and Kichevo is being built, with the remaining sections due in 2027, and roadworks on the mountain stretch can add time.',
        ],
        note: {
          title: 'Early flights',
          text: 'Tell us your departure time and we work the pickup back from it, including for very early morning flights.',
        },
      },
      {
        heading: 'The road back',
        paragraphs: [
          'From the lake the road climbs through the mountains to Kichevo, then follows the valley past Gostivar and Tetovo before joining the highway into Skopje.',
        ],
      },
      {
        heading: 'Why the bus is awkward with a suitcase',
        paragraphs: [
          'Galeb and Klasik Kompani run buses from Ohrid to Skopje through the day. The ride takes 3 to 3.5 hours and costs roughly 850 to 980 denars, about €14 to €16.',
          'The catch is at both ends. The Ohrid bus station is about 2 km from the old town, and the bus finishes at the Skopje Central Bus Station. If you are flying, that means a taxi to the station in Ohrid and another from the station in Skopje to the airport.',
        ],
        footnote: CHECKED_NOTE,
      },
      {
        heading: 'Where we pick up and drop off',
        list: [
          'Pickup from hotels in Ohrid, Struga and St. Naum.',
          'Drop-off at any address in Skopje.',
          'Drop-off at Skopje Airport, timed to your flight.',
        ],
        link: t.transfer,
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Ohrid to Skopje?',
        a: `€${t.price} one way for the car, with room for up to 4 passengers.`,
      },
      {
        q: 'Can you take me from Ohrid directly to Skopje Airport?',
        a: 'Yes. Drop-off at Skopje Airport is included, and we plan the pickup time around your flight.',
      },
      {
        q: 'How early should I leave Ohrid for a flight from Skopje?',
        a: `About five hours before departure. The drive takes about ${t.time} and that leaves two hours at the airport.`,
      },
      {
        q: 'Do you pick up from Struga or St. Naum?',
        a: 'Yes. We collect from hotels in Ohrid, Struga and St. Naum.',
      },
    ],
  })),

  ...route('skopje-bitola', (t) => ({
    slug: 'skopje-to-bitola',
    title: 'Skopje to Bitola: train, bus or car',
    lede: 'You can get from Skopje to Bitola by train for about €5, by bus for about €12, or by car in roughly half the time. The whole route stays inside North Macedonia, so there is no border to think about.',
    summaryTitle: 'Three ways to Bitola',
    summary: [
      'Train: three a day, about 3h 25m, 314 denars.',
      'Bus: through the day, 3 to 3.5 hours, 700 to 780 denars.',
      `Car: ${t.time} door to door, €${t.price} for up to 4 people.`,
    ],
    sections: [
      {
        heading: 'Train, bus and car compared',
        options: [
          {
            name: 'Train',
            cost: '314 MKD, about €5',
            time: 'About 3h 25m, three a day',
            note: 'The cheapest way to make the trip and the slowest. Tickets are sold only at the station.',
          },
          {
            name: 'Bus',
            cost: '700 to 780 MKD, about €11 to €13',
            time: '3 to 3.5 hours',
            note: 'Runs through the day and ends at the bus station in Bitola.',
          },
          {
            name: 'Private car',
            cost: `€${t.price} per car`,
            time: t.time,
            note: `About €${t.share} each for four. No changes, and drop-off at your address.`,
          },
        ],
        after: [
          'The train suits travellers with time and little luggage. If you have neither, take the car.',
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'The road south',
        paragraphs: [
          `By car it is about ${t.km}. You follow the highway south, then cross the hills into the Pelagonia valley. Mount Pelister rises behind the city as you arrive. Ask for a coffee stop whenever you want one.`,
        ],
      },
      {
        heading: 'A few hours in Bitola',
        paragraphs: [
          'Shirok Sokak, the pedestrian main street, is where the town goes for coffee.',
          'The ruins of Heraclea Lyncestis are about 2 km south of the centre, close enough to add to the day. Bring denars in cash for the entrance ticket. If you want to stop there on the way in, mention it when you book. It is a small extra fee.',
          'Bitola is also a good base for Pelister National Park and Prespa Lake.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is there a train from Skopje to Bitola?',
        a: 'Yes. It runs three times a day, takes about 3h 25m and costs 314 denars one way, about €5. Tickets are sold only at the station.',
      },
      {
        q: 'How much is a taxi from Skopje to Bitola?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'Is there a border between Skopje and Bitola?',
        a: 'No. The route stays inside North Macedonia, so your usual ID is all you need.',
      },
      {
        q: 'Can we stop at Heraclea Lyncestis on the way?',
        a: 'Yes. You can combine the ride with a visit to Heraclea for a small extra fee. Mention it when you book.',
      },
    ],
  })),

  ...route('skopje-sofia', (t) => ({
    slug: 'skopje-to-sofia',
    crossesBorder: true,
    title: 'Skopje to Sofia: four buses, no train, one mountain border',
    lede: 'Skopje and Sofia are neighbouring capitals, yet there is no train between them and only about four buses a day. The road goes over the mountains at Deve Bair.',
    summaryTitle: 'Know before you go',
    summary: [
      `About ${t.km} and ${t.time} by car, plus the border.`,
      `€${t.price} per car, to any address in Sofia or to the airport.`,
      'Bulgaria is one hour ahead of North Macedonia.',
      'Bulgaria has used the euro since 1 January 2026.',
    ],
    sections: [
      {
        heading: 'Public transport is thin',
        paragraphs: [
          'Matpu and Kaleia each run about two buses a day from Skopje to Sofia. The journey takes between 4h 40m and 6 hours depending on the border, and a ticket costs about €25 to €29. There is no direct train.',
          `That spread of more than an hour is the problem if a flight depends on it. A private car costs €${t.price}, about €${t.share} each for four, and leaves when your schedule needs it to.`,
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'The road',
        paragraphs: [
          'You head northeast through Kumanovo and Kriva Palanka, cross into Bulgaria at Deve Bair and come down past Kyustendil to Sofia.',
        ],
      },
      {
        heading: 'Deve Bair, and what Schengen changes',
        paragraphs: [
          'The crossing is Deve Bair on the Macedonian side and Gyueshevo on the Bulgarian side, in the mountains past Kriva Palanka. You stay in the car while documents are checked on both sides.',
          `Bulgaria has been a full Schengen member since January 2025. ${EES_NOTE}`,
        ],
        note: {
          title: 'Sofia is one hour ahead',
          text: 'Give us flight times in local Bulgarian time and we will set the pickup to match.',
        },
      },
      {
        heading: 'City or airport',
        paragraphs: [
          'Drop-off is at any address in Sofia or at Sofia Airport. The airport has two terminals a few kilometres apart, so tell us which one your flight uses.',
          'If you have a flight, allow extra time for the border and for traffic in Sofia. Pickups from Sofia back to Skopje can be booked the same way.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Sofia?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'Is there a train from Skopje to Sofia?',
        a: 'No. There is no direct train. Matpu and Kaleia each run about two buses a day.',
      },
      {
        q: 'Which border crossing is used between Skopje and Sofia?',
        a: 'Deve Bair, the main crossing between North Macedonia and Bulgaria on this route.',
      },
      {
        q: 'Can you drop me at Sofia Airport?',
        a: 'Yes. Drop-off at Sofia Airport or any address in the city is included in the price.',
      },
      {
        q: 'Can you pick me up in Sofia and drive me to Skopje?',
        a: 'Yes. Pickups from Sofia back to Skopje are available. Send us your date and address for confirmation.',
      },
    ],
  })),

  ...route('skopje-thessaloniki', (t) => ({
    slug: 'skopje-to-thessaloniki',
    crossesBorder: true,
    updated: '2026-12-04',
    title: 'Skopje to Thessaloniki: the road south and the Evzoni border',
    lede: `It is about ${t.time} from Skopje to the Aegean, straight down the Vardar valley. The train is suspended, so the choice is a bus or a car, and the border decides how long either one takes.`,
    summaryTitle: 'In brief',
    summary: [
      `About ${t.km} and ${t.time} by car, plus the border.`,
      'The border usually takes 20 to 40 minutes. On summer weekends it can take hours.',
      `€${t.price} per car to the city, the port or Thessaloniki Airport.`,
      'Greece is one hour ahead and uses the euro.',
    ],
    sections: [
      {
        heading: 'The border comes first',
        paragraphs: [
          'You cross at Bogorodica on the Macedonian side and Evzoni on the Greek side. Documents are checked at both posts while you stay in the car.',
          'The stop usually takes 20 to 40 minutes. On summer weekends and around holidays it can stretch to several hours, and that applies to buses as much as to cars.',
          EES_NOTE,
        ],
      },
      {
        heading: 'Bus or car',
        options: [
          {
            name: 'Bus',
            cost: '€20 to €35 per person',
            time: '3.5 to 5 hours',
            note: 'Direct from Skopje. The direct train is suspended, so this is the only public option.',
          },
          {
            name: 'Private car',
            cost: `€${t.price} per car`,
            time: `${t.time}, plus the border`,
            note: `About €${t.share} each for four. It leaves when you need it to, which matters for flights and for onward trips to Halkidiki.`,
          },
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'If you are catching a flight',
        list: [
          'Greece is one hour ahead of North Macedonia. Give us flight and ferry times in local Greek time.',
          'Thessaloniki Airport is about 15 km southeast of the city centre, on the far side of town from the motorway. We count that into the pickup time.',
          'On summer weekends and around holidays, leave extra time for the border.',
        ],
      },
      {
        heading: 'The road, and where it ends',
        paragraphs: [
          'The highway follows the Vardar south past Veles and Gevgelija, crosses into Greece and continues straight down to the coast.',
          'We drop you at the airport, the port or any address in the city. Onward rides to Halkidiki and other places in northern Greece are quoted at a fixed price on request.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Thessaloniki?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'How long does the border take between Skopje and Thessaloniki?',
        a: 'It usually takes 20 to 40 minutes. On summer weekends and around holidays it can stretch to several hours, so leave extra time if you are catching a flight.',
      },
      {
        q: 'Is there a train from Skopje to Thessaloniki?',
        a: 'Not at the moment. The direct train is suspended, so the bus is the only public option.',
      },
      {
        q: 'Can you drop me at Thessaloniki Airport?',
        a: 'Yes. Drop-off at Thessaloniki Airport or anywhere in the city is included.',
      },
      {
        q: 'Do you drive to Halkidiki?',
        a: 'Yes. Ask us for a fixed price to Halkidiki or other destinations in northern Greece.',
      },
    ],
  })),

  ...route('skopje-athens', (t) => ({
    slug: 'skopje-to-athens',
    crossesBorder: true,
    title: 'Skopje to Athens by road: how the day goes',
    lede: `Athens is about ${t.km} from Skopje. There is no direct bus or train, so you either change in Thessaloniki or stay in one car for the day. This is how that day is paced.`,
    summaryTitle: 'The essentials',
    summary: [
      `About ${t.km} and ${t.time} of driving, plus stops.`,
      `€${t.price} per car, with Greek motorway tolls included.`,
      'One border, a little under two hours after leaving Skopje.',
      'Greece is one hour ahead of North Macedonia.',
    ],
    sections: [
      {
        heading: 'The day, in order',
        steps: [
          {
            title: 'Skopje to the Greek border',
            meta: 'A little under 2 hours',
            text: 'South along the highway to Bogorodica.',
          },
          {
            title: 'Bogorodica and Evzoni',
            meta: 'Usually 20 to 40 minutes',
            text: 'Documents are checked while you stay in the car. Summer weekends are slower.',
          },
          {
            title: 'Evzoni to Athens',
            meta: 'About 500 km of motorway',
            text: 'Past Thessaloniki, Larissa and Lamia. There are regular service areas for fuel, food and rest, and you can ask for a stop whenever you want one.',
          },
          {
            title: 'The last hour',
            text: 'Athens Airport lies east of the city and the port of Piraeus southwest of it. Tell us which one you need, because the end of the route is different.',
          },
        ],
        after: [EES_NOTE],
      },
      {
        heading: 'Doing it by bus and train instead',
        paragraphs: [
          'You take a bus from Skopje to Thessaloniki, about 3.5 hours, and change there. From Thessaloniki, four Intercity trains a day reach Athens in a little over 5 hours for about €18 to €35. Coaches take around 6 hours.',
          'It works, and for one person it is much cheaper. It is also a very long day with luggage and a change in the middle.',
        ],
        footnote: CHECKED_NOTE,
      },
      {
        heading: 'What the price covers',
        paragraphs: [
          `€${t.price} is for the whole car, up to 4 passengers, so about €${t.share} each when the car is full. Greek motorway tolls are already in it. Rest and meal stops are part of the plan.`,
          PAYMENT_NOTE,
        ],
        note: {
          title: 'Mind the clock',
          text: 'Greece is one hour ahead. Give us flight and ferry times in local Greek time and we will set the pickup to match.',
        },
        link: t.transfer,
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Athens?',
        a: `€${t.price} one way for the car, up to 4 passengers, with Greek motorway tolls included.`,
      },
      {
        q: 'Is there a direct bus or train from Skopje to Athens?',
        a: 'No. You travel to Thessaloniki by bus and change there for a train or a coach to Athens.',
      },
      {
        q: 'Do we stop on the way to Athens?',
        a: 'Yes. It is a full-day journey, so rest and meal stops are part of the plan and you can ask for more at any time.',
      },
      {
        q: 'Can you drop me at Athens Airport or the port of Piraeus?',
        a: 'Yes. Tell us which one when you book, because the last hour of the route is different.',
      },
    ],
  })),

  ...route('skopje-tirana', (t) => ({
    slug: 'skopje-to-tirana',
    crossesBorder: true,
    title: 'Skopje to Tirana: over the mountains past Lake Ohrid',
    lede: 'The road to Tirana runs west, climbs to the ridge above Lake Ohrid and winds down through Albania. It is a mountain drive for much of the way, and buses on it are few.',
    summaryTitle: 'Quick facts',
    summary: [
      `About ${t.km} and ${t.time} by car.`,
      `€${t.price} per car, about €${t.share} each for four.`,
      'One border stop, checked jointly by both countries.',
      'Albania uses the lek. The time is the same as in Skopje.',
    ],
    sections: [
      {
        heading: 'The route',
        paragraphs: [
          'You drive west past Tetovo and Gostivar, cross into Albania near Lake Ohrid and descend through the mountains past Elbasan to Tirana.',
          'You can break the journey by the lake or in Elbasan. Mention it when you book.',
        ],
        note: {
          title: 'If you get car sick',
          text: 'The mountain sections are winding. Tell us in advance and the driver will take them gently.',
        },
      },
      {
        heading: 'One stop at the border',
        paragraphs: [
          'You cross at Kjafasan on the Macedonian side and Qafë Thanë on the Albanian side, on the ridge above Lake Ohrid. The post is open 24 hours a day. The two countries check documents together, so it is a single stop and you stay in the car.',
          EU_ID_NOTE,
        ],
      },
      {
        heading: 'What about the bus?',
        paragraphs: [
          'Buses from Skopje to Tirana take between 5h 40m and 7 hours and cost about €20 to €30. There are only a few departures a day, and there is no train.',
          `The car takes about ${t.time} and goes to your door, which is the main argument for it on this route.`,
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'Lek, not euros',
        paragraphs: [
          'Albania uses the lek (ALL). Hotels and larger restaurants in Tirana often accept euros, but you will want lek for cafés, taxis and small shops.',
        ],
      },
      {
        heading: 'Tirana, the airport or the coast',
        paragraphs: [
          'Drop-off is at any address in Tirana or at Tirana Airport. The airport is at Rinas, about 17 km northwest of the centre, so tell us if that is where you are going and we will skip the city traffic.',
          'We can also continue to Durres or elsewhere on the Albanian coast on request.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Tirana?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'Can we stop at Lake Ohrid on the way to Tirana?',
        a: 'Yes. A stop by Lake Ohrid or in Elbasan is possible on request. Mention it when you book.',
      },
      {
        q: 'Can you drop me at Tirana Airport?',
        a: 'Yes. Drop-off at Tirana Airport or any address in the city is included.',
      },
      {
        q: 'Do I need Albanian lek?',
        a: 'For cafés, taxis and small shops, yes. Hotels and larger restaurants in Tirana often accept euros.',
      },
    ],
  })),

  ...route('skopje-belgrade', (t) => ({
    slug: 'skopje-to-belgrade',
    crossesBorder: true,
    title: 'Skopje to Belgrade: the long motorway run north',
    lede: `Belgrade is our longest regular route: about ${t.km}, nearly all of it motorway, with one border 40 minutes after you leave Skopje.`,
    summaryTitle: 'The basics',
    summary: [
      `About ${t.km} and ${t.time} by car, plus the border and any stops.`,
      `€${t.price} per car, motorway tolls included.`,
      'Buses take 6 to 7 hours, and one of them runs overnight.',
      'Serbia uses the dinar. The time is the same as in Skopje.',
    ],
    sections: [
      {
        heading: 'Day car or night bus',
        options: [
          {
            name: 'Bus',
            cost: 'From about €25 per person',
            time: '6 to 7 hours',
            note: 'Several a day between the two capitals, including an overnight service.',
          },
          {
            name: 'Private car',
            cost: `€${t.price} per car`,
            time: `${t.time}, plus the border`,
            note: `About €${t.share} each for four, tolls included. It ends at your address, not at the bus station.`,
          },
        ],
        after: [
          'For one person the bus is far cheaper, and the overnight departure saves a day. The car takes the same motorway but leaves when you choose and stops when you want.',
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'The road, and a meal in Niš',
        paragraphs: [
          'You head north through Kumanovo, cross into Serbia at Tabanovce and follow the motorway past Niš all the way to Belgrade.',
          'Niš comes a little under halfway and is the obvious place to eat. Tell us and the driver will plan a proper stop there.',
        ],
      },
      {
        heading: 'At Tabanovce',
        paragraphs: [
          'The crossing is Tabanovce on the Macedonian side and Preševo on the Serbian side. It is open 24 hours a day and you stay in the car while documents are checked. Summer weekends and holidays bring longer queues.',
          EU_ID_NOTE,
        ],
      },
      {
        heading: 'Dinars and arrival',
        paragraphs: [
          'Serbia uses the dinar (RSD). You will need dinars or a card for anything you buy on the way or in Belgrade.',
          'We drop you anywhere in the city or at Belgrade Nikola Tesla Airport, which is about 18 km west of the centre, on the same side of the city as the motorway from the south. Return trips from Belgrade to Skopje can be booked the same way.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Belgrade?',
        a: `€${t.price} one way for the car, up to 4 passengers, with motorway tolls included.`,
      },
      {
        q: 'How long is the drive from Skopje to Belgrade?',
        a: `About ${t.time} for ${t.km}, plus the border and any stops you ask for.`,
      },
      {
        q: 'Are motorway tolls included in the Skopje to Belgrade price?',
        a: 'Yes. Motorway tolls are already included in the fixed price.',
      },
      {
        q: 'Can we stop in Niš for a meal?',
        a: 'Yes. Let us know and the driver will plan a proper meal stop in Niš.',
      },
    ],
  })),

  ...route('skopje-nis', (t) => ({
    slug: 'skopje-to-nis',
    crossesBorder: true,
    title: 'Skopje to Niš: the road, the border and Niš Airport',
    lede: 'Niš is the main city of southern Serbia and has a busy low-cost airport. If you are making this trip for a flight, most of what follows is about timing.',
    summaryTitle: 'Short version',
    summary: [
      `About ${t.km} and ${t.time} by car, plus the border.`,
      `€${t.price} per car to any address in Niš or to the airport.`,
      'About four buses a day, around 4 hours each.',
      'Niš Airport is only about 4 km from the city centre.',
    ],
    sections: [
      {
        heading: 'Flying from Niš',
        paragraphs: [
          'Niš Constantine the Great Airport is only about 4 km from the city centre, so an airport drop-off adds very little to the journey.',
          'Tell us your flight time and we will set the pickup with a margin for the border.',
          'The bus is harder to fit around a flight. About four a day run from Skopje to Niš. The ride takes around 4 hours and tickets start at about 2,200 Serbian dinars, roughly €19.',
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'The road',
        paragraphs: [
          'North through Kumanovo, across the border at Tabanovce, then the Serbian motorway to Niš. There is not much more to it.',
        ],
      },
      {
        heading: 'At Tabanovce',
        paragraphs: [
          'You cross at Tabanovce on the Macedonian side and Preševo on the Serbian side, about 40 minutes from Skopje. The post is open 24 hours a day and you stay in the car during the checks.',
          EU_ID_NOTE,
        ],
      },
      {
        heading: 'Worth knowing',
        list: [
          'Serbia uses the dinar (RSD).',
          'The time zone is the same as in Skopje.',
          'Travelling on to Belgrade later? We can quote that leg as well.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Niš?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'Can you drop me at Niš Airport?',
        a: 'Yes. Tell us your flight time and we will plan the pickup with a margin for the border.',
      },
      {
        q: 'Which border crossing is used between Skopje and Niš?',
        a: 'Tabanovce, the main motorway crossing between North Macedonia and Serbia.',
      },
      {
        q: 'Is there a bus from Skopje to Niš?',
        a: 'Yes, about four a day. The ride takes around 4 hours and tickets start at about 2,200 Serbian dinars, roughly €19.',
      },
    ],
  })),

  ...route('skopje-podgorica', (t) => ({
    slug: 'skopje-to-podgorica',
    crossesBorder: true,
    title: 'Skopje to Podgorica: two borders and a mountain pass',
    lede: `There is usually one direct bus a day from Skopje to Podgorica, and it takes about eight hours. By car the trip is about ${t.time}, through Kosovo and over the Kulla pass into Montenegro.`,
    summaryTitle: 'The outline',
    summary: [
      `About ${t.km} and ${t.time} by car, plus two border stops.`,
      `€${t.price} per car, about €${t.share} each for four.`,
      'A passport is the simplest document for both borders.',
      'Kosovo and Montenegro both use the euro.',
    ],
    sections: [
      {
        heading: 'The route in four legs',
        steps: [
          {
            title: 'Skopje to Blace',
            text: 'North to the Kosovo border. The post is open 24 hours a day and you stay in the car.',
          },
          {
            title: 'Across Kosovo to Peja',
            text: 'The road crosses Kosovo to Peja, the last town before the pass.',
          },
          {
            title: 'The Kulla pass',
            text: 'The second border, on the mountain pass between Peja and Rožaje. It is also open 24 hours a day.',
          },
          {
            title: 'Down to Podgorica',
            text: 'Winding mountain road through Montenegro to the capital.',
          },
        ],
        note: {
          title: 'If you get car sick',
          text: 'Tell us in advance. The mountain roads on both sides of the pass are winding.',
        },
      },
      {
        heading: 'In winter',
        paragraphs: [
          'The Kulla pass is high and gets heavy snow and ice. It stays open all year, but storms can slow it or close it briefly, so we plan winter trips with extra time.',
        ],
      },
      {
        heading: 'Documents for two borders',
        paragraphs: [
          'EU citizens can enter both Kosovo and Montenegro with a biometric national ID card. Everyone else needs a passport, and a passport is the simplest document for this route in any case.',
        ],
      },
      {
        heading: 'The one bus',
        paragraphs: [
          'There is usually one direct bus a day. It takes about 8 hours on average and costs around €26. There is no train.',
          'Anything else by public transport means several connections and a very long day. A car does the whole route in one go, with the same driver at both crossings.',
        ],
        footnote: CHECKED_NOTE,
        link: t.transfer,
      },
      {
        heading: 'Arriving',
        paragraphs: [
          'We drop you at any address in Podgorica or at Podgorica Airport, about 11 km south of the city. We can continue to Budva or elsewhere on the coast on request.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje to Podgorica?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'How many borders are there between Skopje and Podgorica?',
        a: 'Two. The route enters Kosovo first and then Montenegro, so bring a valid passport.',
      },
      {
        q: 'Is the road open in winter?',
        a: 'Yes. The Kulla pass stays open all year, but storms can slow it or close it briefly, so winter trips are planned with extra time.',
      },
      {
        q: 'Can you continue to Budva or the Montenegrin coast?',
        a: 'Yes. Ask us for a fixed price to Budva or other places on the coast.',
      },
    ],
  })),

  ...route('skopje-airport-matka', (t) => ({
    slug: 'skopje-airport-to-matka-canyon',
    title: 'Skopje Airport to Matka Canyon: straight from the flight to the lake',
    lede: `Matka Canyon is about ${t.km} from the airport, on the far side of Skopje. No bus goes there directly, so this guide covers the two-bus route, the direct car, and what things cost once you are at the water.`,
    summaryTitle: 'In a few lines',
    summary: [
      `About ${t.km} and ${t.time} by car, around Skopje on the ring road.`,
      `€${t.price} per car, with the driver waiting in arrivals.`,
      'By public transport it is the airport shuttle and then bus 60.',
      'Bring denars in cash for boats, kayaks and kiosks.',
    ],
    sections: [
      {
        heading: 'By public transport, in two steps',
        steps: [
          {
            title: 'Airport shuttle into Skopje',
            meta: '199 MKD',
            text: 'The shuttle runs on a timetable set around flights.',
          },
          {
            title: 'Bus 60 to Matka',
            meta: '35 to 50 MKD',
            text: 'Bus 60 leaves from the Transport Centre. The timetable is different on weekdays, Saturdays and Sundays, so check the departures for your day on the JSP Skopje website.',
          },
        ],
        after: ['The other way is a taxi into Skopje and a second taxi out to the canyon.'],
        footnote: CHECKED_NOTE,
      },
      {
        heading: 'By car, directly',
        paragraphs: [
          'Your driver meets you in the arrivals hall. From the terminal the car takes the ring road around Skopje and heads southwest into the canyon, so you skip the traffic in town.',
          'We track your flight and adjust the pickup. Waiting is free for 60 minutes after landing.',
        ],
        link: t.transfer,
      },
      {
        heading: 'What things cost at the lake',
        list: [
          'A boat to Vrelo Cave is about 500 denars per person, roughly €8. Boats leave on demand during daylight. Ask at the jetty whether the cave entry is included.',
          'Kayaks rent for about 200 to 500 denars an hour.',
          'The boatmen and kiosks rarely take cards.',
        ],
      },
      {
        heading: 'Where the car stops',
        paragraphs: [
          'You are dropped as close to the lake as the road allows: by the dam, at the boat pier or at your accommodation. Comfortable shoes help on the canyon paths.',
        ],
      },
      {
        heading: 'Getting back',
        paragraphs: [
          'Return pickups from Matka can be booked too. If you would rather have the driver wait while you look around, one of our Matka day trips is the better fit.',
        ],
        link: { href: `/tours/${tours['matka-self-guided'].slug}`, label: 'See the Matka Canyon day trip' },
      },
    ],
    faqs: [
      {
        q: 'How much is a taxi from Skopje Airport to Matka Canyon?',
        a: `€${t.price} one way for the car, up to 4 passengers.`,
      },
      {
        q: 'Is there a bus from Skopje Airport to Matka?',
        a: 'Not a direct one. You take the airport shuttle into Skopje for 199 denars, then bus 60 to the canyon for 35 to 50 denars.',
      },
      {
        q: 'What happens if my flight is delayed?',
        a: 'We track your flight and adjust the pickup automatically. 60 minutes of free waiting after landing is included.',
      },
      {
        q: 'Can you pick me up from Matka afterwards?',
        a: 'Yes. Return pickups from Matka can be booked too. If you want the driver to wait while you explore, look at our Matka day trips instead.',
      },
    ],
  })),
]
