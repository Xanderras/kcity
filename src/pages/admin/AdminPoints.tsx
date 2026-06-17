import { useEffect, useMemo, useState } from 'react'
import { useMapEvents } from 'react-leaflet'
import MapView from '../../components/map/MapView'
import { PointMarker } from '../../components/map/markers'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { createPoint, deletePoint, listPoints } from '../../lib/data'
import { useAdminGame } from './AdminLayout'
import type { LatLng, Point, TaskType } from '../../types'

const TYPE_LABEL: Record<TaskType, string> = {
  photo: '📸 Foto',
  video: '🎥 Video',
  question: '❓ Vraag',
}

/** Vangt klikken op de kaart op om een nieuw punt te plaatsen. */
function ClickCatcher({ onClick }: { onClick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onClick({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

const emptyDraft = {
  name: '',
  task_type: 'photo' as TaskType,
  task_prompt: '',
  correct_answer: '',
  points: 10,
  radius_m: 20,
}

export default function AdminPoints() {
  const { game } = useAdminGame()
  const [points, setPoints] = useState<Point[]>([])
  const [pending, setPending] = useState<LatLng | null>(null)
  const [draft, setDraft] = useState(emptyDraft)
  const [saving, setSaving] = useState(false)

  function refresh() {
    listPoints(game.id).then(setPoints).catch(console.error)
  }
  useEffect(refresh, [game.id])

  const center = useMemo(() => {
    if (points.length)
      return {
        lat: points.reduce((s, p) => s + p.lat, 0) / points.length,
        lng: points.reduce((s, p) => s + p.lng, 0) / points.length,
      }
    return { lat: 50.8503, lng: 4.3517 }
  }, [points])

  async function save() {
    if (!pending || !draft.name.trim() || !draft.task_prompt.trim()) return
    setSaving(true)
    try {
      await createPoint({
        game_id: game.id,
        name: draft.name.trim(),
        lat: pending.lat,
        lng: pending.lng,
        radius_m: draft.radius_m,
        task_type: draft.task_type,
        task_prompt: draft.task_prompt.trim(),
        correct_answer:
          draft.task_type === 'question' && draft.correct_answer.trim()
            ? draft.correct_answer.trim()
            : null,
        points: draft.points,
      })
      setPending(null)
      setDraft(emptyDraft)
      refresh()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Opslaan mislukt')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Dit punt verwijderen?')) return
    await deletePoint(id)
    refresh()
  }

  return (
    <div className="flex h-full flex-col md:flex-row">
      <div className="relative h-1/2 md:h-full md:flex-1">
        <MapView center={center} zoom={15} className="h-full w-full">
          <ClickCatcher onClick={setPending} />
          {points.map((p) => (
            <PointMarker key={p.id} point={p} showRadius />
          ))}
          {pending && (
            <PointMarker
              point={{
                id: '__new',
                game_id: game.id,
                name: 'Nieuw punt',
                lat: pending.lat,
                lng: pending.lng,
                radius_m: draft.radius_m,
                task_type: draft.task_type,
                task_prompt: '',
                correct_answer: null,
                points: draft.points,
              }}
              showRadius
            />
          )}
        </MapView>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] p-3 text-center">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-700 shadow">
            Tik op de kaart om een punt te plaatsen
          </span>
        </div>
      </div>

      <aside className="h-1/2 overflow-y-auto border-t bg-white p-4 md:h-full md:w-96 md:border-l md:border-t-0">
        {pending ? (
          <div className="space-y-3">
            <h2 className="font-bold text-gray-900">Nieuw punt</h2>
            <p className="text-xs text-gray-500">
              📍 {pending.lat.toFixed(5)}, {pending.lng.toFixed(5)}
            </p>

            <Field label="Naam">
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="input"
                placeholder="bv. Het Belfort"
              />
            </Field>

            <Field label="Type opdracht">
              <select
                value={draft.task_type}
                onChange={(e) => setDraft({ ...draft, task_type: e.target.value as TaskType })}
                className="input"
              >
                {Object.entries(TYPE_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Opdracht / vraag">
              <textarea
                value={draft.task_prompt}
                onChange={(e) => setDraft({ ...draft, task_prompt: e.target.value })}
                rows={3}
                className="input"
                placeholder="Wat moeten de spelers doen?"
              />
            </Field>

            {draft.task_type === 'question' && (
              <Field label="Juist antwoord (optioneel, voor jezelf)">
                <input
                  value={draft.correct_answer}
                  onChange={(e) => setDraft({ ...draft, correct_answer: e.target.value })}
                  className="input"
                />
              </Field>
            )}

            <div className="flex gap-3">
              <Field label="Punten">
                <input
                  type="number"
                  value={draft.points}
                  onChange={(e) => setDraft({ ...draft, points: Number(e.target.value) })}
                  className="input"
                />
              </Field>
              <Field label="Straal (m)">
                <input
                  type="number"
                  value={draft.radius_m}
                  onChange={(e) => setDraft({ ...draft, radius_m: Number(e.target.value) })}
                  className="input"
                />
              </Field>
            </div>

            <div className="flex gap-2">
              <Button block onClick={save} disabled={saving}>
                {saving ? 'Opslaan…' : 'Punt opslaan'}
              </Button>
              <Button variant="ghost" onClick={() => setPending(null)}>
                Annuleer
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">Punten</h2>
              <Badge tone="brand">{points.length}</Badge>
            </div>
            {points.length === 0 ? (
              <p className="text-sm text-gray-500">Nog geen punten. Tik op de kaart.</p>
            ) : (
              <ul className="space-y-2">
                {points.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      <p className="truncate text-xs text-gray-500">
                        {TYPE_LABEL[p.task_type]} · {p.points} ptn · {p.task_prompt}
                      </p>
                    </div>
                    <button
                      onClick={() => remove(p.id)}
                      className="shrink-0 text-sm text-red-500 hover:text-red-700"
                    >
                      Verwijder
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </aside>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block flex-1">
      <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
      {children}
    </label>
  )
}
