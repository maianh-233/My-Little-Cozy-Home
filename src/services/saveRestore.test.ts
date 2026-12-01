import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { createStore, set } from 'idb-keyval'
import type { SaveData } from '../types/game'
import { itemsOf, type Category } from '../features/catalog/items'
import { createNewSave, deleteSave, KITCHEN_STARTER, loadGame, normalizeSave, saveGame } from './saveService'
import { MAX_NOTE, MAX_PHOTOS, MAX_STICKERS } from '../features/journal/photos'

const first = (c: Category) => {
  const item = itemsOf(c)[0]
  if (!item) throw new Error(`Danh mục ${c} trống`)
  return item.id
}

/** Bản lưu "đã chơi lâu": có đủ mọi loại dữ liệu. */
function richSave(): SaveData {
  const s = createNewSave('Bơ', 1_000)
  const hat = first('hat')
  const neck = first('neck')
  const wall = itemsOf('wallpaper').at(-1)!.id
  return {
    ...s,
    lastPlayedAt: 9_000,
    cat: { name: 'Bơ', coat: 'tabby', stats: { fullness: 12, mood: 34, energy: 56 }, bondPoints: 321 },
    stats: { pets: 10, meals: 20, plays: 30, talks: 40 },
    settings: { language: 'vi', soundOn: false, musicVolume: 0.2, sfxVolume: 0.9 },
    coins: 4321,
    inventory: { [first('seed')]: 4, [first('crop')]: 2, [first('dish')]: 1, [first('fish')]: 3 },
    owned: [...s.owned, hat, neck, wall],
    home: { ...s.home, wallpaper: wall },
    garden: {
      ...s.garden,
      plots: s.garden.plots.map((p, i) => (i === 0 ? { cropId: first('crop'), stage: 2, watered: true, stageStartedAt: 5_000 } : p)),
    },
    outfit: { hat, neck },
    discovered: [first('crop')],
    journal: {
      ...s.journal,
      cooked: { [first('dish')]: 2 },
      fish: { [first('fish')]: 5 },
      butterflies: ['pink', 'yellow'],
      milestones: [...s.journal.milestones, { id: 'first-harvest', at: 2_000 }],
      bestScores: { yarn: 17, fishing: 4 },
    },
    photos: [{ id: 'p1', createdAt: 3_000, location: 'garden', note: 'Bơ ngủ trưa', stickers: [{ id: 's1', emoji: '🌸', x: 30, y: 40 }] }],
  }
}

describe('khôi phục bản lưu đầy đủ', () => {
  it('giữ nguyên mọi dữ liệu của bản lưu hợp lệ', () => {
    const save = richSave()
    expect(normalizeSave(save)).toEqual(save)
  })

  it('qua JSON (xuất/nhập file) vẫn giữ nguyên', () => {
    const save = richSave()
    expect(normalizeSave(JSON.parse(JSON.stringify(save)))).toEqual(save)
  })

  it('chuẩn hóa hai lần cho cùng kết quả', () => {
    const messy = { ...richSave(), coins: -5, cat: { name: 'Bơ', stats: { fullness: 500 } } }
    const once = normalizeSave(messy)!
    expect(normalizeSave(once)).toEqual(once)
  })
})

describe('nâng cấp bản lưu cũ', () => {
  it('Phase 2 (version 2): giữ đồ đạc, cộng thêm đồ khô làm bánh', () => {
    const v3 = richSave()
    const v2: Record<string, unknown> = { ...v3, version: 2 }
    delete v2.kitchen
    delete v2.journal
    delete v2.photos
    const s = normalizeSave(v2)!
    expect(s.version).toBe(3)
    expect(s.coins).toBe(4321)
    expect(s.outfit).toEqual(v3.outfit)
    expect(s.garden.plots[0]).toEqual(v3.garden.plots[0])
    for (const [id, n] of Object.entries(KITCHEN_STARTER)) expect(s.inventory[id]).toBe((v3.inventory[id] ?? 0) + n)
    expect(s.kitchen.placed).toEqual([])
    expect(s.photos).toEqual([])
    expect(s.journal.milestones.map((m) => m.id)).toContain('first-day')
  })

  it('bản đã ở version 3 không được tặng thêm đồ khô lần nữa', () => {
    const save = richSave()
    expect(normalizeSave(save)!.inventory).toEqual(save.inventory)
  })
})

describe('dữ liệu hỏng', () => {
  it('sai kiểu ở mọi trường lớn vẫn ra bản lưu dùng được', () => {
    const s = normalizeSave({
      version: 3,
      cat: { name: 42, stats: 'x' },
      stats: [],
      settings: { soundOn: 'yes', musicVolume: 7, sfxVolume: -1 },
      coins: 'nhiều',
      inventory: ['a'],
      owned: 'all',
      home: 5,
      garden: { plots: 'x', placed: {} },
      outfit: 'cute',
      discovered: {},
      kitchen: null,
      journal: { cooked: 'x', butterflies: [1, 'pink', 'pink', 'rong'], milestones: [{ id: 1 }] },
      photos: 'x',
    })!
    expect(s.cat.name).toBe('Mochi')
    expect(s.settings).toMatchObject({ soundOn: true, musicVolume: 1, sfxVolume: 0 })
    expect(s.coins).toBeGreaterThanOrEqual(0)
    expect(s.garden.plots).toHaveLength(6)
    expect(s.outfit).toEqual({ hat: null, neck: null })
    expect(s.journal.butterflies).toEqual(['pink'])
    expect(s.journal.milestones.map((m) => m.id)).toEqual(['first-day'])
    expect(s.photos).toEqual([])
  })

  it('số NaN / Infinity bị thay bằng giá trị mặc định', () => {
    const s = normalizeSave({ ...richSave(), coins: Number.NaN, cat: { name: 'Bơ', stats: { fullness: Infinity, mood: NaN, energy: 50 }, bondPoints: NaN } })!
    expect(s.coins).toBe(150)
    expect(s.cat.stats).toEqual({ fullness: 70, mood: 75, energy: 50 })
    expect(s.cat.bondPoints).toBe(0)
  })

  it('tên mèo quá dài bị cắt còn 20 ký tự', () => {
    expect(normalizeSave({ ...richSave(), cat: { name: 'M'.repeat(100) } })!.cat.name).toHaveLength(20)
  })

  it('ảnh: giới hạn số lượng, ghi chú, sticker và vị trí sticker', () => {
    const photos = Array.from({ length: MAX_PHOTOS + 5 }, (_, i) => ({
      id: `p${i}`,
      createdAt: i,
      location: i === 0 ? 'mặt trăng' : 'home',
      note: 'x'.repeat(MAX_NOTE + 50),
      stickers: Array.from({ length: MAX_STICKERS + 3 }, () => ({ emoji: '🌸', x: -50, y: 500 })),
    }))
    const s = normalizeSave({ ...richSave(), photos })!
    expect(s.photos).toHaveLength(MAX_PHOTOS)
    expect(s.photos[0].location).toBe('home')
    expect(s.photos[0].note).toHaveLength(MAX_NOTE)
    expect(s.photos[0].stickers).toHaveLength(MAX_STICKERS)
    expect(s.photos[0].stickers[0]).toMatchObject({ x: 4, y: 96 })
  })

  it('đồ trang trí trùng uid chỉ giữ một', () => {
    const save = richSave()
    const dup = save.home.placed[0]
    const s = normalizeSave({ ...save, home: { ...save.home, placed: [dup, { ...dup, x: 10 }] } })!
    expect(s.home.placed.filter((p) => p.uid === dup.uid)).toHaveLength(1)
  })

  it('xáo trộn ngẫu nhiên các trường không bao giờ làm lỗi', () => {
    const junk = [null, undefined, 0, -1, NaN, '', 'x', [], {}, [null], { a: 1 }, true]
    const keys = Object.keys(richSave())
    let seed = 7
    const rand = (n: number) => ((seed = (seed * 16807) % 2147483647) % n)
    for (let round = 0; round < 300; round++) {
      const raw: Record<string, unknown> = { ...richSave() }
      for (let k = 0; k < 4; k++) raw[keys[rand(keys.length)]] = junk[rand(junk.length)]
      raw.version = 3
      raw.cat = { name: 'Bơ' }
      expect(() => normalizeSave(raw)).not.toThrow()
    }
  })
})

describe('IndexedDB', () => {
  beforeEach(() => deleteSave())

  it('lưu bản đầy đủ rồi đọc lại y nguyên', async () => {
    const save = richSave()
    expect(await saveGame(save)).toBe(true)
    expect(await loadGame()).toEqual(save)
  })

  it('bản lưu cũ trong máy được nâng cấp khi đọc', async () => {
    await set('save-slot-1', { version: 1, cat: { name: 'Mít' } }, createStore('my-little-cozy-home', 'saves'))
    const s = await loadGame()
    expect(s?.version).toBe(3)
    expect(s?.cat.name).toBe('Mít')
  })

  it('dữ liệu rác trong máy thì coi như chưa có bản lưu', async () => {
    await set('save-slot-1', 'rác', createStore('my-little-cozy-home', 'saves'))
    expect(await loadGame()).toBeNull()
  })

  it('lưu nhiều lần liên tiếp thì bản cuối cùng thắng', async () => {
    const saves = [1, 2, 3].map((n) => ({ ...richSave(), coins: n }))
    await Promise.all(saves.map(saveGame))
    expect((await loadGame())?.coins).toBe(3)
  })
})
