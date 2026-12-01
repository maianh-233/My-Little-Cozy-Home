import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { createNewSave, deleteSave, loadGame, normalizeSave, saveGame } from './saveService'

describe('normalizeSave', () => {
  it('giữ nguyên bản lưu hợp lệ', () => {
    const save = createNewSave('Bơ', 1000)
    expect(normalizeSave(save)).toEqual(save)
  })

  it('từ chối dữ liệu không phải bản lưu', () => {
    expect(normalizeSave(null)).toBeNull()
    expect(normalizeSave('hello')).toBeNull()
    expect(normalizeSave({ version: 2, cat: {} })).toBeNull()
  })

  it('sửa các trường sai hoặc thiếu', () => {
    const fixed = normalizeSave({
      version: 1,
      cat: { name: 'Mít', stats: { fullness: 999, mood: 'abc' }, bondPoints: -5 },
    })
    expect(fixed?.cat.name).toBe('Mít')
    expect(fixed?.cat.stats.fullness).toBe(100)
    expect(fixed?.cat.stats.mood).toBe(75)
    expect(fixed?.cat.bondPoints).toBe(0)
    expect(fixed?.stats.pets).toBe(0)
  })

  it('tên trống thì dùng tên mặc định', () => {
    expect(createNewSave('   ').cat.name).toBe('Mochi')
  })
})

describe('IndexedDB', () => {
  it('lưu rồi đọc lại đúng dữ liệu', async () => {
    const save = createNewSave('Mochi', 42)
    save.cat.bondPoints = 17
    expect(await saveGame(save)).toBe(true)
    expect(await loadGame()).toEqual(save)
    await deleteSave()
    expect(await loadGame()).toBeNull()
  })
})
