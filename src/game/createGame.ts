import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { HomeScene } from './scenes/HomeScene'
import { GardenScene } from './scenes/GardenScene'
import { RES, WORLD_H, WORLD_W } from './config/constants'
import { resetCatTextures } from './systems/catTextures'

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
    scene: [BootScene, HomeScene, GardenScene],
  })
  game.events.once(Phaser.Core.Events.DESTROY, resetCatTextures)
  return game
}
