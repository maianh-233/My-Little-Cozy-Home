import Phaser from 'phaser'
import { C } from '../art/palette'
import { FONT, RES } from '../config/constants'

const EFFECT_DEPTH = 90_000

/** Trái tim bay lên khi mèo vui. */
export function floatHearts(scene: Phaser.Scene, x: number, y: number, count = 3, key = 'heart'): void {
  for (let i = 0; i < count; i++) {
    const s = Phaser.Math.FloatBetween(0.6, 1) / RES
    const h = scene.add
      .image(x + Phaser.Math.Between(-30, 30), y + Phaser.Math.Between(-10, 10), key)
      .setScale(0)
      .setDepth(EFFECT_DEPTH)
    scene.tweens.add({ targets: h, scale: s, duration: 200, delay: i * 120, ease: 'Back.easeOut' })
    scene.tweens.add({
      targets: h,
      y: h.y - Phaser.Math.Between(60, 100),
      x: h.x + Phaser.Math.Between(-20, 20),
      alpha: { from: 1, to: 0 },
      duration: 1300,
      delay: i * 120 + 150,
      ease: 'Sine.easeOut',
      onComplete: () => h.destroy(),
    })
  }
}

/** Lấp lánh nhỏ quanh một điểm. */
export function sparkles(scene: Phaser.Scene, x: number, y: number, count = 4): void {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random()
    const sp = scene.add.image(x, y, 'sparkle').setScale(0).setDepth(EFFECT_DEPTH)
    scene.tweens.add({
      targets: sp,
      x: x + Math.cos(a) * 40,
      y: y + Math.sin(a) * 30,
      scale: { from: 0.9 / RES, to: 0 },
      angle: 90,
      duration: 600,
      ease: 'Sine.easeOut',
      onComplete: () => sp.destroy(),
    })
  }
}

/** Vụn hạt văng ra khi mèo ăn. */
export function crumbs(scene: Phaser.Scene, x: number, y: number): void {
  for (let i = 0; i < 2; i++) {
    const c = scene.add.image(x, y, 'crumb').setScale(1 / RES).setDepth(EFFECT_DEPTH)
    scene.tweens.add({
      targets: c,
      x: x + Phaser.Math.Between(-28, 28),
      y: y + Phaser.Math.Between(6, 16),
      alpha: 0,
      duration: 500,
      ease: 'Quad.easeOut',
      onComplete: () => c.destroy(),
    })
  }
}

/** Chữ "z" bay lên khi mèo ngủ. */
export function zzz(scene: Phaser.Scene, x: number, y: number): void {
  const z = scene.add
    .text(x, y, 'z', { fontFamily: FONT, fontSize: '26px', fontStyle: '800', color: C.lavenderDeep })
    .setResolution(RES)
    .setOrigin(0.5)
    .setDepth(EFFECT_DEPTH)
    .setAlpha(0)
  scene.tweens.add({
    targets: z,
    x: x + 30,
    y: y - 60,
    alpha: { from: 1, to: 0 },
    scale: { from: 0.6, to: 1.3 },
    duration: 2000,
    ease: 'Sine.easeOut',
    onComplete: () => z.destroy(),
  })
}

/** Bụi nắng lấp lánh trôi chậm trong vệt nắng từ cửa sổ. */
export function sunMotes(scene: Phaser.Scene): void {
  for (let i = 0; i < 14; i++) {
    const mote = scene.add
      .circle(Phaser.Math.Between(460, 820), Phaser.Math.Between(320, 640), Phaser.Math.FloatBetween(1.5, 3.2), 0xfff7d6, 0.8)
      .setDepth(-500)
    scene.tweens.add({
      targets: mote,
      y: mote.y - Phaser.Math.Between(30, 70),
      x: mote.x + Phaser.Math.Between(-30, 30),
      alpha: { from: 0.15, to: 0.85 },
      duration: Phaser.Math.Between(3500, 6500),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: Phaser.Math.Between(0, 3000),
    })
  }
}

/** Cánh hoa thỉnh thoảng bay qua cửa sổ. */
export function windowPetals(scene: Phaser.Scene): void {
  scene.time.addEvent({
    delay: 3200,
    loop: true,
    callback: () => {
      const p = scene.add.image(Phaser.Math.Between(500, 620), 90, 'petal').setScale(1 / RES).setDepth(-900)
      scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(120, 160),
        y: p.y + Phaser.Math.Between(150, 200),
        angle: Phaser.Math.Between(180, 360),
        alpha: { from: 1, to: 0 },
        duration: 4200,
        ease: 'Sine.easeInOut',
        onComplete: () => p.destroy(),
      })
    },
  })
}

/** Dòng chữ nhỏ nổi lên rồi mờ dần. */
export function floatText(scene: Phaser.Scene, x: number, y: number, text: string): void {
  const label = scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontSize: '18px',
      fontStyle: '800',
      color: C.outline,
      backgroundColor: '#ffffffdd',
      padding: { x: 10, y: 4 },
    })
    .setResolution(RES)
    .setOrigin(0.5)
    .setDepth(EFFECT_DEPTH)
  scene.tweens.add({
    targets: label,
    y: y - 40,
    alpha: { from: 1, to: 0 },
    duration: 1600,
    delay: 400,
    ease: 'Sine.easeIn',
    onComplete: () => label.destroy(),
  })
}

/** Giọt nước rơi xuống khi tưới cây. */
export function waterDrops(scene: Phaser.Scene, x: number, y: number): void {
  for (let i = 0; i < 7; i++) {
    const d = scene.add
      .image(x + Phaser.Math.Between(-50, 50), y - Phaser.Math.Between(90, 130), 'droplet')
      .setScale(0.8 / RES)
      .setDepth(EFFECT_DEPTH)
      .setAlpha(0)
    scene.tweens.add({
      targets: d,
      y: y - Phaser.Math.Between(0, 16),
      alpha: { from: 1, to: 0.2 },
      duration: 520,
      delay: i * 70,
      ease: 'Quad.easeIn',
      onComplete: () => d.destroy(),
    })
  }
}

/** Nông sản bật lên khỏi ô đất khi thu hoạch. */
export function harvestPop(scene: Phaser.Scene, x: number, y: number, textureKey: string, count: number): void {
  for (let i = 0; i < count; i++) {
    const img = scene.add.image(x, y, textureKey).setScale(0).setDepth(EFFECT_DEPTH)
    const tx = x + (i - (count - 1) / 2) * 46
    scene.tweens.add({ targets: img, scale: 0.9 / RES, duration: 220, delay: i * 90, ease: 'Back.easeOut' })
    scene.tweens.add({
      targets: img,
      x: tx,
      y: y - 90,
      duration: 520,
      delay: i * 90,
      ease: 'Quad.easeOut',
      onComplete: () =>
        scene.tweens.add({
          targets: img,
          y: y - 140,
          alpha: 0,
          duration: 600,
          delay: 300,
          onComplete: () => img.destroy(),
        }),
    })
  }
  sparkles(scene, x, y - 40, 6)
}
