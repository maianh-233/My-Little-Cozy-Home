import { useGameStore } from '../../stores/gameStore'
import { Modal } from '../common/Modal'
import { CozyButton } from '../common/CozyButton'
import { ExportSaveButton, ImportSaveButton } from './BackupControls'
import { t } from '../../i18n'

/** Cài đặt âm thanh và thoát về màn hình chính. */
export function SettingsModal({ onExit }: { onExit: () => void }) {
  const closePanel = useGameStore((s) => s.closePanel)
  const settings = useGameStore((s) => s.save?.settings)
  const setSettings = useGameStore((s) => s.setSettings)
  const setTour = useGameStore((s) => s.setTour)
  if (!settings) return null

  return (
    <Modal title={`⚙️ ${t.settings.title}`} onClose={closePanel} size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <span className="font-extrabold">🔊 {t.settings.sound}</span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundOn}
            onClick={() => setSettings({ soundOn: !settings.soundOn })}
            className={`relative h-8 w-16 cursor-pointer rounded-full shadow-cozy transition ${settings.soundOn ? 'bg-mint-deep' : 'bg-beige'}`}
          >
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${settings.soundOn ? 'left-9' : 'left-1'}`} />
            <span className="sr-only">{settings.soundOn ? t.settings.on : t.settings.off}</span>
          </button>
        </div>
        <Slider label={`🎵 ${t.settings.music}`} value={settings.musicVolume} disabled={!settings.soundOn} onChange={(v) => setSettings({ musicVolume: v })} />
        <Slider label={`✨ ${t.settings.sfx}`} value={settings.sfxVolume} disabled={!settings.soundOn} onChange={(v) => setSettings({ sfxVolume: v })} />
        <div className="flex flex-col items-center gap-3 border-t-2 border-beige pt-4 text-center">
          <ExportSaveButton className="w-64 text-base" />
          <ImportSaveButton className="w-64 text-base" />
          <p className="max-w-xs text-xs font-bold text-cocoa-soft">{t.backup.hint}</p>
          <CozyButton variant="secondary" className="w-64 text-base" onClick={() => setTour(true)}>
            📖 {t.settings.tour}
          </CozyButton>
          <CozyButton variant="secondary" className="w-64 text-base" onClick={onExit}>
            🚪 {t.settings.exit}
          </CozyButton>
          <p className="mt-1 text-xs font-bold text-cocoa-soft">{t.settings.about}</p>
        </div>
      </div>
    </Modal>
  )
}

function Slider({ label, value, onChange, disabled }: { label: string; value: number; onChange: (v: number) => void; disabled: boolean }) {
  return (
    <label className={`block ${disabled ? 'opacity-50' : ''}`}>
      <span className="mb-1 flex justify-between font-extrabold">
        {label}
        <span className="text-sm text-cocoa-soft">{Math.round(value * 100)}%</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-full cursor-pointer accent-pink-deep"
      />
    </label>
  )
}
