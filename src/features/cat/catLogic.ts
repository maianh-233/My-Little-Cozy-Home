import type { CatStats } from '../../types/game'

/**
 * Luật chỉ số của mèo.
 *
 * Tinh thần "No pressure": chỉ số giảm rất chậm và không bao giờ tụt xuống
 * dưới DECAY_FLOOR do thời gian. Mèo chỉ đói bụng hay buồn ngủ một cách dễ
 * thương, không bao giờ ốm hay bỏ đi. Khi người chơi rời game, không có
 * chỉ số nào bị trừ.
 */
export const STAT_MAX = 100
export const DECAY_FLOOR = 25

/** Lượng giảm mỗi giây khi mèo đang thức. */
const DECAY_PER_SECOND: CatStats = {
  fullness: 1 / 20, // khoảng 33 phút để từ 100 xuống mức sàn
  mood: 1 / 30,
  energy: 1 / 18,
}

/** Năng lượng hồi mỗi giây khi mèo ngủ. */
const SLEEP_ENERGY_PER_SECOND = 1.5

export const clamp = (value: number, min = 0, max = STAT_MAX) =>
  Math.min(max, Math.max(min, value))

const decay = (value: number, amount: number) =>
  // Chỉ số đang dưới mức sàn (ví dụ dữ liệu cũ) thì giữ nguyên, không trừ tiếp.
  value <= DECAY_FLOOR ? value : Math.max(DECAY_FLOOR, value - amount)

/** Tính chỉ số sau `seconds` giây của thời gian trong game. */
export function tickStats(stats: CatStats, seconds: number, sleeping: boolean): CatStats {
  const s = Math.max(0, seconds)
  return {
    fullness: decay(stats.fullness, DECAY_PER_SECOND.fullness * s),
    mood: decay(stats.mood, DECAY_PER_SECOND.mood * s),
    energy: sleeping
      ? clamp(stats.energy + SLEEP_ENERGY_PER_SECOND * s)
      : decay(stats.energy, DECAY_PER_SECOND.energy * s),
  }
}

export type CatAction = 'feed' | 'play' | 'pet' | 'talk'

interface ActionEffect {
  stats: Partial<CatStats>
  bond: number
}

const ACTION_EFFECTS: Record<CatAction, ActionEffect> = {
  feed: { stats: { fullness: 40, mood: 8 }, bond: 3 },
  play: { stats: { mood: 25, energy: -12, fullness: -4 }, bond: 4 },
  pet: { stats: { mood: 6 }, bond: 1 },
  talk: { stats: { mood: 3 }, bond: 1 },
}

export function applyAction(
  stats: CatStats,
  action: CatAction,
): { stats: CatStats; bond: number } {
  const effect = ACTION_EFFECTS[action]
  const next = { ...stats }
  for (const key of Object.keys(effect.stats) as (keyof CatStats)[]) {
    const delta = effect.stats[key] ?? 0
    // Hành động của người chơi không bao giờ kéo chỉ số xuống dưới mức sàn.
    next[key] = delta < 0 ? Math.max(Math.min(stats[key], DECAY_FLOOR), stats[key] + delta) : clamp(stats[key] + delta)
  }
  return { stats: next, bond: effect.bond }
}

/** Các mốc thân thiết, có tên dễ thương để hiển thị. */
export const BOND_LEVELS = [0, 15, 40, 80, 140, 220, 320, 450, 600, 800] as const

export function bondLevel(points: number): {
  level: number
  current: number
  next: number | null
  progress: number
} {
  let level = 0
  for (let i = 0; i < BOND_LEVELS.length; i++) {
    if (points >= BOND_LEVELS[i]) level = i
  }
  const current = BOND_LEVELS[level]
  const next = level + 1 < BOND_LEVELS.length ? BOND_LEVELS[level + 1] : null
  const progress = next === null ? 1 : (points - current) / (next - current)
  return { level: level + 1, current, next, progress }
}

export type CatNeed = 'hungry' | 'sleepy' | 'bored' | 'content'

/** Nhu cầu nổi bật nhất hiện tại, dùng cho thoại và hành vi tự do. */
export function dominantNeed(stats: CatStats): CatNeed {
  if (stats.energy < 35) return 'sleepy'
  if (stats.fullness < 40) return 'hungry'
  if (stats.mood < 45) return 'bored'
  return 'content'
}
