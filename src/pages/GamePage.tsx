import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MapView from '../components/map/MapView'
import { PlayerMarker, PointMarker } from '../components/map/markers'
import TaskModal from '../components/tasks/TaskModal'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'
import { listPoints, listTeamSubmissions, updateTeamPosition } from '../lib/data'
import { useGeolocation } from '../hooks/useGeolocation'
import { useProximity } from '../hooks/useProximity'
import { clearSession, loadSession, type Session } from '../lib/session'
import type { Point } from '../types'

// Hoe vaak we de positie naar de server pushen (ms).
const POSITION_PUSH_INTERVAL = 8000

export default function GamePage() {
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(null)
  const [points, setPoints] = useState<Point[]>([])
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [activePoint, setActivePoint] = useState<Point | null>(null)
  const dismissed = useRef<Set<string>>(new Set())
  const lastPush = useRef(0)

  const { position, accuracy, error: geoError, loading: geoLoading } = useGeolocation()

  // Sessie laden of terug naar login.
  useEffect(() => {
    const s = loadSession()
    if (!s) {
      navigate('/', { replace: true })
      return
    }
    setSession(s)
  }, [navigate])

  // Punten + reeds ingediende opdrachten laden.
  useEffect(() => {
    if (!session) return
    Promise.all([listPoints(session.gameId), listTeamSubmissions(session.teamId)])
      .then(([pts, subs]) => {
        setPoints(pts)
        setCompleted(new Set(subs.map((s) => s.point_id)))
      })
      .catch((e) => console.error('[Kazou] laden mislukt', e))
      .finally(() => setLoading(false))
  }, [session])

  // Positie periodiek naar de server pushen (live tracking voor admin).
  useEffect(() => {
    if (!session || !position) return
    const now = Date.now()
    if (now - lastPush.current < POSITION_PUSH_INTERVAL) return
    lastPush.current = now
    updateTeamPosition(session.teamId, position).catch((e) =>
      console.error('[Kazou] positie pushen mislukt', e),
    )
  }, [session, position])

  const { nearbyPoint } = useProximity(position, points, completed)

  // Opent automatisch de opdracht zodra je in de buurt komt (tenzij weggeklikt).
  useEffect(() => {
    if (nearbyPoint && !activePoint && !dismissed.current.has(nearbyPoint.id)) {
      setActivePoint(nearbyPoint)
    }
  }, [nearbyPoint, activePoint])

  const remaining = useMemo(
    () => points.filter((p) => !completed.has(p.id)).length,
    [points, completed],
  )

  function handleSubmitted(pointId: string) {
    setCompleted((prev) => new Set(prev).add(pointId))
  }

  function handleClose() {
    if (activePoint) dismissed.current.add(activePoint.id)
    setActivePoint(null)
  }

  function handleLogout() {
    clearSession()
    navigate('/', { replace: true })
  }

  if (!session || loading) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <Spinner label="Spel laden…" />
      </div>
    )
  }

  // Centreer op de speler, of op het eerste punt, of op Brussel als fallback.
  const center = position ??
    (points[0] ? { lat: points[0].lat, lng: points[0].lng } : { lat: 50.8503, lng: 4.3517 })

  return (
    <div className="relative flex h-full flex-col">
      {/* Bovenbalk */}
      <header className="z-[500] flex items-center justify-between gap-2 bg-white px-4 py-3 shadow">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-gray-900">{session.teamName}</p>
          <p className="text-xs text-gray-500">{session.gameName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="brand">
            {completed.size}/{points.length} klaar
          </Badge>
          <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-gray-600">
            Uitloggen
          </button>
        </div>
      </header>

      {/* Kaart */}
      <div className="relative flex-1">
        <MapView center={center} follow={position} className="h-full w-full">
          {position && <PlayerMarker lat={position.lat} lng={position.lng} />}
          {points.map((p) => (
            <PointMarker
              key={p.id}
              point={p}
              completed={completed.has(p.id)}
              showRadius
              onClick={(pt) => {
                dismissed.current.delete(pt.id)
                if (!completed.has(pt.id)) setActivePoint(pt)
              }}
            />
          ))}
        </MapView>

        {/* Statusmelding onderaan */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[500] p-3">
          <div className="pointer-events-auto mx-auto max-w-md rounded-2xl bg-white/95 px-4 py-3 text-center shadow-lg backdrop-blur">
            {geoLoading ? (
              <p className="text-sm text-gray-600">📍 Locatie zoeken…</p>
            ) : geoError ? (
              <p className="text-sm font-medium text-red-600">{geoError}</p>
            ) : remaining === 0 ? (
              <p className="text-sm font-semibold text-green-700">
                🎉 Alle opdrachten ingezonden! Wacht op de uitslag.
              </p>
            ) : nearbyPoint ? (
              <button
                className="pointer-events-auto text-sm font-semibold text-brand"
                onClick={() => {
                  dismissed.current.delete(nearbyPoint.id)
                  setActivePoint(nearbyPoint)
                }}
              >
                ✨ Je bent bij “{nearbyPoint.name}” — tik om de opdracht te openen
              </button>
            ) : (
              <p className="text-sm text-gray-600">
                Loop naar een 📍 op de kaart. Nog {remaining} te gaan
                {accuracy ? ` · nauwkeurigheid ±${Math.round(accuracy)} m` : ''}
              </p>
            )}
          </div>
        </div>
      </div>

      <TaskModal
        point={activePoint}
        teamId={session.teamId}
        onClose={handleClose}
        onSubmitted={handleSubmitted}
      />
    </div>
  )
}
