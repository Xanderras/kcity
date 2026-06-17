import { useState } from 'react'
import Button from '../ui/Button'

interface QuestionTaskProps {
  onSubmit: (answer: string) => void
  submitting: boolean
}

export default function QuestionTask({ onSubmit, submitting }: QuestionTaskProps) {
  const [answer, setAnswer] = useState('')

  return (
    <div className="space-y-4">
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={3}
        placeholder="Typ jullie antwoord…"
        className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
      />
      <Button block disabled={!answer.trim() || submitting} onClick={() => onSubmit(answer.trim())}>
        {submitting ? 'Versturen…' : 'Antwoord inzenden'}
      </Button>
    </div>
  )
}
