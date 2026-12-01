import { useEffect, useState } from 'react'
import { PhaserGame } from './PhaserGame'
import { StatusPanel } from './StatusPanel'
import { ActionBar, ActivityPill } from './ActionBar'
import { useGameStore } from '../../stores/gameStore'
import { saveNow } from '../../services/autosave'
import { gameBus } from '../../utils/eventBus'
import { t } from '../../i18n'

const HINT_MS = 9000

export function GameScreen() {
  const [ready, setReady] = useState(false)
  const [showHints, setShowHints] = useState(true)
  const backToTitle = useGameStore((s) => s.backToTitle)
  const saved = useSavedFlash()

  useEffect(() => gameBus.on('ready', () => setReady(true)), [])

  useEffect(() => {
    if (!ready) return
    const id = setTimeout(() => setShowHints(false), HINT_MS)
    return () => clearTimeout(id)
  }, [ready])

  const goHome = async () => {
    await saveNow()
    backToTitle()
  }

  return (
    <main className="relative h-full w-full overflow-hidden bg-blush">
      <PhaserGame />

      {!ready && (
        <div className="absolute inset-0 grid place-items-center bg-blush text-lg font-bold text-cocoa-soft">
          <p className="animate-float">{t.loading}</p>
        </div>
      )}

      {ready && (
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-4">
          <div className="flex items-start justify-between gap-3">
            <StatusPanel />
            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={goHome}
                title={t.menu.home}
                aria-label={t.menu.home}
                className="pointer-events-auto grid size-12 cursor-pointer place-items-center rounded-full bg-cream/90 text-2xl shadow-cozy ring-2 ring-white transition hover:-translate-y-0.5 active:translate-y-0.5"
              >
                🏠
              </button>
              <span
                className={`rounded-full bg-mint px-3 py-1 text-xs font-extrabold shadow-cozy transition-opacity duration-500 ${saved ? 'opacity-100' : 'opacity-0'}`}
                aria-live="polite"
              >
                {saved ? t.menu.saved : ''}
              </span>
            </div>
          </div>

          {/* Giữa phía trên: trạng thái mèo và gợi ý, để không che sàn nhà. */}
          <div className="absolute left-1/2 top-3 hidden -translate-x-1/2 flex-col items-center gap-1.5 sm:top-4 md:flex">
            <ActivityPill />
            {showHints && (
              <ul className="animate-pop-in space-y-1 text-center text-sm font-bold text-cocoa">
                <li className="rounded-full bg-white/80 px-4 py-1 shadow-cozy">✨ {t.hints.pet}</li>
                <li className="rounded-full bg-white/80 px-4 py-1 shadow-cozy">🧶 {t.hints.yarn}</li>
              </ul>
            )}
          </div>

          <div className="flex flex-col items-center gap-2 short:absolute short:right-2 short:top-1/2 short:-translate-y-1/2">
            <div className="md:hidden short:hidden">
              <ActivityPill />
            </div>
            <ActionBar />
          </div>
        </div>
      )}
    </main>
  )
}

/** Hiện "Đã lưu ♡" trong chốc lát mỗi khi game vừa được lưu. */
function useSavedFlash(): boolean {
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    let id: ReturnType<typeof setTimeout> | undefined
    const unsub = useGameStore.subscribe((s, prev) => {
      if (s.save && prev.save && s.save.lastPlayedAt !== prev.save.lastPlayedAt) {
        setFlash(true)
        clearTimeout(id)
        id = setTimeout(() => setFlash(false), 1600)
      }
    })
    return () => {
      unsub()
      clearTimeout(id)
    }
  }, [])
  return flash
}
