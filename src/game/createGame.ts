import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { HomeScene } from './scenes/HomeScene'
import { RES, WORLD_H, WORLD_W } from './config/constants'

/** Tạo game Phaser gắn vào phần tử `parent`. */
export function createGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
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
    scene: [BootScene, HomeScene],
  })
}
