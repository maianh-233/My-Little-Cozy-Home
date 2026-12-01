import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SaveData } from '../types/game'

const photoDb = new Map<string, Blob>()
vi.mock('./photoStore', () => ({
  getPhoto: async (id: string) => photoDb.get(id) ?? null,
  putPhoto: async (id: string, blob: Blob) => (photoDb.set(id, blob), true),
  deletePhoto: async (id: string) => void photoDb.delete(id),
}))
const saved: SaveData[] = []
vi.mock('./saveService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./saveService')>()),
  saveGame: async (s: SaveData) => (saved.push(s), true),
}))

const { BACKUP_FORMAT, backupFileName, createBackup, MAX_BACKUP_CHARS, parseBackup, restoreBackup } = await import('./backup')
const { createNewSave } = await import('./saveService')

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 250, 251, 0xff, 0xd9])

function saveWithPhotos(): SaveData {
  const s = createNewSave('Bơ', 1)
  return {
    ...s,
    coins: 999,
    photos: [
      { id: 'a', createdAt: 1, location: 'home', note: 'một', stickers: [] },
      { id: 'b', createdAt: 2, location: 'garden', note: '', stickers: [{ id: 's', emoji: '🌸', x: 10, y: 20 }] },
    ],
  }
}

beforeEach(() => {
  photoDb.clear()
  saved.length = 0
})

describe('sao lưu ra file', () => {
  it('xuất rồi nhập lại giữ nguyên bản lưu và ảnh', async () => {
    const save = saveWithPhotos()
    photoDb.set('a', new Blob([JPEG], { type: 'image/jpeg' }))
    photoDb.set('b', new Blob([JPEG.slice(0, 5)], { type: 'image/png' }))
    const text = await createBackup(save, 123)
    expect(JSON.parse(text)).toMatchObject({ format: BACKUP_FORMAT, exportedAt: 123 })

    photoDb.clear()
    const parsed = parseBackup(text)
    if (typeof parsed === 'string') throw new Error(parsed)
    expect(parsed.save).toEqual(save)
    expect(await restoreBackup(parsed)).toBe(true)
    expect(saved).toEqual([save])
    expect(new Uint8Array(await photoDb.get('a')!.arrayBuffer())).toEqual(JPEG)
    expect(photoDb.get('b')!.type).toBe('image/png')
  })

  it('ảnh đã mất khỏi máy thì bỏ qua, bản lưu vẫn xuất được', async () => {
    const save = saveWithPhotos()
    photoDb.set('a', new Blob([JPEG], { type: 'image/jpeg' }))
    const parsed = parseBackup(await createBackup(save))
    if (typeof parsed === 'string') throw new Error(parsed)
    expect([...parsed.photos.keys()]).toEqual(['a'])
    expect(parsed.save.photos).toHaveLength(2)
  })

  it('chấp nhận file chỉ chứa bản lưu', () => {
    const save = saveWithPhotos()
    const parsed = parseBackup(JSON.stringify(save))
    expect(typeof parsed === 'string' ? parsed : parsed.save).toEqual(save)
  })

  it('báo lỗi rõ ràng với file sai', () => {
    expect(parseBackup('{oops')).toBe('not-json')
    expect(parseBackup('{"hello":1}')).toBe('not-backup')
    expect(parseBackup(JSON.stringify({ format: BACKUP_FORMAT, save: 'x' }))).toBe('not-backup')
    expect(parseBackup(' '.repeat(MAX_BACKUP_CHARS + 1))).toBe('too-big')
  })

  it('chỉ nhận ảnh dạng data URL hợp lệ và thuộc bản lưu', () => {
    const save = saveWithPhotos()
    const text = JSON.stringify({
      format: BACKUP_FORMAT,
      save,
      photos: { a: 'javascript:alert(1)', b: 'data:text/html;base64,PGI+', khac: 'data:image/png;base64,AAAA' },
    })
    const parsed = parseBackup(text)
    if (typeof parsed === 'string') throw new Error(parsed)
    expect(parsed.photos.size).toBe(0)
  })

  it('dữ liệu bản lưu trong file được chuẩn hóa như khi đọc từ máy', () => {
    const save = { ...saveWithPhotos(), coins: -100, version: 1 }
    const parsed = parseBackup(JSON.stringify({ format: BACKUP_FORMAT, save, photos: {} }))
    if (typeof parsed === 'string') throw new Error(parsed)
    expect(parsed.save.version).toBe(3)
    expect(parsed.save.coins).toBeGreaterThanOrEqual(0)
  })

  it('tên file an toàn, có tên mèo và ngày', () => {
    const save = { ...saveWithPhotos(), cat: { ...saveWithPhotos().cat, name: 'Bơ / Mít?' } }
    expect(backupFileName(save, new Date(2026, 11, 1))).toBe('cozy-home-Bơ-Mít-2026-12-01.json')
  })
})
