import { describe, expect, it } from 'vitest'
import { createNewSave, KITCHEN_STARTER, normalizeSave } from '../services/saveService'
import { cook, isUnlocked, missingIngredients, RECIPES, getRecipe } from './kitchen/recipes'
import { arrangeFlowers, catchFish, finishYarnGame, giveTreat, MAX_YARN_REWARD, pickFish, YARN_GAME_ID } from './minigames/activities'
import { rainWater } from './garden/gardenLogic'
import { weatherAt, WEATHER_BLOCK_MS } from './weather/weather'
import { pickButterfly } from './garden/butterflies'
import { addPhoto, removePhoto, setNote, setStickers, MAX_NOTE } from './journal/photos'
import { sell } from './shop/economy'
import { ITEM_LIST } from './catalog/items'
import { goodsArt } from '../game/art/goodsArt'
import type { SaveData } from '../types/game'

const fresh = () => createNewSave('Mochi', 0)

function must<T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> {
  if (!r.ok) throw new Error(`Thao tác thất bại: ${JSON.stringify(r)}`)
  return r as Extract<T, { ok: true }>
}

describe('bếp', () => {
  it('người chơi mới đủ đồ để nướng bánh quy ngay', () => {
    const recipe = getRecipe('dish_cookie')!
    expect(isUnlocked(recipe, fresh())).toBe(true)
    expect(missingIngredients(recipe, fresh())).toEqual({})
  })

  it('nấu trừ nguyên liệu, thêm món, ghi sổ và cột mốc', () => {
    const r = must(cook(fresh(), 'dish_cookie', false, 5))
    expect(r.qty).toBe(1)
    expect(r.save.inventory.dish_cookie).toBe(1)
    expect(r.save.inventory.flour).toBe(KITCHEN_STARTER.flour - 1)
    expect(r.save.journal.cooked.dish_cookie).toBe(1)
    expect(r.save.journal.milestones.some((m) => m.id === 'first-dish')).toBe(true)
  })

  it('canh lò hoàn hảo được thêm một phần', () => {
    expect(must(cook(fresh(), 'dish_cookie', true)).qty).toBe(2)
  })

  it('thiếu nguyên liệu hoặc chưa mở khóa thì không nấu được', () => {
    expect(cook({ ...fresh(), inventory: {} }, 'dish_cookie', false).ok).toBe(false)
    const s = { ...fresh(), inventory: { strawberry: 9, flour: 9, egg: 9, milk: 9, sugar: 9 } }
    expect(isUnlocked(getRecipe('dish_strawberry_cake')!, s)).toBe(false)
    expect(cook(s, 'dish_strawberry_cake', false).ok).toBe(false)
  })

  it('công thức mở khóa khi thu hoạch cây tương ứng', () => {
    const r = getRecipe('dish_carrot_cake')!
    expect(isUnlocked(r, fresh())).toBe(false)
    expect(isUnlocked(r, { ...fresh(), discovered: ['carrot'] })).toBe(true)
  })

  it('mọi công thức dùng nguyên liệu và món có thật', () => {
    const ids = new Set(ITEM_LIST.map((i) => i.id))
    for (const r of RECIPES) {
      expect(ids.has(r.dish)).toBe(true)
      for (const ing of Object.keys(r.ingredients)) expect(ids.has(ing)).toBe(true)
    }
  })
})

describe('hoạt động', () => {
  it('câu cá thêm vào túi và sổ tay; cá vàng có cột mốc riêng', () => {
    const s = must(catchFish(fresh(), 'fish_golden', 1)).save
    expect(s.inventory.fish_golden).toBe(1)
    expect(s.journal.fish.fish_golden).toBe(1)
    expect(s.journal.milestones.map((m) => m.id)).toEqual(expect.arrayContaining(['first-fish', 'golden-fish']))
    expect(catchFish(fresh(), 'flour').ok).toBe(false)
  })

  it('chọn cá theo độ hiếm', () => {
    expect(pickFish(() => 0)).toBe('fish_minnow')
    expect(pickFish(() => 0.999)).toBe('fish_golden')
  })

  it('bắt len thưởng xu có giới hạn và ghi kỷ lục', () => {
    const a = must(finishYarnGame(fresh(), 25))
    expect(a.coins).toBe(25)
    expect(a.newBest).toBe(true)
    const b = must(finishYarnGame(a.save, 999))
    expect(b.coins).toBe(MAX_YARN_REWARD)
    expect(b.save.journal.bestScores[YARN_GAME_ID]).toBe(999)
    expect(must(finishYarnGame(b.save, 3)).newBest).toBe(false)
  })

  it('cắm hoa dùng 3 bông và tạo bình hoa đặt được', () => {
    const s = { ...fresh(), inventory: { tulip: 2, daisy: 1 } }
    const r = must(arrangeFlowers(s, 'mint', ['tulip', 'tulip', 'daisy']))
    expect(r.itemId).toBe('bouquet_mint')
    expect(r.save.inventory).toEqual({ bouquet_mint: 1 })
    expect(arrangeFlowers(s, 'mint', ['tulip', 'tulip', 'tulip']).ok).toBe(false)
    expect(arrangeFlowers({ ...s, inventory: { carrot: 3 } }, 'pink', ['carrot', 'carrot', 'carrot']).ok).toBe(false)
  })

  it('đút món cho mèo tăng chỉ số, thân thiết và có thể lên cấp', () => {
    const s: SaveData = { ...fresh(), inventory: { dish_salmon_bowl: 1 }, cat: { ...fresh().cat, bondPoints: 10 } }
    const r = must(giveTreat(s, 'dish_salmon_bowl'))
    expect(r.save.inventory.dish_salmon_bowl).toBeUndefined()
    expect(r.save.cat.bondPoints).toBe(22)
    expect(r.levelUp).toBe(2)
    expect(r.save.cat.stats.fullness).toBe(100)
    expect(giveTreat({ ...fresh(), inventory: { dish_cookie: 1 } }, 'dish_cookie').ok).toBe(false)
  })

  it('bán được cá và món ăn, không bán được nguyên liệu', () => {
    const s = { ...fresh(), inventory: { fish_carp: 2, dish_cookie: 1, flour: 3 } }
    expect(must(sell(s, 'fish_carp', 2)).earned).toBe(32)
    expect(must(sell(s, 'dish_cookie')).earned).toBe(30)
    expect(sell(s, 'flour').ok).toBe(false)
  })
})

describe('thời tiết và bướm', () => {
  it('thời tiết ổn định trong một khung và có đủ các loại', () => {
    const t0 = 1_700_000_000_000
    const start = Math.floor(t0 / WEATHER_BLOCK_MS) * WEATHER_BLOCK_MS
    expect(weatherAt(start)).toBe(weatherAt(start + WEATHER_BLOCK_MS - 1))
    const seen = new Set(Array.from({ length: 400 }, (_, i) => weatherAt(start + i * WEATHER_BLOCK_MS)))
    expect(seen).toEqual(new Set(['sunny', 'breeze', 'cloudy', 'rain']))
  })

  it('mưa tưới các cây đang chờ, bỏ qua ô trống và cây đã chín', () => {
    const plots = [
      { cropId: 'tulip', stage: 1, watered: false, stageStartedAt: 0 },
      { cropId: null, stage: 0, watered: false, stageStartedAt: 0 },
      { cropId: 'tulip', stage: 3, watered: false, stageStartedAt: 0 },
    ]
    const wet = rainWater(plots, 99)
    expect(wet[0]).toEqual({ cropId: 'tulip', stage: 1, watered: true, stageStartedAt: 99 })
    expect(wet[1]).toBe(plots[1])
    expect(wet[2]).toBe(plots[2])
    expect(rainWater(wet, 100)).toBe(wet)
  })

  it('bướm cầu vồng hiếm nhất', () => {
    expect(pickButterfly(() => 0.999).id).toBe('rainbow')
    expect(pickButterfly(() => 0).id).toBe('pink')
  })
})

describe('sổ kỷ niệm', () => {
  it('thêm ảnh, ghi chú, nhãn dán, xóa ảnh', () => {
    let s = addPhoto(fresh(), 'p1', 'garden', 7)
    expect(s.photos[0]).toMatchObject({ id: 'p1', location: 'garden', createdAt: 7 })
    expect(s.journal.milestones.some((m) => m.id === 'first-photo')).toBe(true)
    s = setNote(s, 'p1', 'x'.repeat(500))
    expect(s.photos[0].note).toHaveLength(MAX_NOTE)
    s = setStickers(s, 'p1', [{ id: 'a', emoji: '🌸', x: -20, y: 150 }])
    expect(s.photos[0].stickers[0]).toMatchObject({ x: 4, y: 96 })
    expect(removePhoto(s, 'p1').photos).toEqual([])
  })
})

describe('bản lưu phiên bản 3', () => {
  it('người chơi Phase 2 được nâng cấp và nhận đồ khô vào bếp', () => {
    const v2 = { ...fresh(), version: 2, inventory: { tulip: 2 } } as unknown as Record<string, unknown>
    delete v2.kitchen
    delete v2.journal
    delete v2.photos
    const s = normalizeSave(v2)!
    expect(s.version).toBe(3)
    expect(s.inventory.tulip).toBe(2)
    expect(s.inventory.flour).toBe(KITCHEN_STARTER.flour)
    expect(s.journal.milestones[0].id).toBe('first-day')
    expect(s.photos).toEqual([])
    expect(s.settings.musicVolume).toBeGreaterThan(0)
  })

  it('bản lưu v3 hợp lệ giữ nguyên', () => {
    let s = must(cook(fresh(), 'dish_cookie', true)).save
    s = addPhoto(s, 'p1', 'kitchen', 3)
    expect(normalizeSave(s)).toEqual(s)
  })

  it('mọi nguyên liệu, cá, món ăn đều có hình', () => {
    for (const i of ITEM_LIST.filter((x) => ['ingredient', 'fish', 'dish'].includes(x.category))) {
      expect(goodsArt(i.id), i.id).toMatch(/^<svg/)
    }
  })
})
