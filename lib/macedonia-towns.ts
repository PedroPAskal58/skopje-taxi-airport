import { roundTripTotal } from '@/lib/return-price'

export type OriginKey = 'airport' | 'city'
export type RoadType = 'mw' | 'mixed' | 'mtn' | 'city'

export type Town = {
  name: string
  mk: string
  region: string
  lat: number
  lon: number
  km: Record<OriginKey, number>
  road: RoadType
}

export const origins: Record<OriginKey, { name: string; lat: number; lon: number }> = {
  airport: { name: 'Skopje Airport', lat: 41.9616, lon: 21.6214 },
  city: { name: 'Skopje city', lat: 41.9981, lon: 21.4254 },
}

type Row = [string, string, string, number, number, number, number, RoadType]

// km = approximate road distance from [Skopje city, Skopje Airport]
const rows: Row[] = [
  ['Skopje city', 'Скопје', 'Skopje region', 41.9981, 21.4254, 0, 21, 'city'],
  ['Matka Canyon', 'Матка', 'Skopje region', 41.9531, 21.2986, 20, 40, 'mtn'],
  ['Kumanovo', 'Куманово', 'Northeast', 42.1322, 21.7144, 40, 25, 'mw'],
  ['Kokino Observatory', 'Кокино', 'Northeast', 42.2636, 21.955, 70, 55, 'mtn'],
  ['Kratovo', 'Кратово', 'Northeast', 42.0783, 22.18, 85, 70, 'mtn'],
  ['Kriva Palanka', 'Крива Паланка', 'Northeast', 42.2058, 22.3317, 100, 80, 'mixed'],
  ['Tetovo', 'Тетово', 'West', 42.0103, 20.9714, 45, 65, 'mw'],
  ['Popova Šapka', 'Попова Шапка', 'West', 42.0161, 20.8803, 65, 85, 'mtn'],
  ['Gostivar', 'Гостивар', 'West', 41.7972, 20.9083, 65, 85, 'mw'],
  ['Mavrovo', 'Маврово', 'West', 41.65, 20.74, 100, 120, 'mtn'],
  ['Debar', 'Дебар', 'West', 41.525, 20.5272, 135, 155, 'mtn'],
  ['Kičevo', 'Кичево', 'Southwest', 41.5142, 20.9631, 110, 130, 'mixed'],
  // There is no direct road from Skopje: the drive goes round through Kičevo.
  ['Makedonski Brod', 'Македонски Брод', 'Southwest', 41.5133, 21.2153, 140, 160, 'mtn'],
  ['Ohrid', 'Охрид', 'Southwest', 41.1172, 20.8019, 170, 190, 'mixed'],
  ['Struga', 'Струга', 'Southwest', 41.1778, 20.6783, 165, 185, 'mixed'],
  ['Vevčani', 'Вевчани', 'Southwest', 41.24, 20.5931, 175, 195, 'mixed'],
  ['St. Naum Monastery', 'Свети Наум', 'Southwest', 40.9139, 20.7408, 200, 220, 'mixed'],
  ['Resen', 'Ресен', 'Pelagonia', 41.0889, 21.0122, 205, 205, 'mixed'],
  ['Bitola', 'Битола', 'Pelagonia', 41.0314, 21.3347, 170, 170, 'mixed'],
  ['Demir Hisar', 'Демир Хисар', 'Pelagonia', 41.2208, 21.2031, 160, 180, 'mixed'],
  ['Prilep', 'Прилеп', 'Pelagonia', 41.3464, 21.5542, 130, 125, 'mixed'],
  ['Kruševo', 'Крушево', 'Pelagonia', 41.3689, 21.2483, 155, 150, 'mtn'],
  ['Veles', 'Велес', 'Vardar', 41.7153, 21.7753, 55, 45, 'mw'],
  ['Stobi', 'Стоби', 'Vardar', 41.5519, 21.975, 85, 75, 'mw'],
  ['Negotino', 'Неготино', 'Vardar', 41.4839, 22.0892, 100, 90, 'mw'],
  ['Kavadarci', 'Кавадарци', 'Vardar', 41.4331, 22.0119, 110, 100, 'mw'],
  ['Demir Kapija', 'Демир Капија', 'Vardar', 41.4058, 22.2422, 125, 115, 'mw'],
  ['Sveti Nikole', 'Свети Николе', 'East', 41.865, 21.9425, 70, 55, 'mixed'],
  ['Štip', 'Штип', 'East', 41.7458, 22.1958, 90, 70, 'mw'],
  ['Probištip', 'Пробиштип', 'East', 42.0033, 22.1786, 95, 75, 'mixed'],
  ['Kočani', 'Кочани', 'East', 41.9167, 22.4125, 115, 95, 'mixed'],
  ['Vinica', 'Виница', 'East', 41.8828, 22.5092, 125, 105, 'mixed'],
  ['Makedonska Kamenica', 'Македонска Каменица', 'East', 42.0208, 22.5875, 145, 125, 'mtn'],
  ['Delčevo', 'Делчево', 'East', 41.9661, 22.7747, 160, 140, 'mtn'],
  ['Pehčevo', 'Пехчево', 'East', 41.7622, 22.8867, 170, 150, 'mtn'],
  ['Berovo', 'Берово', 'East', 41.7069, 22.8556, 175, 155, 'mtn'],
  ['Radoviš', 'Радовиш', 'Southeast', 41.6383, 22.4647, 125, 105, 'mixed'],
  ['Strumica', 'Струмица', 'Southeast', 41.4375, 22.6431, 160, 140, 'mixed'],
  ['Valandovo', 'Валандово', 'Southeast', 41.3169, 22.5611, 165, 155, 'mixed'],
  ['Gevgelija', 'Гевгелија', 'Southeast', 41.1392, 22.5025, 165, 155, 'mw'],
  ['Bogdanci', 'Богданци', 'Southeast', 41.2031, 22.5753, 175, 165, 'mw'],
  ['Dojran', 'Дојран', 'Southeast', 41.1797, 22.7247, 185, 175, 'mixed'],
]

export const towns: Town[] = rows.map(([name, mk, region, lat, lon, kmCity, kmAirport, road]) => ({
  name,
  mk,
  region,
  lat,
  lon,
  km: { city: kmCity, airport: kmAirport },
  road,
}))

/** Towns that already have a published route, so the calculator uses that exact price. */
export const fixedRouteSlugs: Record<OriginKey, Record<string, string>> = {
  airport: {
    'Skopje city': 'skopje-airport-city',
    'Matka Canyon': 'skopje-airport-matka',
    'Popova Šapka': 'skopje-popova-sapka',
    Mavrovo: 'skopje-mavrovo',
    Bitola: 'skopje-bitola',
    Ohrid: 'skopje-ohrid',
  },
  city: {
    'Popova Šapka': 'skopje-popova-sapka',
    Mavrovo: 'skopje-mavrovo',
    Bitola: 'skopje-bitola',
    Ohrid: 'skopje-ohrid',
  },
}

/** `minutes` is the drive time printed on the route's own page, counted from `origin`. */
export type FixedRoute = { slug: string; price: number; minutes: number; origin: OriginKey }
export type FixedRoutes = Record<OriginKey, Record<string, FixedRoute>>

export const popularTowns = ['Ohrid', 'Bitola', 'Struga', 'Mavrovo', 'Gevgelija', 'Tetovo']

export const MAX_SEDAN_PASSENGERS = 4
export const MAX_PASSENGERS = 8

const minutesPerKm: Record<RoadType, number> = { mw: 0.62, mixed: 0.85, mtn: 1.05, city: 1.2 }

const round5 = (n: number) => Math.round(n / 5) * 5

/**
 * A published route keeps the drive time from its own page, so the two can never disagree.
 * Starting at the other pickup point adds the extra stretch, which is motorway between the airport and the city.
 */
function publishedMinutes(town: Town, from: OriginKey, route: FixedRoute) {
  const extraKm = Math.max(0, town.km[from] - town.km[route.origin])
  return route.minutes + Math.round(extraKm * minutesPerKm.mw)
}

const townsByName = new Map(towns.map((town) => [town.name, town]))

/** The lowest published price among towns in the same region that are at least as far away. */
function publishedCeiling(town: Town, from: OriginKey, fixedRoutes: FixedRoutes) {
  let ceiling = Infinity
  for (const [name, route] of Object.entries(fixedRoutes[from])) {
    const published = townsByName.get(name)
    if (!published || published.region !== town.region) continue
    if (published.km[from] >= town.km[from]) ceiling = Math.min(ceiling, route.price)
  }
  return ceiling
}

function estimatePrice(town: Town, from: OriginKey, fixedRoutes: FixedRoutes) {
  const byDistance = Math.max(25, round5(20 + town.km[from] * 0.7))
  // Published prices sit below the distance rate on some routes, so without this a nearer town
  // could be quoted more than the published route that drives past it.
  return Math.min(byDistance, publishedCeiling(town, from, fixedRoutes))
}

export type Trip = 'one' | 'return'

export function quoteTransfer({
  town,
  from,
  trip,
  passengers,
  fixedRoutes,
}: {
  town: Town
  from: OriginKey
  trip: Trip
  passengers: number
  fixedRoutes: FixedRoutes
}) {
  const km = town.km[from]
  const fixed = fixedRoutes[from][town.name]
  const base = fixed?.price ?? estimatePrice(town, from, fixedRoutes)
  const van = passengers > MAX_SEDAN_PASSENGERS
  const vanSurcharge = van ? round5(base * 0.5) : 0
  const oneWay = base + vanSurcharge
  const total = trip === 'return' ? roundTripTotal(oneWay) : oneWay
  return {
    km,
    minutes: fixed ? publishedMinutes(town, from, fixed) : Math.round(km * minutesPerKm[town.road] + 5),
    isFixed: fixed != null,
    base,
    van,
    vanSurcharge,
    oneWay,
    returnDiscount: trip === 'return' ? oneWay * 2 - total : 0,
    total,
  }
}

export function formatDrive(minutes: number) {
  // Round the whole time first: rounding only the minutes turns 2h 58m into "2h 60m".
  const rounded = Math.round(minutes / 5) * 5
  const h = Math.floor(rounded / 60)
  const m = rounded % 60
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`
}

export function foldText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}
