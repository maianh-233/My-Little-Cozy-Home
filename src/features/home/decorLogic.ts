import type { Location, Outfit, PlacedItem, SaveData } from '../../types/game'
import { getItem, isPlaceable, isUnique } from '../catalog/items'
import { addInventory, fail, type Result } from '../result'
import { canPlace, clampPlacement, defaultSpot, newUid } from './placement'

export const placedOf = (save: SaveData, loc: Location): PlacedItem[] =>
  loc === 'home' ? save.home.placed : loc === 'garden' ? save.garden.placed : save.kitchen.placed

const withPlaced = (save: SaveData, loc: Location, placed: PlacedItem[]): SaveData =>
  loc === 'home'
    ? { ...save, home: { ...save.home, placed } }
    : loc === 'garden'
      ? { ...save, garden: { ...save.garden, placed } }
      : { ...save, kitchen: { placed } }

/** Lấy đồ từ túi ra đặt vào nhà/vườn. */
export function placeFromInventory(save: SaveData, loc: Location, itemId: string, uid = newUid()): Result<{ uid: string }> {
  const item = getItem(itemId)
  if (!isPlaceable(item)) return fail('invalid')
  if (!canPlace(loc, item)) return fail('wrong-location')
  if ((save.inventory[itemId] ?? 0) < 1) return fail('not-in-inventory')
  const spot = defaultSpot(loc, item)
  const placed = [...placedOf(save, loc), { uid, itemId, x: spot.x, y: spot.y, flip: false }]
  return { ok: true, uid, save: { ...withPlaced(save, loc, placed), inventory: addInventory(save.inventory, itemId, -1) } }
}

export function moveItem(save: SaveData, loc: Location, uid: string, x: number, y: number): Result {
  const list = placedOf(save, loc)
  const target = list.find((p) => p.uid === uid)
  const item = getItem(target?.itemId ?? '')
  if (!target || !isPlaceable(item)) return fail('invalid')
  const pos = clampPlacement(loc, item, x, y)
  return { ok: true, save: withPlaced(save, loc, list.map((p) => (p.uid === uid ? { ...p, ...pos } : p))) }
}

export function flipItem(save: SaveData, loc: Location, uid: string): Result {
  const list = placedOf(save, loc)
  if (!list.some((p) => p.uid === uid)) return fail('invalid')
  return { ok: true, save: withPlaced(save, loc, list.map((p) => (p.uid === uid ? { ...p, flip: !p.flip } : p))) }
}

/** Cất đồ đang đặt trở lại túi. */
export function storeItem(save: SaveData, loc: Location, uid: string): Result {
  const list = placedOf(save, loc)
  const target = list.find((p) => p.uid === uid)
  if (!target) return fail('invalid')
  return {
    ok: true,
    save: {
      ...withPlaced(save, loc, list.filter((p) => p.uid !== uid)),
      inventory: addInventory(save.inventory, target.itemId, 1),
    },
  }
}

export function setSurface(save: SaveData, id: string): Result {
  const item = getItem(id)
  if (!item || (item.category !== 'wallpaper' && item.category !== 'floor')) return fail('invalid')
  if (!save.owned.includes(id)) return fail('not-owned')
  const home = item.category === 'wallpaper' ? { ...save.home, wallpaper: id } : { ...save.home, floor: id }
  return { ok: true, save: { ...save, home } }
}

/** Mặc/cởi trang phục. `id = null` để bỏ món ở vị trí đó. */
export function equip(save: SaveData, slot: keyof Outfit, id: string | null): Result {
  if (id !== null) {
    const item = getItem(id)
    if (!isUnique(item) || item.category !== slot) return fail('invalid')
    if (!save.owned.includes(id)) return fail('not-owned')
  }
  return { ok: true, save: { ...save, outfit: { ...save.outfit, [slot]: id } } }
}
