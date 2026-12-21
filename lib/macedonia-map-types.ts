import type { OriginKey } from '@/lib/macedonia-towns'

export const MAP_WIDTH = 640
export const MAP_HEIGHT = 480

export type MapPoint = { x: number; y: number }
export type MacedoniaMap = {
  countries: { id: string; d: string; home: boolean }[]
  towns: Record<string, MapPoint>
  origins: Record<OriginKey, MapPoint>
}
