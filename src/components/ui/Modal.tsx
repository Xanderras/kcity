import type { ReactNode } from 'react'

interface ModalProps {
  open: boolean
  title?: string
  onClose?: () => void
  children: ReactNode
}

/** Bottom-sheet stijl modal, fijn op mobiel. */
export default function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl">
        {title && (
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-full p-1 text-2xl leading-none text-gray-400 hover:text-gray-600"
                aria-label="Sluiten"
              >
                ×
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
