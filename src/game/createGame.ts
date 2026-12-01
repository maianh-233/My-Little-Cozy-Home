import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { HomeScene } from './scenes/HomeScene'
import { GardenScene } from './scenes/GardenScene'
import { KitchenScene } from './scenes/KitchenScene'
import { RES, WORLD_H, WORLD_W } from './config/constants'
import { resetCatTextures } from './systems/catTextures'
import { gameBus } from '../utils/eventBus'

/** Ảnh lưu ở kích thước thế giới game (1280 × 720), JPEG cho nhẹ. */
const PHOTO_QUALITY = 0.88

/** Tạo game Phaser gắn vào phần tử `parent`. */
export function createGame(parent: HTMLElement): Phaser.Game {
  resetCatTextures()
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: WORLD_W * RES,
    height: WORLD_H * RES,
    backgroundColor: '#fbe4ea',
    banner: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: { antialias: true },
    // Chỉ nhận chuột/chạm trên chính canvas. Nếu không, bấm vào giao diện React
    // nằm đè lên (nút, hộp thoại) cũng bị Phaser tính là bấm vào thế giới game.
    input: { windowEvents: false },
    scene: [BootScene, HomeScene, GardenScene, KitchenScene],
  })

  // Chụp ảnh: Phaser chụp ở khung hình kế tiếp, sau đó thu nhỏ và nén JPEG.
  const offSnapshot = gameBus.on('snapshot', (done) => {
    game.renderer.snapshot((image) => {
      if (!(image instanceof HTMLImageElement)) return done(null)
      const canvas = document.createElement('canvas')
      canvas.width = WORLD_W
      canvas.height = WORLD_H
      const ctx = canvas.getContext('2d')
      if (!ctx) return done(null)
      ctx.drawImage(image, 0, 0, WORLD_W, WORLD_H)
      canvas.toBlob((blob) => done(blob), 'image/jpeg', PHOTO_QUALITY)
    })
  })

  // Chỉ khi chạy dev: mở game ra console để thử nghiệm.
  if (import.meta.env.DEV) Object.assign(window, { __game: game })

  game.events.once(Phaser.Core.Events.DESTROY, () => {
    offSnapshot()
    resetCatTextures()
  })
  return game
}
