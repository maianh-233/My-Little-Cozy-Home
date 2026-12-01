import type { SaveData } from '../../types/game'
import { getItem, isOnSale, isUnique, sellPrice } from '../catalog/items'
import { addInventory, fail, type Result } from '../result'

/** Mỗi lần lên một cấp thân thiết, mèo "tặng" bạn chừng này xu nhân với cấp mới. */
export const LEVEL_UP_COINS_PER_LEVEL = 25

export function isOwned(save: SaveData, id: string): boolean {
  return save.owned.includes(id)
}

export function buy(save: SaveData, id: string, qty = 1, now: Date = new Date()): Result {
  const item = getItem(id)
  if (!item || !isOnSale(item, now) || qty < 1) return fail('not-for-sale')
  if (isUnique(item)) {
    if (isOwned(save, id)) return fail('already-owned')
    if (save.coins < item.price) return fail('not-enough-coins')
    return { ok: true, save: { ...save, coins: save.coins - item.price, owned: [...save.owned, id] } }
  }
  const cost = item.price * qty
  if (save.coins < cost) return fail('not-enough-coins')
  return { ok: true, save: { ...save, coins: save.coins - cost, inventory: addInventory(save.inventory, id, qty) } }
}

export function sell(save: SaveData, id: string, qty = 1): Result<{ earned: number }> {
  const price = sellPrice(getItem(id))
  if (price <= 0 || qty < 1) return fail('invalid')
  const have = save.inventory[id] ?? 0
  if (have < qty) return fail('not-in-inventory')
  const earned = price * qty
  return {
    ok: true,
    earned,
    save: { ...save, coins: save.coins + earned, inventory: addInventory(save.inventory, id, -qty) },
  }
}
