import { useGameStore } from '../../stores/gameStore'
import { gameBus } from '../../utils/eventBus'
import type { CatCommand } from '../../types/game'
import { bondLevel } from '../../features/cat/catLogic'
import { unlockedTricks } from '../../features/cat/bondRewards'
import { t } from '../../i18n'

const ACTIONS: { cmd: Exclude<CatCommand, 'treat'>; icon: string; color: string; needsFree: boolean }[] = [
  { cmd: 'feed', icon: '🐟', color: 'bg-butter', needsFree: true },
  { cmd: 'play', icon: '🧶', color: 'bg-pink', needsFree: true },
  { cmd: 'pet', icon: '🤚', color: 'bg-mint', needsFree: false },
  { cmd: 'talk', icon: '💬', color: 'bg-lavender', needsFree: true },
  { cmd: 'trick', icon: '🎪', color: 'bg-peach', needsFree: true },
]

/** Dòng cho biết mèo đang làm gì. */
export function ActivityPill() {
  const activity = useGameStore((s) => s.activity)
  const name = useGameStore((s) => s.save?.cat.name ?? '')
  return (
    <p
      aria-live="polite"
      className="rounded-full bg-cream/85 px-4 py-1 text-sm font-bold shadow-cozy ring-2 ring-white backdrop-blur"
    >
      {t.activity[activity](name)}
    </p>
  )
}

/** Thanh hành động ở đáy màn hình. */
export function ActionBar() {
  const busy = useGameStore((s) => s.busy)

  // Nút "Làm trò" chỉ hiện khi mèo đã học được ít nhất một trò (thân thiết cấp 2).
  const canTrick = useGameStore((s) => unlockedTricks(bondLevel(s.save?.cat.bondPoints ?? 0).level).length > 0)
  const actions = canTrick ? ACTIONS : ACTIONS.filter((a) => a.cmd !== 'trick')

  return (
    <div className="pointer-events-none flex flex-col items-center gap-2">
      <nav className="pointer-events-auto flex gap-1.5 rounded-full bg-cream/90 p-2 shadow-cozy ring-2 ring-white backdrop-blur sm:gap-3 short:flex-col short:gap-1 short:p-1.5">
        {actions.map((a) => (
          <button
            key={a.cmd}
            type="button"
            disabled={a.needsFree && busy}
            onClick={() => gameBus.emit('command', a.cmd)}
            className={`group flex w-16 cursor-pointer flex-col items-center rounded-full py-2 transition
              hover:-translate-y-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0
              focus-visible:outline-3 focus-visible:outline-lavender-deep sm:w-20 short:w-auto short:p-0.5`}
            title={t.actions[a.cmd]}
          >
            <span
              className={`grid size-11 place-items-center rounded-full text-2xl shadow-cozy ring-2 ring-white transition group-active:shadow-cozy-press sm:size-12 ${a.color}`}
              aria-hidden
            >
              {a.icon}
            </span>
            <span className="mt-1 text-xs font-extrabold short:sr-only">{t.actions[a.cmd]}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
