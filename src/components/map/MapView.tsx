import { useEffect } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import type { LatLng } from '../../types'

interface MapViewProps {
  center: LatLng
  zoom?: number
  /** Volgt deze positie automatisch (handig voor de speler). */
  follow?: LatLng | null
  children?: React.ReactNode
  className?: string
}

/** Pant de kaart mee wanneer `follow` verandert. */
function FollowController({ follow }: { follow: LatLng | null | undefined }) {
  const map = useMap()
  useEffect(() => {
    if (follow) map.panTo([follow.lat, follow.lng], { animate: true })
  }, [follow, map])
  return null
}

export default function MapView({
  center,
  zoom = 16,
  follow,
  children,
  className,
}: MapViewProps) {
  return (
    <div className={className ?? 'h-full w-full'}>
      <MapContainer center={[center.lat, center.lng]} zoom={zoom} zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FollowController follow={follow} />
        {children}
      </MapContainer>
    </div>
  )
}
