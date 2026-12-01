import type { SaveData } from '../types/game'

/** Kết quả của một thao tác thuần trên bản lưu. */
export type Result<Extra = object> = ({ ok: true; save: SaveData } & Extra) | { ok: false; reason: FailReason }

export type FailReason =
  | 'not-enough-coins'
  | 'already-owned'
  | 'not-for-sale'
  | 'not-owned'
  | 'not-in-inventory'
  | 'wrong-location'
  | 'invalid'
  | 'plot-busy'
  | 'not-ready'
  | 'already-watered'

export const fail = (reason: FailReason) => ({ ok: false as const, reason })

/** Cộng/trừ số lượng một món trong túi đồ, xóa khi về 0. */
export function addInventory(inv: Record<string, number>, id: string, delta: number): Record<string, number> {
  const next = { ...inv }
  const n = (next[id] ?? 0) + delta
  if (n > 0) next[id] = n
  else delete next[id]
  return next
}
