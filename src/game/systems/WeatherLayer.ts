import Phaser from 'phaser'
import { RES, WORLD_H, WORLD_W } from '../config/constants'
import { weatherAt, type Weather } from '../../features/weather/weather'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const WEATHER_DEPTH = 85_000

/**
 * Vẽ thời tiết hiện tại.
 * - Ngoài trời: mưa rơi khắp màn hình, mây trôi, cánh hoa bay, trời tối nhẹ khi mưa.
 * - Trong nhà: chỉ thấy qua khung cửa sổ, cộng thêm ánh sáng dịu đi một chút.
 */
export class WeatherLayer {
  current: Weather | null = null
  private parts: Phaser.GameObjects.GameObject[] = []
  private readonly mask?: Phaser.Display.Masks.GeometryMask
  private readonly maskShape?: Phaser.GameObjects.Graphics
  private readonly timer: Phaser.Time.TimerEvent

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly mode: 'outdoor' | 'window',
    private readonly windowRect?: Rect,
    /** Gọi khi thời tiết đổi (ví dụ để giấu bướm khi mưa). */
    private readonly onChange?: (w: Weather) => void,
  ) {
    if (mode === 'window' && windowRect) {
      this.maskShape = scene.make.graphics({}, false)
      this.maskShape.fillStyle(0xffffff).fillRect(windowRect.x, windowRect.y, windowRect.w, windowRect.h)
      this.mask = this.maskShape.createGeometryMask()
    }
    this.refresh()
    this.timer = scene.time.addEvent({ delay: 5000, loop: true, callback: () => this.refresh() })
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy())
  }

  private refresh(): void {
    const w = weatherAt(Date.now())
    if (w === this.current) return
    this.current = w
    this.clear()
    this.build(w)
    this.onChange?.(w)
  }

  private build(w: Weather): void {
    const s = this.scene
    const area: Rect = this.mode === 'window' && this.windowRect ? this.windowRect : { x: 0, y: 0, w: WORLD_W, h: WORLD_H }
    const add = <T extends Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Mask>(obj: T, masked = true): T => {
      if (masked && this.mask) obj.setMask(this.mask)
      this.parts.push(obj)
      return obj
    }

    // Trời tối dịu khi mưa hoặc nhiều mây.
    if (w === 'rain' || w === 'cloudy') {
      const alpha = this.mode === 'outdoor' ? (w === 'rain' ? 0.16 : 0.08) : w === 'rain' ? 0.07 : 0.03
      add(s.add.rectangle(0, 0, WORLD_W, WORLD_H, 0x6f7fa6, alpha).setOrigin(0).setDepth(WEATHER_DEPTH - 1), false)
      if (this.mask) add(s.add.rectangle(area.x, area.y, area.w, area.h, 0x8d9cc0, w === 'rain' ? 0.35 : 0.2).setOrigin(0).setDepth(-940))
    }

    if (w === 'rain') {
      const rain = s.add.particles(0, 0, 'raindrop', {
        x: { min: area.x - 40, max: area.x + area.w + 40 },
        y: area.y - 30,
        lifespan: this.mode === 'outdoor' ? 1400 : 600,
        speedY: { min: 520, max: 680 },
        speedX: -60,
        rotate: 6,
        scale: { min: 0.35 / RES, max: 0.6 / RES },
        alpha: { start: 0.9, end: 0.5 },
        quantity: this.mode === 'outdoor' ? 3 : 1,
        frequency: this.mode === 'outdoor' ? 20 : 40,
      })
      rain.setDepth(this.mode === 'outdoor' ? WEATHER_DEPTH : -930)
      add(rain)
    }

    if (w === 'cloudy' || (w === 'rain' && this.mode === 'outdoor')) {
      const count = this.mode === 'outdoor' ? 4 : 2
      for (let i = 0; i < count; i++) {
        const y = area.y + 10 + Math.random() * Math.min(area.h * 0.5, 160)
        const cloud = s.add.image(area.x + Math.random() * area.w, y, 'cloud').setScale((0.6 + Math.random() * 0.5) / RES)
        cloud.setDepth(this.mode === 'outdoor' ? -990 : -935).setAlpha(w === 'rain' ? 0.8 : 0.95)
        if (w === 'rain') cloud.setTint(0xd5dbea)
        add(cloud)
        s.tweens.add({
          targets: cloud,
          x: { from: area.x - 140, to: area.x + area.w + 140 },
          duration: 40_000 + Math.random() * 30_000,
          delay: -Math.random() * 30_000,
          repeat: -1,
        })
      }
    }

    if (w === 'breeze') {
      const petals = s.add.particles(0, 0, 'petal', {
        x: { min: area.x - 60, max: area.x + area.w },
        y: area.y - 20,
        lifespan: this.mode === 'outdoor' ? 9000 : 3500,
        speedY: { min: 30, max: 70 },
        speedX: { min: 20, max: 70 },
        rotate: { start: 0, end: 360 },
        scale: { min: 0.7 / RES, max: 1.1 / RES },
        alpha: { start: 1, end: 0.2 },
        frequency: this.mode === 'outdoor' ? 350 : 700,
      })
      petals.setDepth(this.mode === 'outdoor' ? WEATHER_DEPTH : -930)
      add(petals)
    }
  }

  private clear(): void {
    for (const p of this.parts) p.destroy()
    this.parts = []
  }

  destroy(): void {
    this.timer.remove()
    this.clear()
    this.mask?.destroy()
    this.maskShape?.destroy()
  }
}
