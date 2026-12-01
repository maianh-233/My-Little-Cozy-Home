import Phaser from 'phaser'
import type { Plot } from '../../types/game'
import { plantTextureKey } from '../art/itemArt'
import { plotStatus } from '../../features/garden/gardenLogic'
import { RES, type Point } from '../config/constants'

/** Vị trí tâm của 6 ô đất (2 hàng × 3 cột). */
export const PLOT_POSITIONS: Point[] = [
  { x: 470, y: 478 },
  { x: 640, y: 478 },
  { x: 810, y: 478 },
  { x: 470, y: 574 },
  { x: 640, y: 574 },
  { x: 810, y: 574 },
]

interface PlotView {
  base: Phaser.GameObjects.Image
  plant: Phaser.GameObjects.Image
  icon: Phaser.GameObjects.Image
  key: string
}

/** Vẽ các ô đất, cây và biểu tượng nhắc (cần tưới / chín rồi). */
export class GardenPlots {
  private readonly views: PlotView[]

  constructor(scene: Phaser.Scene, onClick: (index: number) => void) {
    this.views = PLOT_POSITIONS.map((pos, i) => {
      const base = scene.add.image(pos.x, pos.y, 'plot_dry').setScale(1 / RES).setDepth(-700)
      const plant = scene.add.image(pos.x, pos.y + 14, 'plant_seed').setOrigin(0.5, 1).setScale(1 / RES).setVisible(false)
      plant.setDepth(pos.y + 14)
      const icon = scene.add.image(pos.x + 46, pos.y - 70, 'icon_water').setScale(0.9 / RES).setDepth(80_000).setVisible(false)
      scene.tweens.add({ targets: icon, y: icon.y - 8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

      for (const obj of [base, plant, icon]) {
        obj.setInteractive({ useHandCursor: true })
        obj.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
          e.stopPropagation()
          onClick(i)
        })
      }
      return { base, plant, icon, key: '' }
    })
  }

  sync(plots: Plot[], now: number): void {
    plots.forEach((plot, i) => {
      const v = this.views[i]
      if (!v) return
      const status = plotStatus(plot, now)
      v.base.setTexture(plot.watered ? 'plot_wet' : 'plot_dry')
      if (!plot.cropId) {
        v.plant.setVisible(false)
      } else {
        const key = plantTextureKey(plot.cropId, plot.stage)
        if (v.key !== key) {
          v.plant.setTexture(key)
          // Nhún nhẹ mỗi khi cây lớn thêm.
          v.plant.scene.tweens.add({ targets: v.plant, scaleY: { from: 0.7 / RES, to: 1 / RES }, duration: 380, ease: 'Back.easeOut' })
        }
        v.key = key
        v.plant.setVisible(true)
      }
      if (!plot.cropId) v.key = ''
      const icon = status.kind === 'needs-water' ? 'icon_water' : status.kind === 'ready' ? 'icon_ready' : null
      v.icon.setVisible(icon !== null)
      if (icon) v.icon.setTexture(icon)
    })
  }

  center(index: number): Point {
    return PLOT_POSITIONS[index]
  }
}
