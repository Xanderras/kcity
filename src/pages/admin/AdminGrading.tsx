import { useEffect, useState } from 'react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import { gradeSubmission, listGameSubmissions } from '../../lib/data'
import { useAdminGame } from './AdminLayout'
import type { SubmissionStatus, SubmissionWithRefs } from '../../types'

type Filter = 'pending' | 'approved' | 'rejected' | 'all'

const STATUS_TONE: Record<SubmissionStatus, 'amber' | 'green' | 'red'> = {
  pending: 'amber',
  approved: 'green',
  rejected: 'red',
}
const STATUS_LABEL: Record<SubmissionStatus, string> = {
  pending: 'Te beoordelen',
  approved: 'Goedgekeurd',
  rejected: 'Afgekeurd',
}

export default function AdminGrading() {
  const { game } = useAdminGame()
  const [subs, setSubs] = useState<SubmissionWithRefs[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('pending')
  const [busy, setBusy] = useState<string | null>(null)

  function refresh() {
    setLoading(true)
    listGameSubmissions(game.id)
      .then(setSubs)
      .catch(console.error)
      .finally(() => setLoading(false))
  }
  useEffect(refresh, [game.id])

  async function grade(sub: SubmissionWithRefs, status: Exclude<SubmissionStatus, 'pending'>) {
    setBusy(sub.id)
    try {
      const pts = sub.point?.points ?? 0
      await gradeSubmission(sub, status, pts)
      refresh()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Beoordelen mislukt')
    } finally {
      setBusy(null)
    }
  }

  const filtered = subs.filter((s) => filter === 'all' || s.status === filter)
  const counts = {
    pending: subs.filter((s) => s.status === 'pending').length,
    approved: subs.filter((s) => s.status === 'approved').length,
    rejected: subs.filter((s) => s.status === 'rejected').length,
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="mx-auto max-w-3xl">
        {/* Filters */}
        <div className="mb-4 flex flex-wrap gap-2">
          {(['pending', 'approved', 'rejected', 'all'] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                filter === f ? 'bg-brand text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {f === 'all' ? 'Alles' : STATUS_LABEL[f]}
              {f !== 'all' && ` (${counts[f]})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner label="Inzendingen laden…" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-gray-500">Geen inzendingen in deze categorie.</p>
        ) : (
          <ul className="space-y-3">
            {filtered.map((sub) => (
              <li key={sub.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-gray-900">{sub.team?.name ?? 'Onbekend team'}</p>
                    <p className="text-sm text-gray-500">
                      {sub.point?.name} · {sub.point?.points} ptn
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[sub.status]}>{STATUS_LABEL[sub.status]}</Badge>
                </div>

                <p className="mb-2 text-sm italic text-gray-600">“{sub.point?.task_prompt}”</p>

                {/* Inzending */}
                {sub.type === 'photo' && sub.media_url && (
                  <a href={sub.media_url} target="_blank" rel="noreferrer">
                    <img
                      src={sub.media_url}
                      alt="inzending"
                      className="max-h-80 w-full rounded-xl object-contain"
                    />
                  </a>
                )}
                {sub.type === 'video' && sub.media_url && (
                  <video src={sub.media_url} controls className="max-h-80 w-full rounded-xl" />
                )}
                {sub.type === 'question' && (
                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-gray-900">{sub.text_answer}</p>
                    {sub.point?.correct_answer && (
                      <p className="mt-1 text-xs text-gray-500">
                        Verwacht: {sub.point.correct_answer}
                      </p>
                    )}
                  </div>
                )}

                {/* Acties */}
                <div className="mt-3 flex gap-2">
                  <Button
                    block
                    onClick={() => grade(sub, 'approved')}
                    disabled={busy === sub.id}
                  >
                    ✅ Goedkeuren (+{sub.point?.points})
                  </Button>
                  <Button
                    variant="danger"
                    block
                    onClick={() => grade(sub, 'rejected')}
                    disabled={busy === sub.id}
                  >
                    ❌ Afkeuren
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
