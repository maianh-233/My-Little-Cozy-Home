import Phaser from 'phaser'
import { Cat } from '../entities/Cat'
import { Yarn } from '../entities/Yarn'
import { SpeechBubble } from '../entities/SpeechBubble'
import { CatBrain, type CatWorld } from '../systems/CatBrain'
import { PlacedItemsLayer } from '../systems/PlacedItemsLayer'
import { ensureCatLook } from '../systems/catTextures'
import { crumbs, floatHearts, sparkles, zzz } from '../interactions/effects'
import { LAYOUTS, RES, SCENE_KEY, WORLD_H, WORLD_W, type Point, type SceneLayout } from '../config/constants'
import { useGameStore } from '../../stores/gameStore'
import { gameBus } from '../../utils/eventBus'
import { welcomeLine } from '../../features/cat/catDialogues'
import type { Location, SaveData } from '../../types/game'
import { placedOf } from '../../features/home/decorLogic'

/** Quãng đường rê chuột trên mèo (px) để tính là một lần vuốt ve. */
const RUB_DISTANCE = 240
const GREETED_KEY = 'greeted'

const store = () => useGameStore.getState()

/**
 * Cảnh có mèo sinh sống (phòng khách, khu vườn).
 * Lớp con vẽ nền và thêm những thứ riêng của từng nơi.
 */
export abstract class LivingScene extends Phaser.Scene {
  protected abstract readonly location: Location
  protected layout!: SceneLayout
  protected cat!: Cat
  protected yarn!: Yarn
  protected bubble!: SpeechBubble
  protected brain!: CatBrain
  private bowl!: Phaser.GameObjects.Image
  private placed!: PlacedItemsLayer
  private tickAcc = 0
  private leaving = false
  private readonly cleanups: (() => void)[] = []

  /** Vẽ nền, trả về vật thể "mặt đất" để bấm gọi mèo. */
  protected abstract buildBackground(): Phaser.GameObjects.Image
  /** Mặt đất bắt đầu từ y này trở xuống (bấm cao hơn thì bỏ qua). */
  protected abstract groundTop(): number
  protected setupExtras(): void {}
  protected updateExtras(_dt: number): void {}
  protected watchTarget(): Point | null {
    return null
  }

  create(): void {
    this.leaving = false
    this.tickAcc = 0
    this.layout = LAYOUTS[this.location]
    const { spots } = this.layout
    this.cameras.main.setZoom(RES).centerOn(WORLD_W / 2, WORLD_H / 2)
    this.cameras.main.fadeIn(350, 251, 228, 234)

    const ground = this.buildBackground()

    this.add.image(spots.bed.x, spots.bed.y + 22, 'bed').setOrigin(0.5, 1).setScale(1 / RES).setDepth(spots.bed.y - 40)
    this.bowl = this.add.image(spots.bowl.x, spots.bowl.y + 8, 'bowl_empty').setOrigin(0.5, 1).setScale(1 / RES).setDepth(spots.bowl.y + 5)

    this.yarn = new Yarn(this, spots.yarnStart.x, spots.yarnStart.y, this.layout.floor)
    this.cat = new Cat(this, spots.spawn.x, spots.spawn.y)
    this.bubble = new SpeechBubble(this)
    this.placed = new PlacedItemsLayer(this, this.location)

    const world: CatWorld = {
      layout: this.layout,
      cat: this.cat,
      yarn: this.yarn,
      say: (text, ms) => this.bubble.show(text, ms),
      hearts: (count, key) => {
        const p = this.cat.headPoint()
        floatHearts(this, p.x, p.y, count, key)
      },
      sparkles: (x, y) => sparkles(this, x, y),
      zzz: () => {
        const p = this.cat.headPoint()
        zzz(this, p.x, p.y)
      },
      crumbs: () => crumbs(this, spots.bowl.x, spots.bowl.y - 14),
      setBowlFull: (full) => this.bowl.setTexture(full ? 'bowl_full' : 'bowl_empty'),
      watchTarget: () => this.watchTarget(),
    }
    this.brain = new CatBrain(world)

    this.setupInput(ground)
    this.setupExtras()
    this.subscribeStore()

    this.cleanups.push(gameBus.on('command', (cmd) => this.brain.command(cmd)))
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup())
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.cleanup())

    this.greetOnce()
    gameBus.emit('ready', null)
  }

  private cleanup(): void {
    while (this.cleanups.length) this.cleanups.pop()!()
    this.placed?.destroy()
  }

  private subscribeStore(): void {
    const s = store()
    const placed = (save: SaveData | null) => (save ? placedOf(save, this.location) : [])
    this.placed.sync(placed(s.save), s.decorMode, s.selectedUid)
    void this.applyOutfit()

    this.cleanups.push(
      useGameStore.subscribe((now, prev) => {
        if (placed(now.save) !== placed(prev.save) || now.decorMode !== prev.decorMode || now.selectedUid !== prev.selectedUid) {
          this.placed.sync(placed(now.save), now.decorMode, now.selectedUid)
        }
        if (now.save?.outfit !== prev.save?.outfit || now.save?.cat.coat !== prev.save?.cat.coat) void this.applyOutfit()
        if (now.location !== prev.location && now.location !== this.location) this.leaveTo(now.location)
        this.onStoreChange(now.save, prev.save)
      }),
    )
  }

  /** Lớp con ghi đè để phản ứng khi dữ liệu thay đổi. */
  protected onStoreChange(_now: SaveData | null, _prev: SaveData | null): void {}

  private async applyOutfit(): Promise<void> {
    const save = store().save
    if (!save) return
    const changed = await ensureCatLook(this, save.outfit, save.cat.coat)
    if (changed && this.sys.isActive()) {
      this.cat.refreshAnim()
      sparkles(this, this.cat.x, this.cat.y - 70, 6)
    }
  }

  private leaveTo(location: Location): void {
    if (this.leaving) return
    this.leaving = true
    this.cameras.main.fadeOut(260, 251, 228, 234)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start(SCENE_KEY[location]))
  }

  private setupInput(ground: Phaser.GameObjects.Image): void {
    // Bấm vào mèo = vuốt ve. Rê chuột qua lại trên mèo cũng là vuốt ve.
    let rub = 0
    let last: Point | null = null
    this.cat.sprite.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation()
      this.brain.pet()
    })
    this.cat.sprite.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (last) rub += Math.hypot(p.worldX - last.x, p.worldY - last.y)
      last = { x: p.worldX, y: p.worldY }
      if (rub > RUB_DISTANCE) {
        rub = 0
        this.brain.pet()
      }
    })
    this.cat.sprite.on('pointerout', () => {
      last = null
      rub = 0
    })

    // Ném cuộn len bằng tay thì mèo đuổi theo.
    this.yarn.onThrown = () => this.brain.play(true)

    // Bấm lên mặt đất: gọi mèo tới (hoặc bỏ chọn đồ khi đang trang trí).
    ground.setInteractive()
    ground.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (store().decorMode) {
        store().select(null)
        return
      }
      if (p.worldY < this.groundTop()) return
      sparkles(this, p.worldX, p.worldY, 3)
      this.brain.comeTo(p.worldX, p.worldY)
    })
  }

  private greetOnce(): void {
    if (this.registry.get(GREETED_KEY)) return
    this.registry.set(GREETED_KEY, true)
    const { save, awayMs } = store()
    if (!save) return
    const isNew = save.stats.pets + save.stats.meals + save.stats.plays + save.stats.talks === 0
    const line = isNew ? `Xin chào! Mình là ${save.cat.name} ♡` : welcomeLine(awayMs)
    if (line) {
      this.time.delayedCall(900, () => {
        this.bubble.show(line, 3200)
        const p = this.cat.headPoint()
        floatHearts(this, p.x, p.y, 2)
      })
    }
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1)
    this.brain.update(dt)
    this.yarn.update(dt)
    this.updateExtras(dt)

    // Vật ở thấp hơn (gần người xem) thì vẽ đè lên vật ở cao hơn.
    this.cat.setDepth(this.cat.y)
    this.yarn.img.setDepth(this.yarn.dragging ? 50_000 : this.yarn.y)

    const head = this.cat.headPoint()
    this.bubble.follow(head.x, head.y - 8, WORLD_W)

    this.tickAcc += dt
    if (this.tickAcc >= 1) {
      store().tick(this.tickAcc)
      this.tickAcc = 0
    }
  }
}
