import type { Location, PlacedItem } from '../../types/game'
import type { Mount, PlaceableItem } from '../catalog/items'

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

/**
 * Vùng được phép đặt đồ, theo từng nơi và cách gắn.
 * Với đồ đặt sàn, (top, bottom) là giới hạn của đáy đồ vật.
 * Với đồ treo tường và thảm, là giới hạn của tâm.
 */
export const PLACEMENT: Record<Location, Partial<Record<Mount, Box>>> = {
  home: {
    wall: { left: 20, right: 1260, top: 40, bottom: 365 },
    floor: { left: 0, right: 1280, top: 478, bottom: 610 },
    rug: { left: 60, right: 1220, top: 520, bottom: 620 },
  },
  garden: {
    floor: { left: 0, right: 1280, top: 395, bottom: 610 },
  },
  kitchen: {
    wall: { left: 20, right: 1260, top: 40, bottom: 250 },
    floor: { left: 0, right: 1280, top: 500, bottom: 610 },
    rug: { left: 60, right: 1220, top: 530, bottom: 620 },
  },
}

/** Loại đồ nào được đặt ở đâu. */
export const LOCATION_CATEGORY: Record<Location, PlaceableItem['category']> = {
  home: 'furniture',
  garden: 'garden',
  kitchen: 'furniture',
}

const DEFAULT_SPOT: Record<Mount, { x: number; y: number }> = {
  floor: { x: 640, y: 560 },
  wall: { x: 250, y: 200 },
  rug: { x: 640, y: 570 },
}

export function canPlace(location: Location, item: PlaceableItem): boolean {
  return LOCATION_CATEGORY[location] === item.category && PLACEMENT[location][item.mount] !== undefined
}

const clampRange = (v: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)))

/** Giữ đồ vật trong vùng cho phép. */
export function clampPlacement(location: Location, item: PlaceableItem, x: number, y: number): { x: number; y: number } {
  const box = PLACEMENT[location][item.mount]
  if (!box) return { x, y }
  const cx = clampRange(x, box.left + item.w / 2, box.right - item.w / 2)
  const cy = item.mount === 'wall' ? clampRange(y, box.top + item.h / 2, box.bottom - item.h / 2) : clampRange(y, box.top, box.bottom)
  return { x: Math.round(cx), y: Math.round(cy) }
}

export function defaultSpot(location: Location, item: PlaceableItem): { x: number; y: number } {
  const spot =
    location === 'garden'
      ? { x: 640, y: 520 }
      : location === 'kitchen' && item.mount === 'wall'
        ? { x: 1100, y: 140 }
        : DEFAULT_SPOT[item.mount]
  return clampPlacement(location, item, spot.x, spot.y)
}

let counter = 0
export function newUid(now = Date.now()): string {
  counter = (counter + 1) % 1_000_000
  return `${now.toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

/** Bố cục mặc định của phòng khách (giống phòng ở Phase 1). */
export function defaultHomePlaced(): PlacedItem[] {
  return [
    { uid: 'default-rug', itemId: 'rug_lavender', x: 640, y: 568, flip: false },
    { uid: 'default-shelf', itemId: 'shelf_books', x: 235, y: 187, flip: false },
    { uid: 'default-painting', itemId: 'painting_flower', x: 1015, y: 205, flip: false },
    { uid: 'default-sofa', itemId: 'sofa_mint', x: 1030, y: 505, flip: false },
    { uid: 'default-plant', itemId: 'plant_monstera', x: 100, y: 522, flip: false },
  ]
}

export function defaultGardenPlaced(): PlacedItem[] {
  return [
    { uid: 'default-bench', itemId: 'bench_wood', x: 1060, y: 420, flip: false },
    { uid: 'default-lamp', itemId: 'lamp_garden', x: 900, y: 410, flip: false },
    { uid: 'default-pot', itemId: 'flowerpot_big', x: 230, y: 430, flip: false },
  ]
}
