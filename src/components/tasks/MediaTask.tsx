import { useRef, useState } from 'react'
import Button from '../ui/Button'

interface MediaTaskProps {
  kind: 'photo' | 'video'
  onSubmit: (file: File) => void
  submitting: boolean
}

/** Foto- of video-opdracht: opent de camera op gsm en toont een voorbeeld. */
export default function MediaTask({ kind, onSubmit, submitting }: MediaTaskProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    setFile(f)
    setPreview(f ? URL.createObjectURL(f) : null)
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept={kind === 'photo' ? 'image/*' : 'video/*'}
        capture="environment"
        className="hidden"
        onChange={handleSelect}
      />

      {preview ? (
        kind === 'photo' ? (
          <img src={preview} alt="voorbeeld" className="max-h-72 w-full rounded-xl object-cover" />
        ) : (
          <video src={preview} controls className="max-h-72 w-full rounded-xl" />
        )
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-brand hover:text-brand"
        >
          <span className="text-4xl">{kind === 'photo' ? '📸' : '🎥'}</span>
          <span className="text-sm font-medium">
            Tik om {kind === 'photo' ? 'een foto te maken' : 'te filmen'}
          </span>
        </button>
      )}

      {preview && (
        <Button variant="secondary" block onClick={() => inputRef.current?.click()}>
          Opnieuw {kind === 'photo' ? 'fotograferen' : 'filmen'}
        </Button>
      )}

      <Button block disabled={!file || submitting} onClick={() => file && onSubmit(file)}>
        {submitting ? 'Versturen…' : 'Inzenden'}
      </Button>
    </div>
  )
}
