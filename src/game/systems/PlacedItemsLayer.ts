import Phaser from 'phaser'
import type { Location, PlacedItem } from '../../types/game'
import { getItem, isPlaceable, type PlaceableItem } from '../../features/catalog/items'
import { clampPlacement } from '../../features/home/placement'
import { useGameStore } from '../../stores/gameStore'
import { RES } from '../config/constants'
import { sparkles } from '../interactions/effects'

const DEPTH = { wall: -900, rug: -800 } as const
const DRAG_DEPTH = 60_000

interface Entry {
  img: Phaser.GameObjects.Image
  item: PlaceableItem
  dragging: boolean
  pulse?: Phaser.Tweens.Tween
}

/**
 * Vẽ đồ đặt trong nhà/vườn theo dữ liệu trong store.
 * Ở chế độ trang trí: bấm để chọn, kéo để di chuyển.
 */
export class PlacedItemsLayer {
  private readonly entries = new Map<string, Entry>()
  private decor = false
  private selected: string | null = null

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly location: Location,
  ) {}

  sync(placed: PlacedItem[], decor: boolean, selected: string | null): void {
    const seen = new Set<string>()
    placed.forEach((p, index) => {
      seen.add(p.uid)
      let entry = this.entries.get(p.uid)
      if (!entry) {
        const item = getItem(p.itemId)
        if (!isPlaceable(item)) return
        entry = this.create(p.uid, item)
        this.entries.set(p.uid, entry)
      }
      if (!entry.dragging) entry.img.setPosition(p.x, p.y)
      entry.img.setFlipX(p.flip)
      this.applyDepth(entry, index)
    })
    for (const [uid, entry] of this.entries) {
      if (!seen.has(uid)) {
        entry.pulse?.remove()
        entry.img.destroy()
        this.entries.delete(uid)
      }
    }
    this.setDecor(decor)
    this.setSelected(selected)
  }

  private create(uid: string, item: PlaceableItem): Entry {
    const img = this.scene.add.image(0, 0, `item_${item.id}`).setScale(1 / RES)
    img.setOrigin(0.5, item.mount === 'floor' ? 1 : 0.5)
    img.setInteractive({ draggable: true, pixelPerfect: true, alphaTolerance: 10, useHandCursor: true })
    img.input!.enabled = false

    const entry: Entry = { img, item, dragging: false }
    img.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      if (!this.decor) return
      e.stopPropagation()
      useGameStore.getState().select(uid)
    })
    img.on('dragstart', () => {
      entry.dragging = true
      img.setDepth(DRAG_DEPTH)
      useGameStore.getState().select(uid)
    })
    img.on('drag', (_p: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      const pos = clampPlacement(this.location, item, dragX, dragY)
      img.setPosition(pos.x, pos.y)
    })
    img.on('dragend', () => {
      entry.dragging = false
      useGameStore.getState().moveItem(uid, img.x, img.y)
      sparkles(this.scene, img.x, item.mount === 'floor' ? img.y - 10 : img.y, 3)
    })
    return entry
  }

  private applyDepth(entry: Entry, index: number): void {
    if (entry.dragging) return
    const m = entry.item.mount
    entry.img.setDepth(m === 'floor' ? entry.img.y : DEPTH[m] + index * 0.01)
  }

  private setDecor(on: boolean): void {
    if (this.decor === on) return
    this.decor = on
    for (const e of this.entries.values()) e.img.input!.enabled = on
  }

  private setSelected(uid: string | null): void {
    if (this.selected === uid && (uid === null || this.entries.get(uid)?.pulse)) return
    const prev = this.selected ? this.entries.get(this.selected) : undefined
    if (prev) {
      prev.pulse?.remove()
      prev.pulse = undefined
      prev.img.setAlpha(1)
    }
    this.selected = uid
    const next = uid ? this.entries.get(uid) : undefined
    if (next) {
      next.pulse = this.scene.tweens.add({
        targets: next.img,
        alpha: { from: 1, to: 0.6 },
        duration: 520,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }
  }

  destroy(): void {
    for (const e of this.entries.values()) {
      e.pulse?.remove()
      e.img.destroy()
    }
    this.entries.clear()
  }
}
