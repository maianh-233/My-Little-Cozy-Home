import { useCallback, useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getItem } from '../../features/catalog/items'
import { pickFish } from '../../features/minigames/activities'
import { Modal } from '../common/Modal'
import { ItemThumb } from '../common/ItemThumb'
import { CozyButton } from '../common/CozyButton'
import { sfx } from '../../services/audio'
import { t } from '../../i18n'

type Phase = 'idle' | 'waiting' | 'bite' | 'caught' | 'missed' | 'early'

/** Thời gian cá cắn câu (ms) để kịp kéo lên. Rộng rãi để không áp lực. */
const BITE_WINDOW = 1300

/** Câu cá: thả câu, chờ phao chìm, bấm kéo kịp lúc. Trượt thì thử lại, không mất gì. */
export function FishingGame() {
  const closePanel = useGameStore((s) => s.closePanel)
  const catchFish = useGameStore((s) => s.catchFish)
  const [phase, setPhase] = useState<Phase>('idle')
  const [fish, setFish] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const act = useCallback(() => {
    clearTimeout(timer.current)
    if (phase === 'waiting') {
      setPhase('early')
      return
    }
    if (phase === 'bite') {
      const id = pickFish()
      catchFish(id)
      setFish(id)
      setPhase('caught')
      sfx('harvest')
      return
    }
    // Thả câu
    sfx('plop')
    setFish(null)
    setPhase('waiting')
    timer.current = setTimeout(
      () => {
        setPhase('bite')
        sfx('blip')
        timer.current = setTimeout(() => setPhase('missed'), BITE_WINDOW)
      },
      1500 + Math.random() * 3000,
    )
  }, [phase, catchFish])

  // Phím cách cũng dùng để thả câu / kéo.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        act()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [act])

  const message =
    phase === 'waiting'
      ? t.fishing.waiting
      : phase === 'bite'
        ? t.fishing.bite
        : phase === 'caught' && fish
          ? t.fishing.caught(getItem(fish)?.name ?? '')
          : phase === 'missed'
            ? t.fishing.missed
            : phase === 'early'
              ? t.fishing.tooEarly
              : ' '

  const bobberClass = phase === 'bite' ? 'translate-y-3 scale-90' : phase === 'waiting' ? 'animate-float' : ''

  return (
    <Modal title={`🎣 ${t.fishing.title}`} onClose={closePanel} size="md">
      <div className="flex flex-col items-center gap-4 short:gap-2">
        <div className="relative h-56 w-full overflow-hidden short:h-36 rounded-[2rem] bg-gradient-to-b from-sky-100 to-[#d4efc4] ring-4 ring-white shadow-cozy">
          <div className="absolute inset-x-6 bottom-6 top-20 rounded-[50%] bg-[#9fd0ea] ring-4 ring-[#7fbedd]" />
          <div className="absolute inset-x-16 bottom-14 top-28 rounded-[50%] border-2 border-white/60" />
          <span className="absolute left-4 top-6 text-3xl" aria-hidden>
            🌳
          </span>
          <span className="absolute right-6 top-10 text-2xl" aria-hidden>
            🌸
          </span>
          {phase !== 'idle' && phase !== 'caught' && (
            <span className={`absolute left-1/2 top-[58%] -translate-x-1/2 text-3xl transition-transform duration-150 ${bobberClass}`} aria-hidden>
              🔴
            </span>
          )}
          {phase === 'bite' && (
            <span className="absolute left-1/2 top-[34%] -translate-x-1/2 animate-pop-in text-4xl font-extrabold text-pink-deep" aria-hidden>
              ❗
            </span>
          )}
          {phase === 'caught' && fish && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pop-in">
              <ItemThumb id={fish} className="size-24 animate-float" />
            </div>
          )}
        </div>
        <p aria-live="polite" className="min-h-6 font-extrabold">
          {message}
        </p>
        <CozyButton onClick={act} autoFocus className={phase === 'bite' ? 'animate-pop-in bg-[#d95b80]' : ''}>
          {phase === 'waiting' || phase === 'bite' ? t.fishing.pull : t.fishing.cast}
        </CozyButton>
      </div>
    </Modal>
  )
}
