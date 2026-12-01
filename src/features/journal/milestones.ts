import type { SaveData } from '../../types/game'

/** Các cột mốc tự ghi vào sổ kỷ niệm. */
export type MilestoneId =
  | 'first-day'
  | 'first-harvest'
  | 'first-dish'
  | 'first-fish'
  | 'first-photo'
  | 'first-bouquet'
  | 'golden-fish'
  | 'all-crops'
  | `bond-${number}`

/** Thêm cột mốc nếu chưa có. Trả về đúng bản lưu cũ nếu đã có. */
export function addMilestone(save: SaveData, id: MilestoneId, at = Date.now()): SaveData {
  if (save.journal.milestones.some((m) => m.id === id)) return save
  return { ...save, journal: { ...save.journal, milestones: [...save.journal.milestones, { id, at }] } }
}
