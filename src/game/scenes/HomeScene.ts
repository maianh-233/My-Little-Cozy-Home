import Phaser from 'phaser'
import { Cat } from '../entities/Cat'
import { Yarn } from '../entities/Yarn'
import { SpeechBubble } from '../entities/SpeechBubble'
import { CatBrain, type CatWorld } from '../systems/CatBrain'
import { crumbs, floatHearts, sparkles, sunMotes, windowPetals, zzz } from '../interactions/effects'
import { FLOOR, RES, SPOTS, WORLD_H, WORLD_W } from '../config/constants'
import { useGameStore } from '../../stores/gameStore'
import { gameBus } from '../../utils/eventBus'
import { welcomeLine } from '../../features/cat/catDialogues'

/** Quãng đường rê chuột trên mèo (px) để tính là một lần vuốt ve. */
const RUB_DISTANCE = 240

/** Phòng khách: nơi mèo sống và người chơi tương tác. */
export class HomeScene extends Phaser.Scene {
  private cat!: Cat
  private yarn!: Yarn
  private bowl!: Phaser.GameObjects.Image
  private bubble!: SpeechBubble
  private brain!: CatBrain
  private tickAcc = 0

  constructor() {
    super('Home')
  }

  create(): void {
    this.cameras.main.setZoom(RES).centerOn(WORLD_W / 2, WORLD_H / 2)
    this.cameras.main.fadeIn(500, 251, 228, 234)

    const room = this.add.image(0, 0, 'room').setOrigin(0).setScale(1 / RES).setDepth(-1000)
    sunMotes(this)
    windowPetals(this)

    this.add.image(SPOTS.bed.x, SPOTS.bed.y + 22, 'bed').setOrigin(0.5, 1).setScale(1 / RES).setDepth(SPOTS.bed.y - 40)
    this.bowl = this.add
      .image(SPOTS.bowl.x, SPOTS.bowl.y + 8, 'bowl_empty')
      .setOrigin(0.5, 1)
      .setScale(1 / RES)
      .setDepth(SPOTS.bowl.y + 5)

    this.yarn = new Yarn(this, SPOTS.yarnStart.x, SPOTS.yarnStart.y)
    this.cat = new Cat(this, 640, 570)
    this.bubble = new SpeechBubble(this)

    const world: CatWorld = {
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
      crumbs: () => crumbs(this, SPOTS.bowl.x, SPOTS.bowl.y - 14),
      setBowlFull: (full) => this.bowl.setTexture(full ? 'bowl_full' : 'bowl_empty'),
    }
    this.brain = new CatBrain(world)

    this.setupInput(room)

    const off = gameBus.on('command', (cmd) => this.brain.command(cmd))
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off)
    this.events.once(Phaser.Scenes.Events.DESTROY, off)

    this.greet()
    gameBus.emit('ready', null)
  }

  private setupInput(room: Phaser.GameObjects.Image): void {
    // Bấm vào mèo = vuốt ve. Rê chuột qua lại trên mèo cũng là vuốt ve.
    let rub = 0
    let last: { x: number; y: number } | null = null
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

    // Bấm lên sàn: gọi mèo tới.
    room.setInteractive()
    room.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.worldY < FLOOR.top - 30) return
      sparkles(this, p.worldX, p.worldY, 3)
      this.brain.comeTo(p.worldX, p.worldY)
    })
  }

  private greet(): void {
    const { save, awayMs } = useGameStore.getState()
    if (!save) return
    const isNew = save.stats.pets + save.stats.meals + save.stats.plays + save.stats.talks === 0
    const line = isNew ? `Xin chào! Mình là ${save.cat.name} ♡` : welcomeLine(awayMs)
    if (line) {
      this.time.delayedCall(900, () => {
        this.bubble.show(line, 3200)
        floatHearts(this, this.cat.headPoint().x, this.cat.headPoint().y, 2)
      })
    }
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1)
    this.brain.update(dt)
    this.yarn.update(dt)

    // Vật ở thấp hơn (gần người xem) thì vẽ đè lên vật ở cao hơn.
    this.cat.setDepth(this.cat.y)
    this.yarn.img.setDepth(this.yarn.dragging ? 50_000 : this.yarn.y)

    const head = this.cat.headPoint()
    this.bubble.follow(head.x, head.y - 8, WORLD_W)

    this.tickAcc += dt
    if (this.tickAcc >= 1) {
      useGameStore.getState().tick(this.tickAcc)
      this.tickAcc = 0
    }
  }
}
