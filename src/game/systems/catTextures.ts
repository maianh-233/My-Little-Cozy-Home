import type Phaser from 'phaser'
import { CAT_ANIMS, catFrames, catTextureKey, outfitSig } from '../art/catArt'
import { loadSvgTextures } from '../art/loadSvgTextures'
import { RES } from '../config/constants'
import type { Outfit } from '../../types/game'

/** Bộ trang phục đang dùng cho animation (dùng chung cả game). */
let activeOutfit: Outfit | null = null
let loading: Promise<void> | null = null

/** Tạo (hoặc tạo lại) animation của mèo theo bộ trang phục. */
function registerCatAnims(scene: Phaser.Scene, outfit: Outfit): void {
  for (const [key, def] of Object.entries(CAT_ANIMS)) {
    const animKey = `cat-${key}`
    if (scene.anims.exists(animKey)) scene.anims.remove(animKey)
    scene.anims.create({
      key: animKey,
      frames: def.frames.map((f) => ({ key: catTextureKey(f, outfit) })),
      frameRate: def.frameRate,
      repeat: def.repeat,
    })
  }
}

/**
 * Đảm bảo mèo được vẽ với bộ trang phục này.
 * Vẽ texture mới nếu cần, đổi animation, rồi xóa texture của bộ cũ cho nhẹ bộ nhớ.
 * Trả về true nếu animation vừa được đổi (sprite cần phát lại).
 */
export async function ensureCatOutfit(scene: Phaser.Scene, outfit: Outfit): Promise<boolean> {
  while (loading) await loading
  if (activeOutfit && outfitSig(activeOutfit) === outfitSig(outfit)) return false
  const previous = activeOutfit
  loading = (async () => {
    const frames = catFrames(outfit)
    const entries = Object.fromEntries(Object.entries(frames).map(([f, m]) => [catTextureKey(f, outfit), m]))
    await loadSvgTextures(scene, entries, RES)
    registerCatAnims(scene, outfit)
    activeOutfit = outfit
    if (previous) {
      // Xóa trễ một chút để sprite kịp chuyển sang animation mới.
      const textures = scene.textures
      setTimeout(() => {
        if (!activeOutfit || outfitSig(activeOutfit) === outfitSig(previous)) return
        try {
          for (const f of Object.keys(frames)) {
            const key = catTextureKey(f, previous)
            if (textures.exists(key)) textures.remove(key)
          }
        } catch {
          // Game đã bị hủy trong lúc chờ: không cần dọn nữa.
        }
      }, 1000)
    }
  })()
  try {
    await loading
  } finally {
    loading = null
  }
  return true
}

/** Key texture của khung đầu tiên, dùng khi tạo sprite. */
export const currentCatTexture = () => catTextureKey('idle_0', activeOutfit ?? { hat: null, neck: null })

/** Gọi khi game bị hủy (về màn hình tiêu đề) để lần sau tải lại từ đầu. */
export function resetCatTextures(): void {
  activeOutfit = null
  loading = null
}
