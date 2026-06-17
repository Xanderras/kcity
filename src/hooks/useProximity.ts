import { useEffect, useRef, useState } from 'react'
import type { LatLng, Point } from '../types'
import { distanceMeters } from '../lib/geo'

// Aantal opeenvolgende metingen binnen de straal vóór we triggeren.
// Vermindert vals-alarm door gps-ruis.
const REQUIRED_HITS = 2

export interface ProximityResult {
  /** Het dichtstbijzijnde punt binnen straal dat nog niet voltooid is, of null. */
  nearbyPoint: Point | null
  /** Afstanden per punt-id (meters), handig om in de UI te tonen. */
  distances: Record<string, number>
}

/**
 * Detecteert wanneer de speler binnen de straal van een (niet voltooid) punt komt.
 * `completedIds` zijn punten die het team al heeft ingediend.
 */
export function useProximity(
  position: LatLng | null,
  points: Point[],
  completedIds: Set<string>,
): ProximityResult {
  const [nearbyPoint, setNearbyPoint] = useState<Point | null>(null)
  const [distances, setDistances] = useState<Record<string, number>>({})
  const hitCounts = useRef<Record<string, number>>({})

  useEffect(() => {
    if (!position) return

    const newDistances: Record<string, number> = {}
    let best: { point: Point; dist: number } | null = null

    for (const point of points) {
      const dist = distanceMeters(position, { lat: point.lat, lng: point.lng })
      newDistances[point.id] = dist

      if (completedIds.has(point.id)) {
        hitCounts.current[point.id] = 0
        continue
      }

      if (dist <= point.radius_m) {
        hitCounts.current[point.id] = (hitCounts.current[point.id] ?? 0) + 1
        if (
          hitCounts.current[point.id] >= REQUIRED_HITS &&
          (!best || dist < best.dist)
        ) {
          best = { point, dist }
        }
      } else {
        hitCounts.current[point.id] = 0
      }
    }

    setDistances(newDistances)
    setNearbyPoint(best?.point ?? null)
  }, [position, points, completedIds])

  return { nearbyPoint, distances }
}
