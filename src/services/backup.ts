import type { SaveData } from '../types/game'
import { normalizeSave, saveGame } from './saveService'
import { getPhoto, putPhoto } from './photoStore'

/**
 * Sao lưu ra file JSON để chuyển sang máy khác hoặc phòng khi xóa dữ liệu trình duyệt.
 * File chứa bản lưu và ảnh trong album (dạng data URL).
 */
export const BACKUP_FORMAT = 'my-little-cozy-home-backup'
/** Giới hạn kích thước file nhập (60 ảnh JPEG cỡ 1280×720 vẫn dư sức). */
export const MAX_BACKUP_CHARS = 60 * 1024 * 1024

export interface ParsedBackup {
  save: SaveData
  photos: Map<string, Blob>
}
export type BackupError = 'too-big' | 'not-json' | 'not-backup'

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

export async function createBackup(save: SaveData, now = Date.now()): Promise<string> {
  const photos: Record<string, string> = {}
  for (const p of save.photos) {
    const blob = await getPhoto(p.id)
    if (blob) photos[p.id] = await blobToDataUrl(blob)
  }
  return JSON.stringify({ format: BACKUP_FORMAT, version: 1, exportedAt: now, save, photos })
}

/** Đọc file sao lưu. Chấp nhận cả file chỉ chứa bản lưu (không có ảnh). */
export function parseBackup(text: string): ParsedBackup | BackupError {
  if (text.length > MAX_BACKUP_CHARS) return 'too-big'
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return 'not-json'
  }
  const file = isObj(raw) && raw.format === BACKUP_FORMAT ? raw : null
  const save = normalizeSave(file ? file.save : raw)
  if (!save) return 'not-backup'

  const sources = file && isObj(file.photos) ? file.photos : {}
  const photos = new Map<string, Blob>()
  for (const p of save.photos) {
    const url = sources[p.id]
    const blob = typeof url === 'string' ? dataUrlToBlob(url) : null
    if (blob) photos.set(p.id, blob)
  }
  return { save, photos }
}

/** Ghi bản sao lưu vào máy (ảnh trước, bản lưu sau). */
export async function restoreBackup(backup: ParsedBackup): Promise<boolean> {
  for (const [id, blob] of backup.photos) await putPhoto(id, blob)
  return saveGame(backup.save)
}

export function backupFileName(save: SaveData, now = new Date()): string {
  const name = save.cat.name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'meo'
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return `cozy-home-${name}-${day}.json`
}

/** Tải chuỗi xuống thành file (chỉ chạy trong trình duyệt). */
export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/

function dataUrlToBlob(url: string): Blob | null {
  const m = DATA_URL.exec(url)
  if (!m) return null
  try {
    const bin = atob(m[2])
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new Blob([bytes], { type: m[1] })
  } catch {
    return null
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${blob.type || 'image/jpeg'};base64,${btoa(bin)}`
}
