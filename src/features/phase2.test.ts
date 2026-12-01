import { describe, expect, it } from 'vitest'
import { createNewSave } from '../services/saveService'
import { buy, sell } from './shop/economy'
import { growPlot, harvest, plant, plotStatus, water } from './garden/gardenLogic'
import { equip, flipItem, moveItem, placeFromInventory, setSurface, storeItem } from './home/decorLogic'
import { isCrop, ITEM_LIST } from './catalog/items'
import { gameItemTextures, itemThumbSvg } from '../game/art/itemArt'
import type { SaveData } from '../types/game'

const fresh = () => createNewSave('Mochi', 0)

function must<T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> {
  if (!r.ok) throw new Error(`Thao tác thất bại: ${JSON.stringify(r)}`)
  return r as Extract<T, { ok: true }>
}

describe('cửa hàng', () => {
  it('mua hạt giống trừ xu và thêm vào túi', () => {
    const r = must(buy(fresh(), 'seed_daisy', 5))
    expect(r.save.coins).toBe(150 - 40)
    expect(r.save.inventory.seed_daisy).toBe(5)
  })

  it('không mua được khi thiếu xu', () => {
    expect(buy({ ...fresh(), coins: 3 }, 'sofa_mint')).toEqual({ ok: false, reason: 'not-enough-coins' })
  })

  it('đồ độc nhất chỉ mua một lần', () => {
    const r = must(buy(fresh(), 'hat_bow'))
    expect(buy(r.save, 'hat_bow')).toEqual({ ok: false, reason: 'already-owned' })
  })

  it('bán nông sản lấy xu', () => {
    const s = { ...fresh(), inventory: { tulip: 3 } }
    const r = must(sell(s, 'tulip', 3))
    expect(r.earned).toBe(42)
    expect(r.save.inventory.tulip).toBeUndefined()
    expect(sell(s, 'tulip', 4).ok).toBe(false)
    expect(sell(s, 'seed_tulip', 1).ok).toBe(false)
  })
})

describe('khu vườn', () => {
  const growFirst = (s: SaveData, now: number): SaveData => ({
    ...s,
    garden: { ...s.garden, plots: [growPlot(s.garden.plots[0], now), ...s.garden.plots.slice(1)] },
  })

  it('gieo, tưới, lớn dần rồi thu hoạch', () => {
    let s = must(plant(fresh(), 0, 'seed_tulip')).save
    expect(s.inventory.seed_tulip).toBe(2)
    expect(plotStatus(s.garden.plots[0], 0).kind).toBe('needs-water')

    let t = 1000
    for (let stage = 0; stage < 3; stage++) {
      s = must(water(s, 0, t)).save
      // Chưa đủ thời gian thì chưa lớn.
      expect(growPlot(s.garden.plots[0], t + 1000)).toBe(s.garden.plots[0])
      t += 200_000
      s = growFirst(s, t)
      expect(s.garden.plots[0].stage).toBe(stage + 1)
    }
    expect(plotStatus(s.garden.plots[0], t).kind).toBe('ready')
    const h = must(harvest(s, 0))
    expect(h.qty).toBe(2)
    expect(h.save.inventory.tulip).toBe(2)
    expect(h.save.discovered).toEqual(['tulip'])
    expect(h.save.garden.plots[0].cropId).toBeNull()
  })

  it('cây không tưới thì chờ mãi, không héo', () => {
    const plot = must(plant(fresh(), 1, 'seed_carrot')).save.garden.plots[1]
    expect(growPlot(plot, 10 ** 12)).toBe(plot)
  })

  it('mỗi lần tưới chỉ lớn một giai đoạn', () => {
    const s = must(water(must(plant(fresh(), 0, 'seed_tulip')).save, 0, 0)).save
    const grown = growPlot(s.garden.plots[0], 10 ** 12)
    expect(grown.stage).toBe(1)
    expect(growPlot(grown, 10 ** 13)).toBe(grown)
  })

  it('không gieo vào ô đã có cây, không thu hoạch cây chưa chín', () => {
    const s = must(plant(fresh(), 0, 'seed_tulip')).save
    expect(plant(s, 0, 'seed_tulip')).toEqual({ ok: false, reason: 'plot-busy' })
    expect(harvest(s, 0)).toEqual({ ok: false, reason: 'not-ready' })
  })
})

describe('trang trí và trang phục', () => {
  it('đặt đồ từ túi, di chuyển, lật, cất lại', () => {
    const s0 = { ...fresh(), inventory: { lamp_floor: 1 } }
    const placed = must(placeFromInventory(s0, 'home', 'lamp_floor', 'u1'))
    expect(placed.save.inventory.lamp_floor).toBeUndefined()
    const moved = must(moveItem(placed.save, 'home', 'u1', -500, 9999))
    const lamp = moved.save.home.placed.find((p) => p.uid === 'u1')!
    // Bị giữ trong vùng sàn cho phép.
    expect(lamp.x).toBeGreaterThanOrEqual(45)
    expect(lamp.y).toBeLessThanOrEqual(610)
    expect(must(flipItem(moved.save, 'home', 'u1')).save.home.placed.find((p) => p.uid === 'u1')!.flip).toBe(true)
    expect(must(storeItem(moved.save, 'home', 'u1')).save.inventory.lamp_floor).toBe(1)
  })

  it('đồ vườn không đặt được trong nhà', () => {
    const s = { ...fresh(), inventory: { bench_wood: 1 } }
    expect(placeFromInventory(s, 'home', 'bench_wood')).toEqual({ ok: false, reason: 'wrong-location' })
    expect(placeFromInventory(s, 'garden', 'bench_wood').ok).toBe(true)
  })

  it('chỉ dùng được giấy dán tường và trang phục đã sở hữu', () => {
    expect(setSurface(fresh(), 'wall_mint_stripes')).toEqual({ ok: false, reason: 'not-owned' })
    expect(equip(fresh(), 'hat', 'hat_bow')).toEqual({ ok: false, reason: 'not-owned' })
    expect(equip(fresh(), 'hat', 'neck_bell').ok).toBe(false)
    const owned = { ...fresh(), owned: [...fresh().owned, 'hat_bow'] }
    expect(equip(owned, 'hat', 'hat_bow').ok).toBe(true)
  })
})

describe('hình vẽ', () => {
  it('mọi vật phẩm đều có ảnh thu nhỏ hợp lệ', () => {
    for (const item of ITEM_LIST) expect(itemThumbSvg(item.id)).toMatch(/^<svg[\s\S]*<\/svg>$/)
  })

  it('mọi cây trồng đều có texture cho từng giai đoạn', () => {
    const tex = gameItemTextures()
    for (const item of ITEM_LIST.filter(isCrop)) {
      expect(tex[`plant_${item.id}_2`]).toBeDefined()
      expect(tex[`plant_${item.id}_3`]).toBeDefined()
    }
    for (const id of ['sofa_mint', 'bench_wood', 'cat_tower']) expect(tex[`item_${id}`]).toBeDefined()
  })
})
