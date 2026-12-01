import Phaser from 'phaser'
import { LivingScene } from './LivingScene'
import { KITCHEN_FLOOR_TOP, KITCHEN_WINDOW, OVEN_RECT } from '../art/kitchenArt'
import { RES } from '../config/constants'
import { WeatherLayer } from '../systems/WeatherLayer'
import { AmbienceLayer } from '../systems/AmbienceLayer'
import { useGameStore } from '../../stores/gameStore'
import { sfx } from '../../services/audio'

/** Khu bếp: bấm vào lò để nấu ăn, làm bánh. */
export class KitchenScene extends LivingScene {
  protected readonly location = 'kitchen' as const

  constructor() {
    super('Kitchen')
  }

  protected buildBackground(): Phaser.GameObjects.Image {
    const bg = this.add.image(0, 0, 'kitchen_bg').setOrigin(0).setScale(1 / RES).setDepth(-1000)
    new WeatherLayer(this, 'window', KITCHEN_WINDOW)
    new AmbienceLayer(this, 'kitchen', 'window', KITCHEN_WINDOW)

    // Lò nướng: bấm để mở danh sách công thức. Có ánh sáng ấm nhấp nháy để gợi ý.
    const ov = OVEN_RECT
    const glow = this.add
      .rectangle(ov.x + ov.w / 2, ov.y + 110, ov.w - 70, 90, 0xffd2a8, 0.0)
      .setDepth(-990)
    this.tweens.add({ targets: glow, fillAlpha: 0.45, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const zone = this.add.zone(ov.x + ov.w / 2, ov.y + 40 + (KITCHEN_FLOOR_TOP - ov.y) / 2, ov.w, KITCHEN_FLOOR_TOP - ov.y + 80)
    zone.setInteractive({ useHandCursor: true })
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation()
      if (useGameStore.getState().decorMode) return
      sfx('click')
      useGameStore.getState().openPanel('kitchen')
    })
    return bg
  }

  protected groundTop(): number {
    return KITCHEN_FLOOR_TOP
  }
}
