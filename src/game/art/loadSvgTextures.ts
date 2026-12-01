import type Phaser from 'phaser'
import { svgDataUri } from './palette'

function loadImage(markup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Không vẽ được SVG'))
    img.src = svgDataUri(markup)
  })
}

/**
 * Vẽ các chuỗi SVG thành texture của Phaser, ở độ phân giải `scale` lần
 * để hình sắc nét trên màn hình mật độ điểm ảnh cao.
 */
export async function loadSvgTextures(
  scene: Phaser.Scene,
  entries: Record<string, string>,
  scale = 1,
): Promise<void> {
  await Promise.all(
    Object.entries(entries).map(async ([key, markup]) => {
      if (scene.textures.exists(key)) return
      const img = await loadImage(markup)
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(img.width * scale)
      canvas.height = Math.ceil(img.height * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas 2D không khả dụng')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      scene.textures.addCanvas(key, canvas)
    }),
  )
}
