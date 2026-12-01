import { lazy, Suspense, useEffect } from 'react'
import { useGameStore } from '../stores/gameStore'
import { loadGame } from '../services/saveService'
import { startAutosave } from '../services/autosave'
import { startAudioBridge } from '../services/audioBridge'
import { TitleScreen } from '../components/dialogs/TitleScreen'
import { t } from '../i18n'

const loadGameScreen = () => import('../components/game-ui/GameScreen')
const GameScreen = lazy(() => loadGameScreen().then((m) => ({ default: m.GameScreen })))

/** Tải trước màn chơi và Phaser lúc rảnh, để bấm "Bắt đầu" là vào ngay. */
function prefetchGame() {
  const run = () => {
    void loadGameScreen()
    void import('../game/createGame')
  }
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 3000 })
  else setTimeout(run, 1500)
}

export function App() {
  const screen = useGameStore((s) => s.screen)
  const setExistingSave = useGameStore((s) => s.setExistingSave)

  useEffect(() => {
    let cancelled = false
    loadGame().then((save) => {
      if (!cancelled) setExistingSave(save)
    })
    return () => {
      cancelled = true
    }
  }, [setExistingSave])

  useEffect(() => startAutosave(), [])
  useEffect(() => startAudioBridge(), [])
  useEffect(prefetchGame, [])

  const loading = (
    <div className="grid h-full place-items-center text-lg font-bold text-cocoa-soft">
      <p className="animate-float">{t.loading}</p>
    </div>
  )
  if (screen === 'loading') return loading
  if (screen === 'title') return <TitleScreen />
  return (
    <Suspense fallback={loading}>
      <GameScreen />
    </Suspense>
  )
}
