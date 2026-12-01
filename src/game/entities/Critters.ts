import Phaser from 'phaser'
import { RES, type Point } from '../config/constants'

const BUTTERFLY_KEYS = ['butterfly_pink', 'butterfly_lav', 'butterfly_yellow']
const SKY = { left: 160, right: 1200, top: 200, bottom: 560 }

/** Bướm bay lượn quanh vườn, đập cánh nhẹ nhàng. */
export class Butterflies {
  private readonly list: Phaser.GameObjects.Image[] = []

  constructor(private readonly scene: Phaser.Scene, count = 3) {
    for (let i = 0; i < count; i++) {
      const b = scene.add
        .image(Phaser.Math.Between(SKY.left, SKY.right), Phaser.Math.Between(SKY.top, SKY.bottom), BUTTERFLY_KEYS[i % 3])
        .setScale(1 / RES)
        .setDepth(70_000)
      scene.tweens.add({ targets: b, scaleX: 0.3 / RES, duration: 140, yoyo: true, repeat: -1, delay: i * 60 })
      this.list.push(b)
      this.fly(b)
    }
  }

  private fly(b: Phaser.GameObjects.Image): void {
    const tx = Phaser.Math.Between(SKY.left, SKY.right)
    const ty = Phaser.Math.Between(SKY.top, SKY.bottom)
    const dist = Phaser.Math.Distance.Between(b.x, b.y, tx, ty)
    b.setFlipX(tx < b.x)
    this.scene.tweens.add({
      targets: b,
      x: tx,
      y: { value: ty, ease: 'Sine.easeInOut' },
      duration: Math.max(1800, dist * 14),
      delay: Phaser.Math.Between(0, 1500),
      onComplete: () => this.fly(b),
    })
  }

  /** Con bướm gần điểm (x, y) nhất. */
  nearest(x: number, y: number): Point | null {
    let best: Point | null = null
    let bestD = Infinity
    for (const b of this.list) {
      const d = Phaser.Math.Distance.Between(x, y, b.x, b.y)
      if (d < bestD) {
        bestD = d
        best = { x: b.x, y: b.y }
      }
    }
    return bestD < 420 ? best : null
  }
}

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
