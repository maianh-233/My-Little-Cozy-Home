import { useEffect, useId, useRef, type ReactNode } from 'react'
import { t } from '../../i18n'

interface Props {
  title: ReactNode
  onClose: () => void
  children: ReactNode
  /** Nội dung phụ ở góc phải tiêu đề (ví dụ số xu). */
  aside?: ReactNode
  size?: 'md' | 'lg'
}

/** Hộp thoại dễ thương, đóng bằng Esc hoặc bấm ra ngoài. */
export function Modal({ title, onClose, children, aside, size = 'lg' }: Props) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-cocoa/25 p-3 backdrop-blur-[2px]"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[90dvh] w-full animate-pop-in flex-col overflow-hidden rounded-[2rem] bg-cream shadow-cozy ring-4 ring-white ${size === 'lg' ? 'max-w-3xl' : 'max-w-md'}`}
      >
        <header className="flex items-center gap-3 border-b-2 border-beige px-5 py-3">
          <h2 id={titleId} className="flex-1 text-xl font-extrabold text-pink-deep">
            {title}
          </h2>
          {aside}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="grid size-9 cursor-pointer place-items-center rounded-full bg-white text-lg font-extrabold shadow-cozy ring-2 ring-beige transition hover:bg-blush focus-visible:outline-3 focus-visible:outline-lavender-deep"
          >
            ✕
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      </section>
    </div>
  )
}
