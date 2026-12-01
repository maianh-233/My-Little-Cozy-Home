import { useEffect } from 'react'
import { useGameStore } from '../stores/gameStore'
import { loadGame } from '../services/saveService'
import { startAutosave } from '../services/autosave'
import { startAudioBridge } from '../services/audioBridge'
import { TitleScreen } from '../components/dialogs/TitleScreen'
import { GameScreen } from '../components/game-ui/GameScreen'
import { t } from '../i18n'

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

  if (screen === 'loading') {
    return (
      <div className="grid h-full place-items-center text-lg font-bold text-cocoa-soft">
        <p className="animate-float">{t.loading}</p>
      </div>
    )
  }
  return screen === 'title' ? <TitleScreen /> : <GameScreen />
}
