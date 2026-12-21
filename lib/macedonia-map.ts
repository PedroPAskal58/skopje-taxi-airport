import { geoMercator, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import world from 'world-atlas/countries-50m.json'
import { origins, towns, type OriginKey } from '@/lib/macedonia-towns'

import { MAP_HEIGHT, MAP_WIDTH, type MacedoniaMap, type MapPoint } from '@/lib/macedonia-map-types'

const PAD = 24
const MACEDONIA_ID = '807'

export function buildMacedoniaMap(): MacedoniaMap {
  type Topo = Parameters<typeof feature>[0]
  const topo = world as unknown as Topo
  const collection = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>
  const home = collection.features.find((c) => String(c.id) === MACEDONIA_ID)

  const projection = geoMercator()
  if (home) projection.fitExtent([[PAD, PAD], [MAP_WIDTH - PAD, MAP_HEIGHT - PAD]], home)
  projection.clipExtent([[0, 0], [MAP_WIDTH, MAP_HEIGHT]])
  const path = geoPath(projection)

  const countries = collection.features
    .map((c, i) => ({ id: String(c.id ?? i), d: path(c) ?? '', home: String(c.id) === MACEDONIA_ID }))
    .filter((c) => c.d.length > 0)

  const point = (lon: number, lat: number): MapPoint => {
    const [x, y] = projection([lon, lat]) ?? [0, 0]
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
  }

  return {
    countries,
    towns: Object.fromEntries(towns.map((t) => [t.name, point(t.lon, t.lat)])),
    origins: {
      airport: point(origins.airport.lon, origins.airport.lat),
      city: point(origins.city.lon, origins.city.lat),
    },
  }
}
