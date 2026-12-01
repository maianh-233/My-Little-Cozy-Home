import { useGameStore } from '../../stores/gameStore'

const TONE = {
  info: 'bg-white',
  success: 'bg-mint',
  warn: 'bg-butter',
} as const

/** Thông báo nhỏ nổi lên rồi tự biến mất. */
export function Toasts() {
  const toasts = useGameStore((s) => s.toasts)
  const dismiss = useGameStore((s) => s.dismissToast)
  return (
    <ul aria-live="polite" className="pointer-events-none flex flex-col items-center gap-1.5">
      {toasts.map((x) => (
        <li key={x.id}>
          <button
            type="button"
            onClick={() => dismiss(x.id)}
            className={`pointer-events-auto animate-pop-in cursor-pointer rounded-full px-4 py-1.5 text-sm font-extrabold shadow-cozy ring-2 ring-white ${TONE[x.tone]}`}
          >
            {x.text}
          </button>
        </li>
      ))}
    </ul>
  )
}
