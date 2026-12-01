import Phaser from 'phaser'
import { CAT_ANIMS, CAT_FEET_Y, CAT_H, CAT_W, catTextureKey, type CatAnim } from '../art/catArt'
import { RES } from '../config/constants'

/** Tạo animation của mèo một lần cho cả game. */
export function registerCatAnims(scene: Phaser.Scene): void {
  for (const [key, def] of Object.entries(CAT_ANIMS)) {
    if (scene.anims.exists(`cat-${key}`)) continue
    scene.anims.create({
      key: `cat-${key}`,
      frames: def.frames.map((f) => ({ key: catTextureKey(f) })),
      frameRate: def.frameRate,
      repeat: def.repeat,
    })
  }
}

/**
 * Chú mèo: một Container gồm bóng đổ và sprite.
 * Tọa độ (x, y) của container là vị trí chân mèo trên sàn.
 */
export class Cat extends Phaser.GameObjects.Container {
  readonly sprite: Phaser.GameObjects.Sprite
  private readonly shadow: Phaser.GameObjects.Ellipse
  private currentAnim: CatAnim | null = null
  facing: 1 | -1 = 1

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y)
    this.shadow = scene.add.ellipse(0, 0, 120, 22, 0x7a5240, 0.14)
    this.sprite = scene.add.sprite(0, 0, catTextureKey('idle_0'))
    this.sprite.setOrigin(0.5, CAT_FEET_Y / CAT_H).setScale(1 / RES)
    this.add([this.shadow, this.sprite])

    // Vùng bấm hình elip ôm lấy thân mèo (tọa độ theo texture gốc ×RES).
    const hit = new Phaser.Geom.Ellipse((CAT_W * RES) / 2, (CAT_H * RES) / 2 + 10 * RES, CAT_W * RES * 0.85, CAT_H * RES * 0.85)
    this.sprite.setInteractive({ hitArea: hit, hitAreaCallback: Phaser.Geom.Ellipse.Contains, useHandCursor: true })

    scene.add.existing(this)
    this.play('idle')
  }

  play(anim: CatAnim): void {
    if (this.currentAnim === anim) return
    this.currentAnim = anim
    this.sprite.play(`cat-${anim}`)
    // Khi ngủ, bóng đổ rộng và dẹt hơn.
    this.shadow.setScale(anim === 'sleep' ? 1.25 : 1, anim === 'sleep' ? 0.9 : 1)
  }

  get anim(): CatAnim | null {
    return this.currentAnim
  }

  face(dir: 1 | -1): void {
    this.facing = dir
    this.sprite.setFlipX(dir === -1)
  }

  /** Đi về phía (tx, ty). Trả về true khi đã tới nơi. */
  moveToward(tx: number, ty: number, speed: number, dt: number): boolean {
    const dx = tx - this.x
    const dy = ty - this.y
    const dist = Math.hypot(dx, dy)
    const step = speed * dt
    if (dist <= step || dist < 2) {
      this.setPosition(tx, ty)
      return true
    }
    if (Math.abs(dx) > 4) this.face(dx > 0 ? 1 : -1)
    this.setPosition(this.x + (dx / dist) * step, this.y + (dy / dist) * step)
    return false
  }

  /** Vị trí trên đầu mèo để đặt bong bóng thoại và hiệu ứng. */
  headPoint(): { x: number; y: number } {
    const sleeping = this.currentAnim === 'sleep'
    return { x: this.x + this.facing * (sleeping ? 40 : 30), y: this.y - (sleeping ? 70 : 118) }
  }

  /** Nhảy nhẹ một cái (khi vui). */
  hop(): void {
    this.scene.tweens.add({
      targets: this.sprite,
      y: -18,
      duration: 160,
      yoyo: true,
      ease: 'Sine.easeOut',
    })
  }
}
