import Phaser from 'phaser'
import { LivingScene } from './LivingScene'
import { sunMotes, windowPetals } from '../interactions/effects'
import { floorSvg, FLOOR_TOP, HOME_WINDOW, wallpaperSvg } from '../art/roomArt'
import { WeatherLayer } from '../systems/WeatherLayer'
import { AmbienceLayer } from '../systems/AmbienceLayer'
import { loadSvgTextures } from '../art/loadSvgTextures'
import { RES } from '../config/constants'
import type { SaveData } from '../../types/game'
import { useGameStore } from '../../stores/gameStore'

export const wallKey = (id: string) => `wall_${id}`
export const floorKey = (id: string) => `floor_${id}`

/** Phòng khách: nơi mèo sống và người chơi trang trí. */
export class HomeScene extends LivingScene {
  protected readonly location = 'home' as const
  private wall!: Phaser.GameObjects.Image
  private floor!: Phaser.GameObjects.Image

  constructor() {
    super('Home')
  }

  protected buildBackground(): Phaser.GameObjects.Image {
    const home = useGameStore.getState().save?.home
    this.wall = this.add.image(0, 0, wallKey(home?.wallpaper ?? 'wall_hearts')).setOrigin(0).setScale(1 / RES).setDepth(-1000)
    this.floor = this.add.image(0, FLOOR_TOP, floorKey(home?.floor ?? 'floor_wood')).setOrigin(0).setScale(1 / RES).setDepth(-1000)
    this.add.image(0, 0, 'room_fixed').setOrigin(0).setScale(1 / RES).setDepth(-950)
    sunMotes(this)
    windowPetals(this)
    new WeatherLayer(this, 'window', HOME_WINDOW)
    new AmbienceLayer(this, 'home', 'window', HOME_WINDOW)
    return this.floor
  }

  protected groundTop(): number {
    return FLOOR_TOP
  }

  protected onStoreChange(now: SaveData | null, prev: SaveData | null): void {
    if (!now || !prev) return
    if (now.home.wallpaper !== prev.home.wallpaper) void this.swap(this.wall, wallKey(now.home.wallpaper), wallpaperSvg(now.home.wallpaper))
    if (now.home.floor !== prev.home.floor) void this.swap(this.floor, floorKey(now.home.floor), floorSvg(now.home.floor))
  }

  /** Vẽ texture mới (nếu cần), đổi hình, rồi xóa texture cũ cho nhẹ bộ nhớ. */
  private async swap(img: Phaser.GameObjects.Image, key: string, markup: string): Promise<void> {
    const old = img.texture.key
    if (old === key) return
    await loadSvgTextures(this, { [key]: markup }, RES)
    if (!img.active) return
    img.setTexture(key)
    this.cameras.main.flash(250, 255, 248, 239)
    if (old !== key && this.textures.exists(old)) this.textures.remove(old)
  }
}
