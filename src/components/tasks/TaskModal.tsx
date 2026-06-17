import { useEffect, useState } from 'react'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'
import MediaTask from './MediaTask'
import QuestionTask from './QuestionTask'
import { createSubmission } from '../../lib/data'
import type { Point } from '../../types'

interface TaskModalProps {
  point: Point | null
  teamId: string
  onClose: () => void
  /** Wordt aangeroepen wanneer de inzending gelukt is. */
  onSubmitted: (pointId: string) => void
}

const TYPE_LABEL: Record<Point['task_type'], string> = {
  photo: '📸 Foto-opdracht',
  video: '🎥 Video-opdracht',
  question: '❓ Vraag',
}

export default function TaskModal({ point, teamId, onClose, onSubmitted }: TaskModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  // Reset de status telkens een ander punt geopend wordt.
  useEffect(() => {
    setSubmitting(false)
    setError(null)
    setDone(false)
  }, [point?.id])

  if (!point) return null

  async function submit(opts: { textAnswer?: string; mediaFile?: File }) {
    if (!point) return
    setSubmitting(true)
    setError(null)
    try {
      await createSubmission({
        teamId,
        pointId: point.id,
        type: point.task_type,
        textAnswer: opts.textAnswer ?? null,
        mediaFile: opts.mediaFile ?? null,
      })
      setDone(true)
      onSubmitted(point.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inzenden mislukt. Probeer opnieuw.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={!!point} title={point.name} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge tone="brand">{TYPE_LABEL[point.task_type]}</Badge>
          <Badge tone="amber">{point.points} punten</Badge>
        </div>

        <p className="text-gray-700">{point.task_prompt}</p>

        {done ? (
          <div className="rounded-xl bg-green-50 p-4 text-center">
            <div className="text-3xl">✅</div>
            <p className="mt-1 font-semibold text-green-700">Ingezonden!</p>
            <p className="text-sm text-green-600">
              De beheerder beoordeelt jullie inzending. Op naar het volgende punt!
            </p>
          </div>
        ) : (
          <>
            {error && <p className="text-sm font-medium text-red-600">{error}</p>}
            {point.task_type === 'question' ? (
              <QuestionTask
                key={point.id}
                onSubmit={(a) => submit({ textAnswer: a })}
                submitting={submitting}
              />
            ) : (
              <MediaTask
                key={point.id}
                kind={point.task_type}
                onSubmit={(f) => submit({ mediaFile: f })}
                submitting={submitting}
              />
            )}
          </>
        )}
      </div>
    </Modal>
  )
}
