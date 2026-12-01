import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { createNewSave, deleteSave, loadGame, normalizeSave, saveGame, STARTING_COINS } from './saveService'

describe('normalizeSave', () => {
  it('giữ nguyên bản lưu hợp lệ', () => {
    const save = createNewSave('Bơ', 1000)
    expect(normalizeSave(save)).toEqual(save)
  })

  it('từ chối dữ liệu không phải bản lưu', () => {
    expect(normalizeSave(null)).toBeNull()
    expect(normalizeSave('hello')).toBeNull()
    expect(normalizeSave({ version: 99, cat: {} })).toBeNull()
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

describe('nâng cấp bản lưu Phase 1', () => {
  it('giữ mèo, thêm quà khởi đầu và nhà mặc định', () => {
    const v1 = {
      version: 1,
      createdAt: 5,
      lastPlayedAt: 6,
      cat: { name: 'Bơ', stats: { fullness: 50, mood: 60, energy: 70 }, bondPoints: 33 },
      stats: { pets: 4, meals: 2, plays: 1, talks: 0 },
      settings: { language: 'vi', soundOn: false },
    }
    const s = normalizeSave(v1)!
    expect(s.version).toBe(2)
    expect(s.cat.bondPoints).toBe(33)
    expect(s.coins).toBe(STARTING_COINS)
    expect(s.inventory.seed_tulip).toBeGreaterThan(0)
    expect(s.home.placed.length).toBeGreaterThan(0)
    expect(s.garden.plots).toHaveLength(6)
    expect(s.settings.soundOn).toBe(false)
  })

  it('bỏ đồ không tồn tại, trang phục chưa sở hữu và cây lạ', () => {
    const base = createNewSave('Mochi', 1)
    const s = normalizeSave({
      ...base,
      inventory: { seed_tulip: 2, khong_co: 5, wall_mint_stripes: 1 },
      outfit: { hat: 'hat_bow', neck: null },
      garden: { ...base.garden, plots: [{ cropId: 'ma_thuat', stage: 2, watered: true, stageStartedAt: 0 }] },
      home: { ...base.home, placed: [...base.home.placed, { uid: 'x', itemId: 'bench_wood', x: 0, y: 0, flip: false }] },
    })!
    expect(s.inventory).toEqual({ seed_tulip: 2 })
    expect(s.outfit.hat).toBeNull()
    expect(s.garden.plots[0].cropId).toBeNull()
    expect(s.home.placed.some((p) => p.itemId === 'bench_wood')).toBe(false)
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
