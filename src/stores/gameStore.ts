import { create } from 'zustand'
import type { CatActivity, SaveData } from '../types/game'
import { applyAction, tickStats, type CatAction } from '../features/cat/catLogic'
import { createNewSave } from '../services/saveService'

export type Screen = 'loading' | 'title' | 'playing'

export type ActionResult = 'ok' | 'cooldown' | 'no-save'

/** Thời gian chờ (ms) giữa hai lần một hành động được cộng điểm. */
const REWARD_COOLDOWN: Record<CatAction, number> = {
  feed: 0,
  play: 0,
  pet: 1200,
  talk: 2500,
}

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

  setExistingSave: (save: SaveData | null) => void
  startNewGame: (catName: string) => void
  continueGame: () => void
  backToTitle: () => void
  tick: (seconds: number) => void
  /** Cộng chỉ số cho một hành động. Có cooldown cho vuốt ve và trò chuyện. */
  reward: (action: CatAction, now?: number) => ActionResult
  setActivity: (activity: CatActivity) => void
  setBusy: (busy: boolean) => void
  markSaved: (at: number) => void
}

const COUNTER_KEY: Record<CatAction, keyof SaveData['stats']> = {
  feed: 'meals',
  play: 'plays',
  pet: 'pets',
  talk: 'talks',
}

export const useGameStore = create<GameState>()((set, get) => ({
  screen: 'loading',
  existingSave: null,
  save: null,
  awayMs: 0,
  activity: 'idle',
  busy: false,
  dirty: false,
  lastRewardAt: {},

  setExistingSave: (existingSave) => set({ existingSave, screen: 'title' }),

  startNewGame: (catName) =>
    set({
      save: createNewSave(catName),
      awayMs: 0,
      screen: 'playing',
      activity: 'idle',
      busy: false,
      dirty: true,
      lastRewardAt: {},
    }),

  continueGame: () => {
    const { existingSave } = get()
    if (!existingSave) return
    set({
      save: existingSave,
      awayMs: Math.max(0, Date.now() - existingSave.lastPlayedAt),
      screen: 'playing',
      activity: 'idle',
      busy: false,
      dirty: false,
      lastRewardAt: {},
    })
  },

  backToTitle: () => set((s) => ({ screen: 'title', existingSave: s.save ?? s.existingSave })),

  tick: (seconds) => {
    const { save, activity } = get()
    if (!save) return
    const stats = tickStats(save.cat.stats, seconds, activity === 'sleeping')
    set({ save: { ...save, cat: { ...save.cat, stats } }, dirty: true })
  },

  reward: (action, now = Date.now()) => {
    const { save, lastRewardAt } = get()
    if (!save) return 'no-save'
    const last = lastRewardAt[action] ?? 0
    if (now - last < REWARD_COOLDOWN[action]) return 'cooldown'
    const result = applyAction(save.cat.stats, action)
    const counter = COUNTER_KEY[action]
    set({
      save: {
        ...save,
        cat: { ...save.cat, stats: result.stats, bondPoints: save.cat.bondPoints + result.bond },
        stats: { ...save.stats, [counter]: save.stats[counter] + 1 },
      },
      lastRewardAt: { ...lastRewardAt, [action]: now },
      dirty: true,
    })
    return 'ok'
  },

  setActivity: (activity) => {
    if (get().activity !== activity) set({ activity })
  },
  setBusy: (busy) => {
    if (get().busy !== busy) set({ busy })
  },

  markSaved: (at) =>
    set((s) => (s.save ? { save: { ...s.save, lastPlayedAt: at }, dirty: false } : {})),
}))
