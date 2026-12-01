import Phaser from 'phaser'
import { CAT_FRAMES, catTextureKey } from '../art/catArt'
import { PROP_TEXTURES } from '../art/propsArt'
import { ROOM_SVG } from '../art/roomArt'
import { loadSvgTextures } from '../art/loadSvgTextures'
import { registerCatAnims } from '../entities/Cat'
import { RES } from '../config/constants'

/** Vẽ toàn bộ hình SVG thành texture rồi chuyển sang cảnh ngôi nhà. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  create(): void {
    const catTextures = Object.fromEntries(
      Object.entries(CAT_FRAMES).map(([frame, markup]) => [catTextureKey(frame), markup]),
    )
    Promise.all([
      loadSvgTextures(this, { room: ROOM_SVG, ...PROP_TEXTURES, ...catTextures }, RES),
      // Phaser vẽ chữ lên canvas nên phải chờ font tải xong.
      document.fonts.load('700 20px Nunito').catch(() => undefined),
      document.fonts.load('800 20px Nunito').catch(() => undefined),
    ])
      .then(() => {
        registerCatAnims(this)
        this.scene.start('Home')
      })
      .catch((err) => console.error('[boot] Không tải được hình ảnh', err))
  }
}
