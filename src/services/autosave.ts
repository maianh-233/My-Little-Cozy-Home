import { useGameStore } from '../stores/gameStore'
import { saveGame } from './saveService'

const PERIODIC_SAVE_MS = 20_000
const IMPORTANT_SAVE_DELAY_MS = 600

let saving = false
let importantTimer: ReturnType<typeof setTimeout> | undefined

/** Lưu ngay nếu có thay đổi. */
export async function saveNow(): Promise<void> {
  const { save, dirty, screen, markSaved } = useGameStore.getState()
  if (!save || !dirty || screen !== 'playing' || saving) return
  saving = true
  const at = Date.now()
  try {
    if (await saveGame({ ...save, lastPlayedAt: at })) markSaved(at)
  } finally {
    saving = false
  }
}

/** Gọi sau một hành động quan trọng (cho ăn, chơi…): lưu gần như ngay lập tức. */
export function saveSoon(): void {
  clearTimeout(importantTimer)
  importantTimer = setTimeout(() => void saveNow(), IMPORTANT_SAVE_DELAY_MS)
}

/** Bật tự động lưu. Trả về hàm tắt. */
export function startAutosave(): () => void {
  const interval = setInterval(() => void saveNow(), PERIODIC_SAVE_MS)
  const onHide = () => {
    if (document.visibilityState === 'hidden') void saveNow()
  }
  document.addEventListener('visibilitychange', onHide)
  window.addEventListener('pagehide', onHide)
  return () => {
    clearInterval(interval)
    clearTimeout(importantTimer)
    document.removeEventListener('visibilitychange', onHide)
    window.removeEventListener('pagehide', onHide)
  }
}
