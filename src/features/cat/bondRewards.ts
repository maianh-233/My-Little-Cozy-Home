import type { SaveData } from '../../types/game'
import { bondLevel } from './catLogic'
import { RECIPES } from '../kitchen/recipes'
import { addInventory } from '../result'
import { getItem } from '../catalog/items'

/**
 * Phần thưởng khi thân thiết hơn với mèo.
 * Không có gì bắt buộc hay mất đi: chỉ có thêm trò mới, đồ độc quyền và quà nhỏ.
 */
export type TrickId = 'hop' | 'spin' | 'roll' | 'bow'

export type BondReward =
  | { kind: 'trick'; trick: TrickId }
  | { kind: 'item'; item: string }
  | { kind: 'recipe'; dish: string }
  | { kind: 'lines' }
  | { kind: 'gift' }

const FIXED: Record<number, BondReward[]> = {
  2: [{ kind: 'trick', trick: 'hop' }, { kind: 'lines' }],
  3: [{ kind: 'item', item: 'neck_heart' }],
  4: [{ kind: 'trick', trick: 'spin' }, { kind: 'lines' }],
  5: [{ kind: 'item', item: 'hat_star' }],
  6: [{ kind: 'trick', trick: 'roll' }, { kind: 'lines' }],
  8: [{ kind: 'gift' }],
  10: [{ kind: 'item', item: 'hat_crown' }, { kind: 'trick', trick: 'bow' }],
}

export const MAX_BOND_LEVEL = 10

/** Phần thưởng của từng cấp (gồm cả món ăn mở khóa theo cấp trong bếp). */
export function rewardsAt(level: number): BondReward[] {
  const recipes: BondReward[] = RECIPES.filter((r) => r.unlock.kind === 'bond' && r.unlock.level === level).map((r) => ({ kind: 'recipe', dish: r.dish }))
  return [...(FIXED[level] ?? []), ...recipes]
}

const allFixed = () => Object.entries(FIXED).flatMap(([lv, list]) => list.map((r) => ({ level: Number(lv), reward: r })))

/** Cấp cần để có món đồ độc quyền này (null nếu không phải đồ thân thiết). */
export function bondItemLevel(itemId: string): number | null {
  const hit = allFixed().find((x) => x.reward.kind === 'item' && x.reward.item === itemId)
  return hit ? hit.level : null
}

export function unlockedTricks(level: number): TrickId[] {
  return allFixed()
    .filter((x) => x.level <= level && x.reward.kind === 'trick')
    .map((x) => (x.reward as { trick: TrickId }).trick)
}

export const hasDailyGift = (level: number) => allFixed().some((x) => x.level <= level && x.reward.kind === 'gift')

/** Trao đồ độc quyền cho mọi cấp đã đạt. Chạy lại bao nhiêu lần cũng được. */
export function grantBondItems(save: SaveData): SaveData {
  const level = bondLevel(save.cat.bondPoints).level
  const due = allFixed()
    .filter((x) => x.level <= level && x.reward.kind === 'item')
    .map((x) => (x.reward as { item: string }).item)
    .filter((id) => !save.owned.includes(id))
  return due.length ? { ...save, owned: [...save.owned, ...due] } : save
}

/** Quà mèo tha về mỗi ngày (từ cấp 8): hoa, cá hoặc nguyên liệu. */
const GIFT_POOL = ['tulip', 'daisy', 'sunflower', 'strawberry', 'fish_minnow', 'fish_carp', 'fish_salmon', 'egg', 'milk', 'butter']

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Nhận quà hôm nay nếu đủ cấp và hôm nay chưa nhận. */
export function dailyGift(save: SaveData, now: Date, rand = Math.random, valid: (id: string) => boolean = (id) => !!getItem(id)): { save: SaveData; itemId: string } | null {
  if (!hasDailyGift(bondLevel(save.cat.bondPoints).level)) return null
  const today = dayKey(now)
  if (save.cat.giftDay === today) return null
  const pool = GIFT_POOL.filter(valid)
  if (!pool.length) return null
  const itemId = pool[Math.floor(rand() * pool.length) % pool.length]
  return {
    itemId,
    save: { ...save, cat: { ...save.cat, giftDay: today }, inventory: addInventory(save.inventory, itemId, 1) },
  }
}
