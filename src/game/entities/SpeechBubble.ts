import Phaser from 'phaser'
import { C, hex } from '../art/palette'
import { FONT, RES } from '../config/constants'

const PAD_X = 16
const PAD_Y = 10

/** Bong bóng thoại nổi trên đầu mèo. */
export class SpeechBubble extends Phaser.GameObjects.Container {
  private readonly bg: Phaser.GameObjects.Graphics
  private readonly label: Phaser.GameObjects.Text
  private hideTimer?: Phaser.Time.TimerEvent

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0)
    this.bg = scene.add.graphics()
    this.label = scene.add
      .text(0, 0, '', {
        fontFamily: FONT,
        fontSize: '20px',
        fontStyle: '700',
        color: C.outline,
        align: 'center',
        wordWrap: { width: 260, useAdvancedWrap: true },
      })
      .setOrigin(0.5, 1)
      .setResolution(RES)
    this.add([this.bg, this.label])
    this.setDepth(100_000).setVisible(false)
    scene.add.existing(this)
  }

  show(text: string, ms = 2800): void {
    this.label.setText(text)
    const w = this.label.width + PAD_X * 2
    const h = this.label.height + PAD_Y * 2
    // Đáy bong bóng (đầu nhọn) nằm ở (0, 0) của container.
    const top = -h - 12
    this.label.setPosition(0, -12 - PAD_Y)
    this.bg.clear()
    this.bg.fillStyle(hex(C.white), 1)
    this.bg.lineStyle(3, hex(C.outline), 1)
    this.bg.fillRoundedRect(-w / 2, top, w, h, 18)
    this.bg.strokeRoundedRect(-w / 2, top, w, h, 18)
    this.bg.fillTriangle(-9, -13.5, 9, -13.5, 0, 0)
    this.bg.lineBetween(-9, -12, 0, 0)
    this.bg.lineBetween(9, -12, 0, 0)

    this.hideTimer?.remove()
    this.scene.tweens.killTweensOf(this)
    this.setVisible(true).setAlpha(0).setScale(0.6)
    this.scene.tweens.add({ targets: this, alpha: 1, scale: 1, duration: 220, ease: 'Back.easeOut' })
    this.hideTimer = this.scene.time.delayedCall(ms, () => this.hide())
  }

  hide(): void {
    if (!this.visible) return
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 0.8,
      duration: 180,
      onComplete: () => this.setVisible(false),
    })
  }

  /** Đặt bong bóng tại điểm, giữ không tràn ra ngoài màn hình. */
  follow(x: number, y: number, worldW: number): void {
    const half = 150
    this.setPosition(Phaser.Math.Clamp(x, half, worldW - half), Math.max(y, 90))
  }
}
