import type { SaveData } from '../../types/game'
import { getItem, isCrop, isGoods, ITEM_LIST, type GoodsItem } from '../catalog/items'
import { addInventory, fail, type Result } from '../result'
import { addMilestone } from '../journal/milestones'
import { clamp } from '../cat/catLogic'
import { bondLevel } from '../cat/catLogic'

// ---------- Câu cá ----------

export const FISH: GoodsItem[] = ITEM_LIST.filter((i): i is GoodsItem => isGoods(i) && i.category === 'fish')

/** Chọn ngẫu nhiên một loại cá theo độ hiếm. */
export function pickFish(rand = Math.random): string {
  const total = FISH.reduce((s, f) => s + (f.weight ?? 1), 0)
  let r = rand() * total
  for (const f of FISH) {
    r -= f.weight ?? 1
    if (r < 0) return f.id
  }
  return FISH[0].id
}

export function catchFish(save: SaveData, fishId: string, now = Date.now()): Result {
  const item = getItem(fishId)
  if (!isGoods(item) || item.category !== 'fish') return fail('invalid')
  let next: SaveData = {
    ...save,
    inventory: addInventory(save.inventory, fishId, 1),
    journal: { ...save.journal, fish: { ...save.journal.fish, [fishId]: (save.journal.fish[fishId] ?? 0) + 1 } },
  }
  next = addMilestone(next, 'first-fish', now)
  if (fishId === 'fish_golden') next = addMilestone(next, 'golden-fish', now)
  return { ok: true, save: next }
}

// ---------- Bắt len ----------

export const YARN_GAME_ID = 'catch-yarn'
export const MAX_YARN_REWARD = 40

/** Thưởng xu cho trò bắt len: mỗi cuộn một xu, tối đa 40. Kỷ lục được ghi lại. */
export function finishYarnGame(save: SaveData, score: number): Result<{ coins: number; newBest: boolean }> {
  const s = Math.max(0, Math.floor(score))
  const coins = Math.min(MAX_YARN_REWARD, s)
  const best = save.journal.bestScores[YARN_GAME_ID] ?? 0
  return {
    ok: true,
    coins,
    newBest: s > best,
    save: {
      ...save,
      coins: save.coins + coins,
      journal: { ...save.journal, bestScores: { ...save.journal.bestScores, [YARN_GAME_ID]: Math.max(best, s) } },
    },
  }
}

// ---------- Cắm hoa ----------

export const VASES = ['pink', 'mint', 'lavender'] as const
export type Vase = (typeof VASES)[number]
export const BOUQUET_SIZE = 3

/** Cắm 3 bông hoa vào bình, tạo một bình hoa đặt được trong nhà. */
export function arrangeFlowers(save: SaveData, vase: Vase, flowers: string[], now = Date.now()): Result<{ itemId: string }> {
  if (flowers.length !== BOUQUET_SIZE || !VASES.includes(vase)) return fail('invalid')
  const need: Record<string, number> = {}
  for (const f of flowers) {
    const item = getItem(f)
    if (!isCrop(item) || item.kind !== 'flower') return fail('invalid')
    need[f] = (need[f] ?? 0) + 1
  }
  let inventory = save.inventory
  for (const [id, n] of Object.entries(need)) {
    if ((inventory[id] ?? 0) < n) return fail('not-in-inventory')
    inventory = addInventory(inventory, id, -n)
  }
  const itemId = `bouquet_${vase}`
  inventory = addInventory(inventory, itemId, 1)
  return { ok: true, itemId, save: addMilestone({ ...save, inventory }, 'first-bouquet', now) }
}

// ---------- Đút mèo ăn món đặc biệt ----------

export function giveTreat(save: SaveData, dishId: string, now = Date.now()): Result<{ levelUp: number | null }> {
  const item = getItem(dishId)
  if (!isGoods(item) || !item.treat) return fail('invalid')
  if ((save.inventory[dishId] ?? 0) < 1) return fail('not-in-inventory')
  const t = item.treat
  const before = bondLevel(save.cat.bondPoints).level
  const bondPoints = save.cat.bondPoints + t.bond
  const after = bondLevel(bondPoints).level
  const s = save.cat.stats
  let next: SaveData = {
    ...save,
    inventory: addInventory(save.inventory, dishId, -1),
    cat: {
      ...save.cat,
      bondPoints,
      stats: { ...s, fullness: clamp(s.fullness + t.fullness), mood: clamp(s.mood + t.mood) },
    },
    stats: { ...save.stats, meals: save.stats.meals + 1 },
  }
  if (after > before) next = addMilestone(next, `bond-${after}`, now)
  return { ok: true, levelUp: after > before ? after : null, save: next }
}
