import Phaser from 'phaser'
import { RES, type Point } from '../config/constants'
import { pickButterfly, type ButterflySpecies } from '../../features/garden/butterflies'

const SKY = { left: 160, right: 1200, top: 200, bottom: 560 }

interface Fly {
  img: Phaser.GameObjects.Image
  species: ButterflySpecies
  tween?: Phaser.Tweens.Tween
  fade?: Phaser.Tweens.Tween
}

/**
 * Bướm bay lượn quanh vườn, đập cánh nhẹ nhàng.
 * Bấm vào bướm để "ngắm" và ghi vào bộ sưu tập; bướm bay đi rồi loài khác tới.
 */
export class Butterflies {
  private readonly list: Fly[] = []
  private hidden = false

  constructor(
    private readonly scene: Phaser.Scene,
    count: number,
    private readonly onObserve: (species: ButterflySpecies, x: number, y: number) => void,
  ) {
    for (let i = 0; i < count; i++) {
      const species = pickButterfly()
      const img = scene.add
        .image(Phaser.Math.Between(SKY.left, SKY.right), Phaser.Math.Between(SKY.top, SKY.bottom), species.texture)
        .setScale(1 / RES)
        .setDepth(70_000)
      // Vùng bấm rộng hơn hình để dễ bấm trúng bướm đang bay.
      img.setInteractive({ hitArea: new Phaser.Geom.Circle(44, 36, 56), hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true })
      scene.tweens.add({ targets: img, scaleX: 0.3 / RES, duration: 140, yoyo: true, repeat: -1, delay: i * 60 })
      const fly: Fly = { img, species }
      img.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
        e.stopPropagation()
        this.observe(fly)
      })
      this.list.push(fly)
      this.fly(fly)
    }
  }

  private fly(f: Fly, fast = false): void {
    const tx = Phaser.Math.Between(SKY.left, SKY.right)
    const ty = Phaser.Math.Between(SKY.top, SKY.bottom)
    const dist = Phaser.Math.Distance.Between(f.img.x, f.img.y, tx, ty)
    f.img.setFlipX(tx < f.img.x)
    f.tween = this.scene.tweens.add({
      targets: f.img,
      x: tx,
      y: { value: ty, ease: 'Sine.easeInOut' },
      duration: fast ? 900 : Math.max(1800, dist * 14),
      delay: fast ? 0 : Phaser.Math.Between(0, 1500),
      onComplete: () => this.fly(f),
    })
  }

  private observe(f: Fly): void {
    if (this.hidden) return
    this.onObserve(f.species, f.img.x, f.img.y)
    // Bay vụt ra khỏi màn hình rồi một con bướm khác bay tới.
    f.tween?.remove()
    f.img.disableInteractive()
    const out = f.img.x < WORLD_CENTER ? -80 : 1360
    f.img.setFlipX(out < f.img.x)
    this.scene.tweens.add({
      targets: f.img,
      x: out,
      y: f.img.y - 120,
      duration: 900,
      ease: 'Sine.easeIn',
      onComplete: () => {
        f.species = pickButterfly()
        f.img.setTexture(f.species.texture)
        f.img.setPosition(out, Phaser.Math.Between(SKY.top, SKY.bottom))
        if (!this.hidden) f.img.setInteractive()
        this.scene.time.delayedCall(Phaser.Math.Between(2000, 5000), () => this.fly(f))
      },
    })
  }

  /** Bướm trốn mưa và đi ngủ ban đêm. */
  setHidden(hidden: boolean): void {
    if (hidden === this.hidden) return
    this.hidden = hidden
    for (const f of this.list) {
      // Dừng lần ẩn/hiện trước, nếu không hai tween độ mờ sẽ giành nhau.
      f.fade?.stop()
      f.fade = this.scene.tweens.add({ targets: f.img, alpha: hidden ? 0 : 1, duration: 800 })
      if (hidden) f.img.disableInteractive()
      else f.img.setInteractive()
    }
  }

  /** Con bướm gần điểm (x, y) nhất. */
  nearest(x: number, y: number): Point | null {
    if (this.hidden) return null
    let best: Point | null = null
    let bestD = Infinity
    for (const f of this.list) {
      const d = Phaser.Math.Distance.Between(x, y, f.img.x, f.img.y)
      if (d < bestD) {
        bestD = d
        best = { x: f.img.x, y: f.img.y }
      }
    }
    return bestD < 420 ? best : null
  }
}

const WORLD_CENTER = 640

/** Chú chim nhỏ đậu trên hàng rào, thỉnh thoảng nhảy lò cò. */
export function fenceBird(scene: Phaser.Scene, fenceY: number): void {
  const bird = scene.add.image(700, fenceY, 'bird').setOrigin(0.5, 1).setScale(1 / RES).setDepth(-600)
  const hop = () => {
    const dir = Phaser.Math.RND.pick([-1, 1])
    const nx = Phaser.Math.Clamp(bird.x + dir * Phaser.Math.Between(30, 80), 200, 1200)
    bird.setFlipX(nx < bird.x)
    scene.tweens.add({ targets: bird, x: nx, duration: 420, ease: 'Sine.easeInOut' })
    scene.tweens.add({ targets: bird, y: fenceY - 16, duration: 210, yoyo: true, ease: 'Sine.easeOut' })
    scene.time.delayedCall(Phaser.Math.Between(2500, 6000), hop)
  }
  scene.time.delayedCall(2000, hop)
}
