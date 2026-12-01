import { createStore, del, get, set } from 'idb-keyval'
import type { Location, PlacedItem, Plot, SaveData } from '../types/game'
import { clamp } from '../features/cat/catLogic'
import { DEFAULT_FLOOR, DEFAULT_WALLPAPER, getItem, isCrop, isPlaceable, isUnique } from '../features/catalog/items'
import { canPlace, clampPlacement, defaultGardenPlaced, defaultHomePlaced } from '../features/home/placement'
import { emptyPlot, PLOT_COUNT, READY_STAGE } from '../features/garden/gardenLogic'

const SAVE_KEY = 'save-slot-1'

// Tạo store lười: chỉ mở IndexedDB khi thực sự cần.
let store: ReturnType<typeof createStore> | null = null
const db = () => (store ??= createStore('my-little-cozy-home', 'saves'))

/** Quà khởi đầu: ít xu và hạt giống để ra vườn ngay. */
export const STARTING_COINS = 150
const STARTING_INVENTORY: Record<string, number> = { seed_tulip: 3, seed_carrot: 3 }

export function createNewSave(catName: string, now = Date.now()): SaveData {
  return {
    version: 2,
    createdAt: now,
    lastPlayedAt: now,
    cat: {
      name: catName.trim() || 'Mochi',
      stats: { fullness: 70, mood: 75, energy: 80 },
      bondPoints: 0,
    },
    stats: { pets: 0, meals: 0, plays: 0, talks: 0 },
    settings: { language: 'vi', soundOn: true },
    coins: STARTING_COINS,
    inventory: { ...STARTING_INVENTORY },
    owned: [DEFAULT_WALLPAPER, DEFAULT_FLOOR],
    home: { wallpaper: DEFAULT_WALLPAPER, floor: DEFAULT_FLOOR, placed: defaultHomePlaced() },
    garden: { plots: Array.from({ length: PLOT_COUNT }, emptyPlot), placed: defaultGardenPlaced() },
    outfit: { hat: null, neck: null },
    discovered: [],
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)

function normalizePlaced(raw: unknown, loc: Location, fallback: PlacedItem[]): PlacedItem[] {
  if (!Array.isArray(raw)) return fallback
  const seen = new Set<string>()
  const out: PlacedItem[] = []
  for (const p of raw) {
    if (!isObj(p)) continue
    const uid = str(p.uid)
    const item = getItem(str(p.itemId) ?? '')
    if (!uid || seen.has(uid) || !isPlaceable(item) || !canPlace(loc, item)) continue
    seen.add(uid)
    const pos = clampPlacement(loc, item, num(p.x, 640), num(p.y, 560))
    out.push({ uid, itemId: item.id, ...pos, flip: p.flip === true })
  }
  return out
}

function normalizePlots(raw: unknown): Plot[] {
  const list = Array.isArray(raw) ? raw : []
  return Array.from({ length: PLOT_COUNT }, (_, i) => {
    const p = list[i]
    if (!isObj(p) || !isCrop(getItem(str(p.cropId) ?? ''))) return emptyPlot()
    return {
      cropId: p.cropId as string,
      stage: Math.min(READY_STAGE, Math.max(0, Math.floor(num(p.stage, 0)))),
      watered: p.watered === true,
      stageStartedAt: num(p.stageStartedAt, 0),
    }
  })
}

function normalizeInventory(raw: unknown): Record<string, number> {
  if (!isObj(raw)) return {}
  const out: Record<string, number> = {}
  for (const [id, n] of Object.entries(raw)) {
    const item = getItem(id)
    const count = Math.floor(num(n, 0))
    if (item && !isUnique(item) && count > 0) out[id] = count
  }
  return out
}

/**
 * Kiểm tra và chuẩn hóa dữ liệu đọc được (từ IndexedDB hoặc file nhập).
 * Trường nào thiếu hay sai thì lấy giá trị mặc định, không làm hỏng game.
 * Bản lưu phiên bản 1 (Phase 1) được nâng cấp lên phiên bản 2.
 * Trả về null nếu dữ liệu hoàn toàn không phải bản lưu.
 */
export function normalizeSave(raw: unknown): SaveData | null {
  if (!isObj(raw) || (raw.version !== 1 && raw.version !== 2) || !isObj(raw.cat)) return null
  const base = createNewSave(typeof raw.cat.name === 'string' ? raw.cat.name : 'Mochi')
  const cat = raw.cat
  const stats = isObj(cat.stats) ? cat.stats : {}
  const player = isObj(raw.stats) ? raw.stats : {}
  const settings = isObj(raw.settings) ? raw.settings : {}
  const isV1 = raw.version === 1
  const home = isObj(raw.home) ? raw.home : {}
  const garden = isObj(raw.garden) ? raw.garden : {}
  const outfit = isObj(raw.outfit) ? raw.outfit : {}

  const owned = new Set<string>(base.owned)
  if (Array.isArray(raw.owned)) {
    for (const id of raw.owned) if (typeof id === 'string' && isUnique(getItem(id))) owned.add(id)
  }
  const ownedOf = (v: unknown, category: string, fallback: string | null) => {
    const id = str(v)
    return id && owned.has(id) && getItem(id)?.category === category ? id : fallback
  }

  return {
    version: 2,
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
    // Người chơi từ Phase 1 cũng nhận quà khởi đầu.
    coins: isV1 ? base.coins : Math.max(0, Math.floor(num(raw.coins, base.coins))),
    inventory: isV1 ? base.inventory : normalizeInventory(raw.inventory),
    owned: [...owned],
    home: {
      wallpaper: ownedOf(home.wallpaper, 'wallpaper', DEFAULT_WALLPAPER)!,
      floor: ownedOf(home.floor, 'floor', DEFAULT_FLOOR)!,
      placed: isV1 ? base.home.placed : normalizePlaced(home.placed, 'home', base.home.placed),
    },
    garden: {
      plots: normalizePlots(garden.plots),
      placed: isV1 ? base.garden.placed : normalizePlaced(garden.placed, 'garden', base.garden.placed),
    },
    outfit: {
      hat: ownedOf(outfit.hat, 'hat', null),
      neck: ownedOf(outfit.neck, 'neck', null),
    },
    discovered: Array.isArray(raw.discovered)
      ? [...new Set(raw.discovered.filter((id): id is string => typeof id === 'string' && isCrop(getItem(id))))]
      : [],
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
