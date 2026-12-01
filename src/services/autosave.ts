import { useGameStore } from '../stores/gameStore'
import { saveGame } from './saveService'
import type { Plot } from '../types/game'

const PERIODIC_SAVE_MS = 20_000
const IMPORTANT_SAVE_DELAY_MS = 600

let inFlight: Promise<void> | null = null
let importantTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Lưu ngay nếu có thay đổi.
 * Nếu đang có lần lưu khác chạy dở thì chờ nó xong rồi lưu tiếp bản mới nhất,
 * để thao tác như thoát game không bỏ sót thay đổi cuối cùng.
 */
export function saveNow(): Promise<void> {
  if (inFlight) return inFlight.then(saveNow)
  const { save, dirty, screen, markSaved } = useGameStore.getState()
  if (!save || !dirty || screen !== 'playing') return Promise.resolve()
  const at = Date.now()
  inFlight = (async () => {
    try {
      if (await saveGame({ ...save, lastPlayedAt: at })) markSaved(at, save)
    } finally {
      inFlight = null
    }
  })()
  return inFlight
}

/** Gọi sau một hành động quan trọng (cho ăn, chơi…): lưu gần như ngay lập tức. */
export function saveSoon(): void {
  clearTimeout(importantTimer)
  importantTimer = setTimeout(() => void saveNow(), IMPORTANT_SAVE_DELAY_MS)
}

/** Người chơi gieo hạt hoặc tưới cây (khác với cây tự lớn theo thời gian). */
function plotsChangedByPlayer(a: Plot[], b: Plot[]): boolean {
  if (a === b) return false
  return a.some((p, i) => p.cropId !== b[i]?.cropId || (p.watered && !b[i]?.watered))
}

/** Bật tự động lưu. Trả về hàm tắt. */
export function startAutosave(): () => void {
  const interval = setInterval(() => void saveNow(), PERIODIC_SAVE_MS)
  const onHide = () => {
    if (document.visibilityState === 'hidden') void saveNow()
  }
  document.addEventListener('visibilitychange', onHide)
  window.addEventListener('pagehide', onHide)
  // Thay đổi quan trọng (mua bán, trồng cây, trang trí, thay đồ) thì lưu ngay.
  const unsub = useGameStore.subscribe((now, prev) => {
    const a = now.save
    const b = prev.save
    if (!a || !b || a === b) return
    if (
      a.coins !== b.coins ||
      a.inventory !== b.inventory ||
      a.owned !== b.owned ||
      a.home !== b.home ||
      a.garden.placed !== b.garden.placed ||
      a.outfit !== b.outfit ||
      a.discovered !== b.discovered ||
      a.kitchen !== b.kitchen ||
      a.journal !== b.journal ||
      a.photos !== b.photos ||
      a.settings !== b.settings ||
      plotsChangedByPlayer(a.garden.plots, b.garden.plots)
    ) {
      saveSoon()
    }
  })
  return () => {
    unsub()
    clearInterval(interval)
    clearTimeout(importantTimer)
    document.removeEventListener('visibilitychange', onHide)
    window.removeEventListener('pagehide', onHide)
  }
}
