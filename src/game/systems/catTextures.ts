import type Phaser from 'phaser'
import { CAT_ANIMS, catFrames, catTextureKey, DEFAULT_COAT, lookSig } from '../art/catArt'
import { loadSvgTextures } from '../art/loadSvgTextures'
import { RES } from '../config/constants'
import type { CoatId, Outfit } from '../../types/game'

/** Màu lông + trang phục đang dùng cho animation (dùng chung cả game). */
interface Look {
  outfit: Outfit
  coat: CoatId
}
let active: Look | null = null
const sigOf = (l: Look) => lookSig(l.outfit, l.coat)
let loading: Promise<void> | null = null

/** Tạo (hoặc tạo lại) animation của mèo theo màu lông và trang phục. */
function registerCatAnims(scene: Phaser.Scene, look: Look): void {
  for (const [key, def] of Object.entries(CAT_ANIMS)) {
    const animKey = `cat-${key}`
    if (scene.anims.exists(animKey)) scene.anims.remove(animKey)
    scene.anims.create({
      key: animKey,
      frames: def.frames.map((f) => ({ key: catTextureKey(f, look.outfit, look.coat) })),
      frameRate: def.frameRate,
      repeat: def.repeat,
    })
  }
}

/**
 * Đảm bảo mèo được vẽ với màu lông và bộ trang phục này.
 * Vẽ texture mới nếu cần, đổi animation, rồi xóa texture của bộ cũ cho nhẹ bộ nhớ.
 * Trả về true nếu animation vừa được đổi (sprite cần phát lại).
 */
export async function ensureCatLook(scene: Phaser.Scene, outfit: Outfit, coat: CoatId): Promise<boolean> {
  const look: Look = { outfit, coat }
  while (loading) await loading
  if (active && sigOf(active) === sigOf(look)) return false
  const previous = active
  loading = (async () => {
    const frames = catFrames(outfit, coat)
    const entries = Object.fromEntries(Object.entries(frames).map(([f, m]) => [catTextureKey(f, outfit, coat), m]))
    await loadSvgTextures(scene, entries, RES)
    registerCatAnims(scene, look)
    active = look
    if (previous) {
      // Xóa trễ một chút để sprite kịp chuyển sang animation mới.
      const textures = scene.textures
      setTimeout(() => {
        if (!active || sigOf(active) === sigOf(previous)) return
        try {
          for (const f of Object.keys(frames)) {
            const key = catTextureKey(f, previous.outfit, previous.coat)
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
export const currentCatTexture = () => catTextureKey('idle_0', active?.outfit, active?.coat ?? DEFAULT_COAT)

/** Gọi khi game bị hủy (về màn hình tiêu đề) để lần sau tải lại từ đầu. */
export function resetCatTextures(): void {
  active = null
  loading = null
}
