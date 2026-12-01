import type { Plot, SaveData } from '../../types/game'
import { getItem, isCrop, isSeed, itemsOf } from '../catalog/items'
import { addInventory, fail, type Result } from '../result'
import { addMilestone } from '../journal/milestones'

export const PLOT_COUNT = 6
export const READY_STAGE = 3
const ALL_CROPS = itemsOf('crop')

export const emptyPlot = (): Plot => ({ cropId: null, stage: 0, watered: false, stageStartedAt: 0 })

export type PlotStatus =
  | { kind: 'empty' }
  | { kind: 'needs-water'; stage: number }
  | { kind: 'growing'; stage: number; secondsLeft: number }
  | { kind: 'ready' }

/**
 * Cây lớn lên khi đã được tưới và đủ thời gian.
 * Mỗi lần tưới chỉ giúp cây lên một giai đoạn, sau đó cây chờ được tưới tiếp.
 * Cây không bao giờ héo hay chết, kể cả khi người chơi vắng lâu.
 * Trả về đúng object cũ nếu không có gì thay đổi.
 */
export function growPlot(plot: Plot, now: number): Plot {
  if (!plot.cropId || plot.stage >= READY_STAGE || !plot.watered) return plot
  const crop = getItem(plot.cropId)
  if (!isCrop(crop)) return plot
  if (now - plot.stageStartedAt < crop.stageSeconds[plot.stage] * 1000) return plot
  return { ...plot, stage: plot.stage + 1, watered: false, stageStartedAt: now }
}

export function growAll(plots: Plot[], now: number): Plot[] {
  let changed = false
  const next = plots.map((p) => {
    const g = growPlot(p, now)
    if (g !== p) changed = true
    return g
  })
  return changed ? next : plots
}

/** Trời mưa: mọi cây đang chờ tưới đều được tưới. */
export function rainWater(plots: Plot[], now: number): Plot[] {
  let changed = false
  const next = plots.map((p) => {
    if (!p.cropId || p.watered || p.stage >= READY_STAGE) return p
    changed = true
    return { ...p, watered: true, stageStartedAt: now }
  })
  return changed ? next : plots
}

export function plotStatus(plot: Plot, now: number): PlotStatus {
  if (!plot.cropId) return { kind: 'empty' }
  if (plot.stage >= READY_STAGE) return { kind: 'ready' }
  if (!plot.watered) return { kind: 'needs-water', stage: plot.stage }
  const crop = getItem(plot.cropId)
  const total = isCrop(crop) ? crop.stageSeconds[plot.stage] : 0
  const secondsLeft = Math.max(0, Math.ceil(total - (now - plot.stageStartedAt) / 1000))
  return { kind: 'growing', stage: plot.stage, secondsLeft }
}

const withPlot = (save: SaveData, index: number, plot: Plot): SaveData => ({
  ...save,
  garden: { ...save.garden, plots: save.garden.plots.map((p, i) => (i === index ? plot : p)) },
})

export function plant(save: SaveData, index: number, seedId: string): Result {
  const plot = save.garden.plots[index]
  const seed = getItem(seedId)
  if (!plot || !isSeed(seed)) return fail('invalid')
  if (plot.cropId) return fail('plot-busy')
  if ((save.inventory[seedId] ?? 0) < 1) return fail('not-in-inventory')
  const next = withPlot(save, index, { cropId: seed.crop, stage: 0, watered: false, stageStartedAt: 0 })
  return { ok: true, save: { ...next, inventory: addInventory(save.inventory, seedId, -1) } }
}

export function water(save: SaveData, index: number, now: number): Result {
  const plot = save.garden.plots[index]
  if (!plot?.cropId) return fail('invalid')
  if (plot.stage >= READY_STAGE) return fail('not-ready')
  if (plot.watered) return fail('already-watered')
  return { ok: true, save: withPlot(save, index, { ...plot, watered: true, stageStartedAt: now }) }
}

export function harvest(save: SaveData, index: number, now = Date.now()): Result<{ cropId: string; qty: number }> {
  const plot = save.garden.plots[index]
  if (!plot?.cropId) return fail('invalid')
  if (plot.stage < READY_STAGE) return fail('not-ready')
  const crop = getItem(plot.cropId)
  if (!isCrop(crop)) return fail('invalid')
  const next = withPlot(save, index, emptyPlot())
  const discovered = save.discovered.includes(crop.id) ? save.discovered : [...save.discovered, crop.id]
  let out: SaveData = { ...next, inventory: addInventory(save.inventory, crop.id, crop.yield), discovered }
  out = addMilestone(out, 'first-harvest', now)
  if (discovered.length === ALL_CROPS.length) out = addMilestone(out, 'all-crops', now)
  return { ok: true, cropId: crop.id, qty: crop.yield, save: out }
}
