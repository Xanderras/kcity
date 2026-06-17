import { useMemo } from 'react'
import MapView from '../../components/map/MapView'
import { PointMarker, TeamMarker } from '../../components/map/markers'
import Badge from '../../components/ui/Badge'
import { useRealtimeTeams } from '../../hooks/useRealtimeTeams'
import { useAdminGame } from './AdminLayout'
import { useEffect, useState } from 'react'
import { listPoints } from '../../lib/data'
import type { Point } from '../../types'

function minutesAgo(iso: string | null): string {
  if (!iso) return 'nooit'
  const diff = (Date.now() - new Date(iso).getTime()) / 60000
  if (diff < 1) return 'nu'
  if (diff < 60) return `${Math.round(diff)} min geleden`
  return `${Math.round(diff / 60)} u geleden`
}

export default function AdminDashboard() {
  const { game } = useAdminGame()
  const teams = useRealtimeTeams(game.id)
  const [points, setPoints] = useState<Point[]>([])

  useEffect(() => {
    listPoints(game.id).then(setPoints).catch(console.error)
  }, [game.id])

  // Kaartcentrum: gemiddelde van punten, anders van teams, anders Brussel.
  const center = useMemo(() => {
    const coords = points.length
      ? points.map((p) => ({ lat: p.lat, lng: p.lng }))
      : teams
          .filter((t) => t.last_lat != null)
          .map((t) => ({ lat: t.last_lat as number, lng: t.last_lng as number }))
    if (!coords.length) return { lat: 50.8503, lng: 4.3517 }
    return {
      lat: coords.reduce((s, c) => s + c.lat, 0) / coords.length,
      lng: coords.reduce((s, c) => s + c.lng, 0) / coords.length,
    }
  }, [points, teams])

  const liveTeams = teams.filter((t) => t.last_lat != null)

  return (
    <div className="flex h-full flex-col md:flex-row">
      {/* Kaart met alle teams live */}
      <div className="relative h-1/2 md:h-full md:flex-1">
        <MapView center={center} zoom={15} className="h-full w-full">
          {points.map((p) => (
            <PointMarker key={p.id} point={p} showRadius />
          ))}
          {liveTeams.map((t) => (
            <TeamMarker key={t.id} team={t} />
          ))}
        </MapView>
      </div>

      {/* Ranglijst */}
      <aside className="h-1/2 overflow-y-auto border-t bg-white p-4 md:h-full md:w-80 md:border-l md:border-t-0">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Teams</h2>
          <Badge tone="brand">{teams.length}</Badge>
        </div>
        {teams.length === 0 ? (
          <p className="text-sm text-gray-500">Nog geen teams ingelogd.</p>
        ) : (
          <ol className="space-y-2">
            {teams.map((t, i) => (
              <li
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">
                    <span className="mr-1 text-gray-400">{i + 1}.</span>
                    {t.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.last_lat != null ? `📍 ${minutesAgo(t.last_seen)}` : 'geen locatie'}
                  </p>
                </div>
                <Badge tone="amber">{t.score} ptn</Badge>
              </li>
            ))}
          </ol>
        )}
      </aside>
    </div>
  )
}
