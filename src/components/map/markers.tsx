import { Circle, Marker, Popup } from 'react-leaflet'
import type { Point, Team } from '../../types'
import { dotIcon, pinIcon } from './icons'

const TASK_EMOJI: Record<Point['task_type'], string> = {
  photo: '📸',
  video: '🎥',
  question: '❓',
}

interface PointMarkerProps {
  point: Point
  completed?: boolean
  showRadius?: boolean
  onClick?: (point: Point) => void
}

export function PointMarker({ point, completed, showRadius, onClick }: PointMarkerProps) {
  const color = completed ? '#16a34a' : '#4f46e5'
  return (
    <>
      {showRadius && (
        <Circle
          center={[point.lat, point.lng]}
          radius={point.radius_m}
          pathOptions={{ color, weight: 1, fillOpacity: 0.08 }}
        />
      )}
      <Marker
        position={[point.lat, point.lng]}
        icon={pinIcon(completed ? '✓' : TASK_EMOJI[point.task_type], color)}
        eventHandlers={onClick ? { click: () => onClick(point) } : undefined}
      >
        <Popup>
          <strong>{point.name}</strong>
          <br />
          {point.task_prompt}
        </Popup>
      </Marker>
    </>
  )
}

export function PlayerMarker({ lat, lng }: { lat: number; lng: number }) {
  return (
    <Marker position={[lat, lng]} icon={dotIcon('#2563eb')} zIndexOffset={1000}>
      <Popup>Jij bent hier</Popup>
    </Marker>
  )
}

export function TeamMarker({ team }: { team: Team }) {
  if (team.last_lat == null || team.last_lng == null) return null
  return (
    <Marker position={[team.last_lat, team.last_lng]} icon={pinIcon('🚩', '#dc2626')}>
      <Popup>
        <strong>{team.name}</strong>
        <br />
        Score: {team.score}
        {team.last_seen && (
          <>
            <br />
            <span className="text-xs text-gray-500">
              Laatst gezien: {new Date(team.last_seen).toLocaleTimeString('nl-BE')}
            </span>
          </>
        )}
      </Popup>
    </Marker>
  )
}
