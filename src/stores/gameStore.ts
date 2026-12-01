import { create } from 'zustand'
import type { CatActivity, CoatId, GameSettings, Location, Outfit, SaveData, Sticker } from '../types/game'
import { applyAction, bondLevel, tickStats, type CatAction } from '../features/cat/catLogic'
import { createNewSave } from '../services/saveService'
import type { FailReason, Result } from '../features/result'
import { buy, LEVEL_UP_COINS_PER_LEVEL, sell } from '../features/shop/economy'
import { growAll, harvest, plant, rainWater, water } from '../features/garden/gardenLogic'
import { cook } from '../features/kitchen/recipes'
import { arrangeFlowers, catchFish, finishYarnGame, giveTreat, type Vase } from '../features/minigames/activities'
import { addMilestone } from '../features/journal/milestones'
import { addPhoto, MAX_PHOTOS, removePhoto, setNote, setStickers } from '../features/journal/photos'
import { deletePhoto } from '../services/photoStore'
import { weatherAt } from '../features/weather/weather'
import { equip, flipItem, moveItem, placeFromInventory, setSurface, storeItem } from '../features/home/decorLogic'
import { t } from '../i18n'
import { dailyGift, grantBondItems } from '../features/cat/bondRewards'
import { getItem } from '../features/catalog/items'
import { describeReward, newlyUnlocked } from '../features/cat/bondRewardText'

export type Screen = 'loading' | 'title' | 'playing'
export type ActionResult = 'ok' | 'cooldown' | 'no-save'
export type Panel =
  | 'shop'
  | 'bag'
  | 'wardrobe'
  | 'seeds'
  | 'kitchen'
  | 'games'
  | 'album'
  | 'settings'
  | 'bond'
  | 'fishing'
  | 'yarn'
  | 'flowers'

export interface Toast {
  id: number
  text: string
  tone: 'info' | 'success' | 'warn'
}

/** Thời gian chờ (ms) giữa hai lần một hành động được cộng điểm. */
const REWARD_COOLDOWN: Record<CatAction, number> = {
  feed: 0,
  play: 0,
  pet: 1200,
  talk: 2500,
}

const TOAST_MS = 2600

interface GameState {
  screen: Screen
  /** Bản lưu tìm thấy lúc mở game (để hiện nút "Tiếp tục"). */
  existingSave: SaveData | null
  save: SaveData | null
  /** Số ms người chơi đã rời đi, dùng để mèo chào khi quay lại. */
  awayMs: number
  activity: CatActivity
  /** Mèo đang làm một việc theo lệnh (ăn, chơi), nút hành động tạm khóa. */
  busy: boolean
  /** true khi có thay đổi chưa được lưu. */
  dirty: boolean
  lastRewardAt: Partial<Record<CatAction, number>>

  // Trạng thái giao diện (không lưu)
  location: Location
  decorMode: boolean
  selectedUid: string | null
  panel: Panel | null
  shopTab: string | null
  /** Ô đất đang chọn để gieo hạt. */
  seedPlot: number | null
  toasts: Toast[]
  /** Đang ở chế độ chụp ảnh (ẩn giao diện). */
  photoMode: boolean
  /** Đang xem hướng dẫn cho người chơi mới. */
  tour: boolean

  setExistingSave: (save: SaveData | null) => void
  startNewGame: (catName: string, coat?: CoatId) => void
  setCoat: (coat: CoatId) => void
  /** Quà mèo tha về mỗi ngày (thân thiết cấp 8). Trả về id món quà nếu có. */
  claimDailyGift: (now?: Date) => string | null
  continueGame: () => void
  backToTitle: () => void
  /** Đã khôi phục từ file: về màn hình chính, sẵn sàng "Về với ..." bản vừa nhập. */
  restoredFromBackup: (save: SaveData) => void
  tick: (seconds: number, now?: number) => void
  /** Cộng chỉ số cho một hành động. Có cooldown cho vuốt ve và trò chuyện. */
  reward: (action: CatAction, now?: number) => ActionResult
  setActivity: (activity: CatActivity) => void
  setBusy: (busy: boolean) => void
  /** Đã lưu xong bản `saved`. Nếu dữ liệu đổi trong lúc ghi thì vẫn giữ cờ dirty. */
  markSaved: (at: number, saved: SaveData) => void

  buy: (itemId: string, qty?: number) => boolean
  sell: (itemId: string, qty?: number) => boolean
  plant: (plot: number, seedId: string) => boolean
  water: (plot: number, now?: number) => boolean
  harvest: (plot: number) => { cropId: string; qty: number } | null
  placeItem: (itemId: string) => string | null
  moveItem: (uid: string, x: number, y: number) => void
  flipItem: (uid: string) => void
  storeItem: (uid: string) => void
  setSurface: (id: string) => boolean
  equip: (slot: keyof Outfit, id: string | null) => boolean

  cook: (dish: string, perfect: boolean) => number | null
  catchFish: (fishId: string) => boolean
  finishYarnGame: (score: number) => { coins: number; newBest: boolean } | null
  arrangeFlowers: (vase: Vase, flowers: string[]) => string | null
  giveTreat: (dish: string) => boolean
  /** Ghi nhận đã ngắm một loài bướm. Trả về true nếu là loài mới. */
  observeButterfly: (id: string) => boolean
  addPhoto: (id: string) => void
  setPhotoNote: (id: string, note: string) => void
  setPhotoStickers: (id: string, stickers: Sticker[]) => void
  removePhoto: (id: string) => void
  setSettings: (patch: Partial<GameSettings>) => void
  setPhotoMode: (on: boolean) => void

  setLocation: (location: Location) => void
  setDecorMode: (on: boolean) => void
  setTour: (on: boolean) => void
  select: (uid: string | null) => void
  openPanel: (panel: Panel, opts?: { shopTab?: string; seedPlot?: number }) => void
  closePanel: () => void
  toast: (text: string, tone?: Toast['tone']) => void
  dismissToast: (id: number) => void
}

const COUNTER_KEY: Record<CatAction, keyof SaveData['stats']> = {
  feed: 'meals',
  play: 'plays',
  pet: 'pets',
  talk: 'talks',
}

const FAIL_TEXT: Partial<Record<FailReason, string>> = {
  'not-enough-coins': t.toast.notEnoughCoins,
  'already-owned': t.toast.alreadyOwned,
  'not-in-inventory': t.toast.notInInventory,
}

let toastId = 0

const UI_RESET = {
  location: 'home' as Location,
  decorMode: false,
  selectedUid: null,
  panel: null,
  shopTab: null,
  seedPlot: null,
  toasts: [] as Toast[],
  photoMode: false,
  tour: false,
}

export const useGameStore = create<GameState>()((set, get) => {
  /** Báo lên cấp thân thiết kèm những phần thưởng vừa mở. */
  function announceLevelUp(cat: string, from: number, to: number, coins: number): void {
    get().toast(t.toast.levelUp(cat, to, coins), 'success')
    for (const r of newlyUnlocked(from, to)) get().toast(t.bond.unlocked(describeReward(r)), 'info')
  }

  /** Áp dụng kết quả của một thao tác thuần, báo lỗi nếu có. */
  function commit<E>(result: Result<E>): result is Extract<Result<E>, { ok: true }> {
    if (!result.ok) {
      const text = FAIL_TEXT[result.reason]
      if (text) get().toast(text, 'warn')
      return false
    }
    set({ save: result.save, dirty: true })
    return true
  }

  const withSave = <E>(fn: (save: SaveData) => Result<E>): Result<E> | null => {
    const { save } = get()
    return save ? fn(save) : null
  }

  const loc = () => get().location

  return {
    screen: 'loading',
    existingSave: null,
    save: null,
    awayMs: 0,
    activity: 'idle',
    busy: false,
    dirty: false,
    lastRewardAt: {},
    ...UI_RESET,

    setExistingSave: (existingSave) => set({ existingSave, screen: 'title' }),

    startNewGame: (catName, coat) =>
      set({
        save: createNewSave(catName, Date.now(), coat),
        awayMs: 0,
        screen: 'playing',
        activity: 'idle',
        busy: false,
        dirty: true,
        lastRewardAt: {},
        ...UI_RESET,
        tour: true,
      }),

    continueGame: () => {
      const { existingSave } = get()
      if (!existingSave) return
      set({
        // Người chơi đã thân với mèo từ trước khi có phần thưởng: nhận bù đồ độc quyền.
        save: grantBondItems(existingSave),
        awayMs: Math.max(0, Date.now() - existingSave.lastPlayedAt),
        screen: 'playing',
        activity: 'idle',
        busy: false,
        dirty: false,
        lastRewardAt: {},
        ...UI_RESET,
      })
    },

    backToTitle: () => set((s) => ({ screen: 'title', existingSave: s.save ?? s.existingSave, ...UI_RESET })),
    restoredFromBackup: (save) => set({ screen: 'title', existingSave: save, save: null, dirty: false, ...UI_RESET }),

    tick: (seconds, now = Date.now()) => {
      const { save, activity } = get()
      if (!save) return
      const stats = tickStats(save.cat.stats, seconds, activity === 'sleeping')
      const grown = growAll(save.garden.plots, now)
      // Trời mưa thì vườn tự được tưới.
      const plots = weatherAt(now) === 'rain' ? rainWater(grown, now) : grown
      set({
        save: {
          ...save,
          cat: { ...save.cat, stats },
          garden: plots === save.garden.plots ? save.garden : { ...save.garden, plots },
        },
        dirty: true,
      })
    },

    reward: (action, now = Date.now()) => {
      const { save, lastRewardAt } = get()
      if (!save) return 'no-save'
      const last = lastRewardAt[action] ?? 0
      if (now - last < REWARD_COOLDOWN[action]) return 'cooldown'
      const result = applyAction(save.cat.stats, action)
      const counter = COUNTER_KEY[action]
      const bondPoints = save.cat.bondPoints + result.bond
      const before = bondLevel(save.cat.bondPoints).level
      const after = bondLevel(bondPoints).level
      // Lên cấp thân thiết: mèo "tặng" xu hoa.
      const gift = after > before ? after * LEVEL_UP_COINS_PER_LEVEL : 0
      const updated: SaveData = {
        ...save,
        coins: save.coins + gift,
        cat: { ...save.cat, stats: result.stats, bondPoints },
        stats: { ...save.stats, [counter]: save.stats[counter] + 1 },
      }
      set({
        save: gift > 0 ? grantBondItems(addMilestone(updated, `bond-${after}`, now)) : updated,
        lastRewardAt: { ...lastRewardAt, [action]: now },
        dirty: true,
      })
      if (gift > 0) announceLevelUp(save.cat.name, before, after, gift)
      return 'ok'
    },

    setActivity: (activity) => {
      if (get().activity !== activity) set({ activity })
    },
    setBusy: (busy) => {
      if (get().busy !== busy) set({ busy })
    },

    markSaved: (at, saved) => set((s) => (s.save ? { save: { ...s.save, lastPlayedAt: at }, dirty: s.dirty && s.save !== saved } : {})),

    // ---------- Cửa hàng ----------
    buy: (itemId, qty = 1) => {
      const r = withSave((s) => buy(s, itemId, qty))
      return !!r && commit(r)
    },
    sell: (itemId, qty = 1) => {
      const r = withSave((s) => sell(s, itemId, qty))
      if (!r || !commit(r)) return false
      get().toast(t.toast.sold(r.earned), 'success')
      return true
    },

    // ---------- Vườn ----------
    plant: (plot, seedId) => {
      const r = withSave((s) => plant(s, plot, seedId))
      return !!r && commit(r)
    },
    water: (plot, now = Date.now()) => {
      const r = withSave((s) => water(s, plot, now))
      return !!r && commit(r)
    },
    harvest: (plot) => {
      const r = withSave((s) => harvest(s, plot))
      if (!r || !commit(r)) return null
      return { cropId: r.cropId, qty: r.qty }
    },

    // ---------- Trang trí ----------
    placeItem: (itemId) => {
      const r = withSave((s) => placeFromInventory(s, loc(), itemId))
      if (!r || !commit(r)) return null
      set({ decorMode: true, selectedUid: r.uid })
      return r.uid
    },
    moveItem: (uid, x, y) => {
      const r = withSave((s) => moveItem(s, loc(), uid, x, y))
      if (r) commit(r)
    },
    flipItem: (uid) => {
      const r = withSave((s) => flipItem(s, loc(), uid))
      if (r) commit(r)
    },
    storeItem: (uid) => {
      const r = withSave((s) => storeItem(s, loc(), uid))
      if (r && commit(r)) set({ selectedUid: null })
    },
    setSurface: (id) => {
      const r = withSave((s) => setSurface(s, id))
      return !!r && commit(r)
    },
    equip: (slot, id) => {
      const r = withSave((s) => equip(s, slot, id))
      return !!r && commit(r)
    },

    // ---------- Bếp, hoạt động, sổ kỷ niệm ----------
    cook: (dish, perfect) => {
      const r = withSave((s) => cook(s, dish, perfect))
      return r && commit(r) ? r.qty : null
    },
    catchFish: (fishId) => {
      const r = withSave((s) => catchFish(s, fishId))
      return !!r && commit(r)
    },
    finishYarnGame: (score) => {
      const r = withSave((s) => finishYarnGame(s, score))
      return r && commit(r) ? { coins: r.coins, newBest: r.newBest } : null
    },
    arrangeFlowers: (vase, flowers) => {
      const r = withSave((s) => arrangeFlowers(s, vase, flowers))
      return r && commit(r) ? r.itemId : null
    },
    giveTreat: (dish) => {
      const r = withSave((s) => giveTreat(s, dish))
      if (!r || !commit(r)) return false
      if (r.levelUp) {
        const gift = r.levelUp * LEVEL_UP_COINS_PER_LEVEL
        set((st) => (st.save ? { save: grantBondItems({ ...st.save, coins: st.save.coins + gift }) } : {}))
        announceLevelUp(r.save.cat.name, r.levelUp - 1, r.levelUp, gift)
      }
      return true
    },
    observeButterfly: (id) => {
      const { save } = get()
      if (!save || save.journal.butterflies.includes(id)) return false
      set({ save: { ...save, journal: { ...save.journal, butterflies: [...save.journal.butterflies, id] } }, dirty: true })
      return true
    },
    addPhoto: (id) => {
      const { save, location } = get()
      if (!save) return
      const next = addPhoto(save, id, location)
      // Sổ đầy thì bỏ bớt ảnh cũ nhất.
      const overflow = next.photos.slice(MAX_PHOTOS)
      overflow.forEach((p) => void deletePhoto(p.id))
      set({ save: overflow.length ? { ...next, photos: next.photos.slice(0, MAX_PHOTOS) } : next, dirty: true })
    },
    setPhotoNote: (id, note) => {
      const { save } = get()
      if (save) set({ save: setNote(save, id, note), dirty: true })
    },
    setPhotoStickers: (id, stickers) => {
      const { save } = get()
      if (save) set({ save: setStickers(save, id, stickers), dirty: true })
    },
    removePhoto: (id) => {
      const { save } = get()
      if (save) set({ save: removePhoto(save, id), dirty: true })
    },
    setSettings: (patch) => {
      const { save } = get()
      if (save) set({ save: { ...save, settings: { ...save.settings, ...patch } }, dirty: true })
    },
    setPhotoMode: (on) => set({ photoMode: on, panel: null, decorMode: false, selectedUid: null }),

    // ---------- Giao diện ----------
    setLocation: (location) => {
      if (get().location === location) return
      set({ location, decorMode: false, selectedUid: null, panel: null, busy: false })
    },
    setDecorMode: (on) => set({ decorMode: on, selectedUid: null, panel: null }),
    claimDailyGift: (now = new Date()) => {
      const { save } = get()
      const r = save ? dailyGift(save, now) : null
      if (!r || !save) return null
      set({ save: r.save, dirty: true })
      get().toast(t.bond.gift(save.cat.name, getItem(r.itemId)?.name ?? r.itemId), 'success')
      return r.itemId
    },
    setCoat: (coat) => {
      const { save } = get()
      if (save && save.cat.coat !== coat) set({ save: { ...save, cat: { ...save.cat, coat } }, dirty: true })
    },
    setTour: (on) => set({ tour: on, panel: null, decorMode: false, selectedUid: null }),
    select: (uid) => set({ selectedUid: uid }),
    openPanel: (panel, opts) => set({ panel, shopTab: opts?.shopTab ?? null, seedPlot: opts?.seedPlot ?? null }),
    closePanel: () => set({ panel: null, seedPlot: null }),
    toast: (text, tone = 'info') => {
      const id = ++toastId
      set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, tone }] }))
      setTimeout(() => get().dismissToast(id), TOAST_MS)
    },
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  }
})
