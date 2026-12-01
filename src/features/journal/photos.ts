import type { Location, PhotoMeta, SaveData, Sticker } from '../../types/game'
import { addMilestone } from './milestones'

export const MAX_PHOTOS = 60
export const MAX_STICKERS = 12
export const MAX_NOTE = 200

export const STICKERS = ['🌸', '💗', '⭐', '🐾', '🎀', '🍓', '🌈', '☁️', '🌷', '✨', '🍰', '🐟'] as const

export function addPhoto(save: SaveData, id: string, location: Location, now = Date.now()): SaveData {
  const meta: PhotoMeta = { id, createdAt: now, location, note: '', stickers: [] }
  return addMilestone({ ...save, photos: [meta, ...save.photos] }, 'first-photo', now)
}

const updatePhoto = (save: SaveData, id: string, fn: (p: PhotoMeta) => PhotoMeta): SaveData => ({
  ...save,
  photos: save.photos.map((p) => (p.id === id ? fn(p) : p)),
})

export const setNote = (save: SaveData, id: string, note: string) =>
  updatePhoto(save, id, (p) => ({ ...p, note: note.slice(0, MAX_NOTE) }))

const clampPct = (v: number) => Math.min(96, Math.max(4, v))

export const setStickers = (save: SaveData, id: string, stickers: Sticker[]) =>
  updatePhoto(save, id, (p) => ({
    ...p,
    stickers: stickers.slice(0, MAX_STICKERS).map((s) => ({ ...s, x: clampPct(s.x), y: clampPct(s.y) })),
  }))

export const removePhoto = (save: SaveData, id: string): SaveData => ({
  ...save,
  photos: save.photos.filter((p) => p.id !== id),
})
