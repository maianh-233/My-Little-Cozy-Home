import { createStore, del, get, set } from 'idb-keyval'
import type { CoatId, Journal, Location, PhotoMeta, PlacedItem, Plot, SaveData, Sticker } from '../types/game'
import { clamp } from '../features/cat/catLogic'
import { DEFAULT_COAT, isCoat } from '../features/cat/coats'
import { DEFAULT_FLOOR, DEFAULT_WALLPAPER, getItem, isCrop, isPlaceable, isUnique } from '../features/catalog/items'
import { canPlace, clampPlacement, defaultGardenPlaced, defaultHomePlaced } from '../features/home/placement'
import { emptyPlot, PLOT_COUNT, READY_STAGE } from '../features/garden/gardenLogic'
import { getButterfly } from '../features/garden/butterflies'
import { MAX_NOTE, MAX_PHOTOS, MAX_STICKERS } from '../features/journal/photos'

const SAVE_KEY = 'save-slot-1'

// Tạo store lười: chỉ mở IndexedDB khi thực sự cần.
let store: ReturnType<typeof createStore> | null = null
const db = () => (store ??= createStore('my-little-cozy-home', 'saves'))

/** Quà khởi đầu: ít xu và hạt giống để ra vườn ngay. */
export const STARTING_COINS = 150
const STARTING_INVENTORY: Record<string, number> = { seed_tulip: 3, seed_carrot: 3 }
/** Đồ khô để nướng mẻ bánh đầu tiên (cả người chơi cũ cũng nhận khi nâng cấp). */
export const KITCHEN_STARTER: Record<string, number> = { flour: 2, sugar: 2, butter: 1, milk: 1, egg: 1 }

export const DEFAULT_SETTINGS: SaveData['settings'] = { language: 'vi', soundOn: true, musicVolume: 0.5, sfxVolume: 0.7 }

const emptyJournal = (now: number): Journal => ({
  cooked: {},
  fish: {},
  butterflies: [],
  milestones: [{ id: 'first-day', at: now }],
  bestScores: {},
})

const mergeCounts = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v
  return out
}

export function createNewSave(catName: string, now = Date.now(), coat: CoatId = DEFAULT_COAT): SaveData {
  return {
    version: 3,
    createdAt: now,
    lastPlayedAt: now,
    cat: {
      name: catName.trim() || 'Mochi',
      coat,
      stats: { fullness: 70, mood: 75, energy: 80 },
      bondPoints: 0,
    },
    stats: { pets: 0, meals: 0, plays: 0, talks: 0 },
    settings: { ...DEFAULT_SETTINGS },
    coins: STARTING_COINS,
    inventory: mergeCounts(STARTING_INVENTORY, KITCHEN_STARTER),
    owned: [DEFAULT_WALLPAPER, DEFAULT_FLOOR],
    home: { wallpaper: DEFAULT_WALLPAPER, floor: DEFAULT_FLOOR, placed: defaultHomePlaced() },
    garden: { plots: Array.from({ length: PLOT_COUNT }, emptyPlot), placed: defaultGardenPlaced() },
    outfit: { hat: null, neck: null },
    discovered: [],
    kitchen: { placed: [] },
    journal: emptyJournal(now),
    photos: [],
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

function normalizeCounts(raw: unknown, valid: (id: string) => boolean): Record<string, number> {
  if (!isObj(raw)) return {}
  const out: Record<string, number> = {}
  for (const [id, n] of Object.entries(raw)) {
    const count = Math.floor(num(n, 0))
    if (valid(id) && count > 0) out[id] = count
  }
  return out
}

function normalizeJournal(raw: unknown, createdAt: number): Journal {
  const j = isObj(raw) ? raw : {}
  const base = emptyJournal(createdAt)
  const milestones = Array.isArray(j.milestones)
    ? j.milestones
        .filter((m): m is { id: string; at: number } => isObj(m) && typeof m.id === 'string' && typeof m.at === 'number')
        .map((m) => ({ id: m.id, at: m.at }))
    : []
  if (!milestones.some((m) => m.id === 'first-day')) milestones.unshift(base.milestones[0])
  return {
    cooked: normalizeCounts(j.cooked, (id) => getItem(id)?.category === 'dish'),
    fish: normalizeCounts(j.fish, (id) => getItem(id)?.category === 'fish'),
    butterflies: Array.isArray(j.butterflies)
      ? [...new Set(j.butterflies.filter((b): b is string => typeof b === 'string' && !!getButterfly(b)))]
      : [],
    milestones,
    bestScores: normalizeCounts(j.bestScores, () => true),
  }
}

const LOCATIONS: Location[] = ['home', 'garden', 'kitchen']

function normalizePhotos(raw: unknown): PhotoMeta[] {
  if (!Array.isArray(raw)) return []
  const out: PhotoMeta[] = []
  for (const p of raw.slice(0, MAX_PHOTOS)) {
    if (!isObj(p) || typeof p.id !== 'string') continue
    const stickers: Sticker[] = Array.isArray(p.stickers)
      ? p.stickers
          .filter((st): st is Record<string, unknown> => isObj(st) && typeof st.emoji === 'string')
          .slice(0, MAX_STICKERS)
          .map((st, i) => ({
            id: str(st.id) ?? `s${i}`,
            emoji: (st.emoji as string).slice(0, 4),
            x: Math.min(96, Math.max(4, num(st.x, 50))),
            y: Math.min(96, Math.max(4, num(st.y, 50))),
          }))
      : []
    out.push({
      id: p.id,
      createdAt: num(p.createdAt, Date.now()),
      location: LOCATIONS.includes(p.location as Location) ? (p.location as Location) : 'home',
      note: (str(p.note) ?? '').slice(0, MAX_NOTE),
      stickers,
    })
  }
  return out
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
  if (!isObj(raw) || (raw.version !== 1 && raw.version !== 2 && raw.version !== 3) || !isObj(raw.cat)) return null
  const base = createNewSave(typeof raw.cat.name === 'string' ? raw.cat.name : 'Mochi')
  const cat = raw.cat
  const stats = isObj(cat.stats) ? cat.stats : {}
  const player = isObj(raw.stats) ? raw.stats : {}
  const settings = isObj(raw.settings) ? raw.settings : {}
  const isV1 = raw.version === 1
  const isV3 = raw.version === 3
  const kitchen = isObj(raw.kitchen) ? raw.kitchen : {}
  const createdAt = num(raw.createdAt, base.createdAt)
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
    version: 3,
    createdAt,
    lastPlayedAt: num(raw.lastPlayedAt, base.lastPlayedAt),
    cat: {
      name: base.cat.name.slice(0, 20),
      coat: isCoat(cat.coat) ? cat.coat : DEFAULT_COAT,
      stats: {
        fullness: clamp(num(stats.fullness, base.cat.stats.fullness)),
        mood: clamp(num(stats.mood, base.cat.stats.mood)),
        energy: clamp(num(stats.energy, base.cat.stats.energy)),
      },
      bondPoints: Math.max(0, num(cat.bondPoints, 0)),
      ...(typeof cat.giftDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(cat.giftDay) ? { giftDay: cat.giftDay } : {}),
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
      musicVolume: clamp(num(settings.musicVolume, DEFAULT_SETTINGS.musicVolume), 0, 1),
      sfxVolume: clamp(num(settings.sfxVolume, DEFAULT_SETTINGS.sfxVolume), 0, 1),
    },
    // Người chơi từ Phase 1 cũng nhận quà khởi đầu.
    coins: isV1 ? base.coins : Math.max(0, Math.floor(num(raw.coins, base.coins))),
    // Người chơi cũ nhận thêm đồ khô để vào bếp ngay.
    inventory: isV1 ? base.inventory : isV3 ? normalizeInventory(raw.inventory) : mergeCounts(normalizeInventory(raw.inventory), KITCHEN_STARTER),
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
    kitchen: { placed: normalizePlaced(kitchen.placed, 'kitchen', []) },
    journal: normalizeJournal(raw.journal, createdAt),
    photos: normalizePhotos(raw.photos),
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
