import { createStore, del, get, set } from 'idb-keyval'
import type { SaveData } from '../types/game'
import { clamp } from '../features/cat/catLogic'

const SAVE_KEY = 'save-slot-1'

// Tạo store lười: chỉ mở IndexedDB khi thực sự cần.
let store: ReturnType<typeof createStore> | null = null
const db = () => (store ??= createStore('my-little-cozy-home', 'saves'))

export function createNewSave(catName: string, now = Date.now()): SaveData {
  return {
    version: 1,
    createdAt: now,
    lastPlayedAt: now,
    cat: {
      name: catName.trim() || 'Mochi',
      stats: { fullness: 70, mood: 75, energy: 80 },
      bondPoints: 0,
    },
    stats: { pets: 0, meals: 0, plays: 0, talks: 0 },
    settings: { language: 'vi', soundOn: true },
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)

/**
 * Kiểm tra và chuẩn hóa dữ liệu đọc được (từ IndexedDB hoặc file nhập).
 * Trường nào thiếu hay sai thì lấy giá trị mặc định, không làm hỏng game.
 * Trả về null nếu dữ liệu hoàn toàn không phải bản lưu.
 */
export function normalizeSave(raw: unknown): SaveData | null {
  if (!isObj(raw) || raw.version !== 1 || !isObj(raw.cat)) return null
  const base = createNewSave(typeof raw.cat.name === 'string' ? raw.cat.name : 'Mochi')
  const cat = raw.cat
  const stats = isObj(cat.stats) ? cat.stats : {}
  const player = isObj(raw.stats) ? raw.stats : {}
  const settings = isObj(raw.settings) ? raw.settings : {}
  return {
    version: 1,
    createdAt: num(raw.createdAt, base.createdAt),
    lastPlayedAt: num(raw.lastPlayedAt, base.lastPlayedAt),
    cat: {
      name: base.cat.name.slice(0, 20),
      stats: {
        fullness: clamp(num(stats.fullness, base.cat.stats.fullness)),
        mood: clamp(num(stats.mood, base.cat.stats.mood)),
        energy: clamp(num(stats.energy, base.cat.stats.energy)),
      },
      bondPoints: Math.max(0, num(cat.bondPoints, 0)),
    },
    stats: {
      pets: Math.max(0, num(player.pets, 0)),
      meals: Math.max(0, num(player.meals, 0)),
      plays: Math.max(0, num(player.plays, 0)),
      talks: Math.max(0, num(player.talks, 0)),
    },
    settings: {
      language: 'vi',
      soundOn: typeof settings.soundOn === 'boolean' ? settings.soundOn : true,
    },
  }
}

export async function loadGame(): Promise<SaveData | null> {
  try {
    return normalizeSave(await get(SAVE_KEY, db()))
  } catch (err) {
    console.warn('[save] Không đọc được bản lưu', err)
    return null
  }
}

export async function saveGame(data: SaveData): Promise<boolean> {
  try {
    await set(SAVE_KEY, data, db())
    return true
  } catch (err) {
    console.warn('[save] Không lưu được game', err)
    return false
  }
}

export async function deleteSave(): Promise<void> {
  await del(SAVE_KEY, db())
}
