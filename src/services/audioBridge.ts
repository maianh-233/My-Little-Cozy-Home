import { audio, sfx } from './audio'
import { useGameStore } from '../stores/gameStore'
import { weatherAt } from '../features/weather/weather'

/**
 * Nối âm thanh với trạng thái game:
 * - mở khóa ở cú bấm đầu tiên, nhạc nền chỉ chạy khi đang chơi
 * - âm lượng theo cài đặt, tiếng mưa theo thời tiết
 * - vài hiệu ứng chung (chuyển cảnh, nhận xu)
 * Trả về hàm tắt.
 */
export function startAudioBridge(): () => void {
  const apply = () => {
    const { save, screen } = useGameStore.getState()
    const s = save?.settings
    if (!audio.ready) return
    audio.setVolumes(s?.soundOn ?? true, s?.musicVolume ?? 0.5, s?.sfxVolume ?? 0.7)
    if (screen === 'playing' && (s?.soundOn ?? true)) audio.startMusic()
    else audio.stopMusic()
    audio.setRain(screen === 'playing' && (s?.soundOn ?? true) && weatherAt(Date.now()) === 'rain')
  }

  const unlock = () => {
    audio.unlock()
    apply()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)

  const unsub = useGameStore.subscribe((now, prev) => {
    if (now.screen !== prev.screen || now.save?.settings !== prev.save?.settings) apply()
    if (now.location !== prev.location) sfx('whoosh')
    if (now.save && prev.save && now.save.coins > prev.save.coins) sfx('coin')
  })
  const weatherTimer = setInterval(apply, 5000)

  return () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    unsub()
    clearInterval(weatherTimer)
    audio.stopMusic()
    audio.setRain(false)
  }
}
