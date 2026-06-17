import { useEffect, useRef, useState } from 'react'
import type { LatLng } from '../types'

export interface GeolocationState {
  position: LatLng | null
  accuracy: number | null
  error: string | null
  /** true tot de eerste positie binnen is */
  loading: boolean
}

/**
 * Volgt de live locatie van de speler via de browser Geolocation API.
 * Werkt enkel op HTTPS (of localhost).
 */
export function useGeolocation(enabled = true): GeolocationState {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    accuracy: null,
    error: null,
    loading: true,
  })
  const watchId = useRef<number | null>(null)

  useEffect(() => {
    if (!enabled) return
    if (!('geolocation' in navigator)) {
      setState((s) => ({ ...s, loading: false, error: 'Geolocatie wordt niet ondersteund.' }))
      return
    }

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setState({
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          accuracy: pos.coords.accuracy,
          error: null,
          loading: false,
        })
      },
      (err) => {
        const messages: Record<number, string> = {
          1: 'Locatietoegang geweigerd. Sta locatie toe in je browser.',
          2: 'Locatie niet beschikbaar.',
          3: 'Locatie ophalen duurde te lang.',
        }
        setState((s) => ({
          ...s,
          loading: false,
          error: messages[err.code] ?? err.message,
        }))
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    )

    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
    }
  }, [enabled])

  return state
}
