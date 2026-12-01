import Phaser from 'phaser'
import { PROP_TEXTURES } from '../art/propsArt'
import { FESTIVAL_TEXTURES } from '../art/festivalArt'
import { floorSvg, ROOM_FIXED_SVG, wallpaperSvg } from '../art/roomArt'
import { gameItemTextures } from '../art/itemArt'
import { loadSvgTextures } from '../art/loadSvgTextures'
import { ensureCatLook } from '../systems/catTextures'
import { RES, SCENE_KEY } from '../config/constants'
import { useGameStore } from '../../stores/gameStore'
import { floorKey, wallKey } from './HomeScene'

/** Vẽ toàn bộ hình SVG thành texture rồi chuyển sang cảnh hiện tại. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  create(): void {
    const { save, location } = useGameStore.getState()
    const home = save?.home
    const wallpaper = home?.wallpaper ?? 'wall_hearts'
    const floor = home?.floor ?? 'floor_wood'
    Promise.all([
      loadSvgTextures(
        this,
        {
          room_fixed: ROOM_FIXED_SVG,
          [wallKey(wallpaper)]: wallpaperSvg(wallpaper),
          [floorKey(floor)]: floorSvg(floor),
          ...PROP_TEXTURES,
          ...FESTIVAL_TEXTURES,
          ...gameItemTextures(),
        },
        RES,
      ),
      ensureCatLook(this, save?.outfit ?? { hat: null, neck: null }, save?.cat.coat ?? 'ginger'),
      // Phaser vẽ chữ lên canvas nên phải chờ font tải xong.
      document.fonts.load('700 20px Nunito').catch(() => undefined),
      document.fonts.load('800 20px Nunito').catch(() => undefined),
    ])
      .then(() => this.scene.start(SCENE_KEY[location]))
      .catch((err) => console.error('[boot] Không tải được hình ảnh', err))
  }
}
