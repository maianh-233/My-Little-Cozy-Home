import Phaser from 'phaser'
import { RES, type SceneLayout } from '../config/constants'

const RADIUS = 26
/** Hệ số ma sát: vận tốc còn lại sau 1 giây. */
const FRICTION_PER_SECOND = 0.18
const MAX_SPEED = 950

/** Cuộn len: kéo thả để ném, tự lăn và nảy khi chạm mép sàn. */
export class Yarn {
  readonly img: Phaser.GameObjects.Image
  vx = 0
  vy = 0
  dragging = false
  private samples: { x: number; y: number; t: number }[] = []
  /** Gọi khi người chơi vừa ném cuộn len. */
  onThrown: (() => void) | null = null

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly bounds: SceneLayout['floor'],
  ) {
    const FLOOR = bounds
    this.img = scene.add.image(x, y, 'yarn').setOrigin(0.5, 0.88).setScale(1 / RES)
    this.img.setInteractive({ draggable: true, useHandCursor: true })

    this.img.on('dragstart', () => {
      this.dragging = true
      this.vx = this.vy = 0
      this.samples = []
      scene.tweens.add({ targets: this.img, scale: 1.15 / RES, duration: 120 })
    })
    this.img.on('drag', (_p: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      const x = Phaser.Math.Clamp(dragX, FLOOR.left, FLOOR.right)
      const y = Phaser.Math.Clamp(dragY, FLOOR.top - 60, FLOOR.bottom)
      this.img.setPosition(x, y)
      this.samples.push({ x, y, t: scene.time.now })
      if (this.samples.length > 8) this.samples.shift()
    })
    this.img.on('dragend', () => {
      this.dragging = false
      scene.tweens.add({ targets: this.img, scale: 1 / RES, duration: 120 })
      const now = scene.time.now
      const recent = this.samples.filter((s) => now - s.t < 120)
      if (recent.length >= 2) {
        const a = recent[0]
        const b = recent[recent.length - 1]
        const dt = Math.max(16, b.t - a.t) / 1000
        this.kick((b.x - a.x) / dt, (b.y - a.y) / dt)
      }
      this.onThrown?.()
    })
  }

  get x() {
    return this.img.x
  }
  get y() {
    return this.img.y
  }
  get speed() {
    return Math.hypot(this.vx, this.vy)
  }

  kick(vx: number, vy: number): void {
    const s = Math.hypot(vx, vy)
    const k = s > MAX_SPEED ? MAX_SPEED / s : 1
    this.vx = vx * k
    this.vy = vy * k
  }

  /** Ném cuộn len tới một điểm ngẫu nhiên trên sàn. */
  throwRandom(): void {
    const FLOOR = this.bounds
    const tx = Phaser.Math.Between(FLOOR.left + 80, FLOOR.right - 80)
    const ty = Phaser.Math.Between(FLOOR.top + 10, FLOOR.bottom - 10)
    // Quãng đường lăn ≈ v / ln(1/friction), suy ra vận tốc cần thiết.
    const k = -Math.log(FRICTION_PER_SECOND)
    this.kick((tx - this.x) * k, (ty - this.y) * k)
  }

  update(dt: number): void {
    if (this.dragging) return
    const FLOOR = this.bounds
    // Nếu được thả lơ lửng trên tường, rơi nhẹ xuống sàn.
    if (this.img.y < FLOOR.top) this.vy = Math.max(this.vy, 260)
    if (this.speed < 4) {
      this.vx = this.vy = 0
      return
    }
    let x = this.img.x + this.vx * dt
    let y = this.img.y + this.vy * dt
    if (x < FLOOR.left || x > FLOOR.right) {
      this.vx *= -0.6
      x = Phaser.Math.Clamp(x, FLOOR.left, FLOOR.right)
    }
    if (y > FLOOR.bottom || (y < FLOOR.top && this.vy < 0)) {
      this.vy *= -0.6
      y = Phaser.Math.Clamp(y, FLOOR.top, FLOOR.bottom)
    }
    this.img.setPosition(x, y)
    this.img.rotation += (this.vx / RADIUS) * dt
    const f = Math.pow(FRICTION_PER_SECOND, dt)
    this.vx *= f
    this.vy *= f
  }
}
