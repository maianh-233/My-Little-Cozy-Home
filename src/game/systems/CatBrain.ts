import Phaser from 'phaser'
import type { CatAnim } from '../art/catArt'
import { TRICK_SECONDS, type Cat } from '../entities/Cat'
import type { Yarn } from '../entities/Yarn'
import type { Point, SceneLayout } from '../config/constants'
import type { CatActivity, CatCommand } from '../../types/game'
import { useGameStore } from '../../stores/gameStore'
import { bondLevel, dominantNeed } from '../../features/cat/catLogic'
import { FEED_LINES, PET_LINES, PLAY_LINES, SLEEP_PET_LINES, TREAT_LINES, WATCH_LINES, pick, talkLine } from '../../features/cat/catDialogues'
import { saveSoon } from '../../services/autosave'
import { sfx } from '../../services/audio'
import { dayPhaseAt, seasonalLines } from '../../features/seasons/seasons'
import { unlockedTricks, type TrickId } from '../../features/cat/bondRewards'
import { t } from '../../i18n'

/** Những gì bộ não cần từ cảnh game. */
export interface CatWorld {
  layout: SceneLayout
  cat: Cat
  yarn: Yarn
  say(text: string, ms?: number): void
  hearts(count?: number, key?: string): void
  sparkles(x: number, y: number): void
  zzz(): void
  crumbs(): void
  setBowlFull(full: boolean): void
  /** Thứ gì đó đáng ngắm (ví dụ bướm), nếu có. */
  watchTarget?(): Point | null
}

type Step =
  | { kind: 'walk'; x: number; y: number; run?: boolean; activity?: CatActivity }
  | { kind: 'chase' }
  | { kind: 'pose'; anim: CatAnim; seconds: number; activity: CatActivity }
  | { kind: 'sleep' }
  | { kind: 'call'; fn: () => void }

const WALK_SPEED = 85
const RUN_SPEED = 230
const MAX_SLEEP_SECONDS = 70
const CHASE_TIMEOUT = 6

const store = () => useGameStore.getState()

/**
 * Bộ não của mèo: một hàng đợi các bước (đi, tạo dáng, ngủ…).
 * Khi hàng đợi trống, mèo tự chọn việc tiếp theo theo nhu cầu của mình.
 * Lệnh của người chơi xóa hàng đợi và chen vào ngay.
 */
export class CatBrain {
  private steps: Step[] = []
  private current: Step | null = null
  private elapsed = 0
  private busy = false
  private clock = 0
  private lastHungryHint = -999
  private effectTimer = 0

  constructor(private readonly w: CatWorld) {}

  get sleeping(): boolean {
    return this.current?.kind === 'sleep'
  }

  update(dt: number): void {
    this.clock += dt
    if (!this.current) this.next()
    const step = this.current
    if (!step) return
    this.elapsed += dt
    if (this.run(step, dt)) this.current = null
  }

  // ---------- Lệnh từ người chơi ----------

  command(cmd: CatCommand): void {
    switch (cmd) {
      case 'pet':
        return this.pet()
      case 'talk':
        return this.talk()
      case 'feed':
        return this.feed()
      case 'play':
        return this.play(false)
      case 'treat':
        return this.treat()
      case 'trick':
        return this.trick()
    }
  }

  /** Người chơi bấm "Làm trò": mèo làm một trò đã học (theo cấp thân thiết). */
  trick(): void {
    if (this.busy || this.sleeping) return
    const tricks = this.knownTricks()
    if (!tricks.length) return this.w.say(t.bond.noTrick, 2200)
    this.interrupt(this.trickSteps(pick(tricks), true))
  }

  private knownTricks(): TrickId[] {
    return unlockedTricks(bondLevel(store().save?.cat.bondPoints ?? 0).level)
  }

  private trickSteps(id: TrickId, withSound: boolean): Step[] {
    const { cat } = this.w
    return [
      {
        kind: 'call',
        fn: () => {
          if (withSound) sfx('meow')
          if (Math.random() < 0.7) this.w.say(pick(t.bond.trickLines[id]), 2000)
          cat.trick(id)
        },
      },
      { kind: 'pose', anim: id === 'spin' ? 'walk' : id === 'bow' ? 'sit' : 'happy', seconds: TRICK_SECONDS[id], activity: 'trick' },
      { kind: 'call', fn: () => this.w.hearts(id === 'bow' ? 4 : 2) },
      { kind: 'pose', anim: 'happy', seconds: 0.8, activity: 'idle' },
    ]
  }

  pet(): void {
    const rewarded = store().reward('pet') === 'ok'
    sfx(this.sleeping || Math.random() < 0.25 ? 'purr' : 'heart')
    if (this.sleeping) {
      // Mèo ngủ được vuốt ve thì rừ rừ, không bị đánh thức.
      this.w.hearts(1, 'heart_lav')
      if (rewarded && Math.random() < 0.3) this.w.say(pick(SLEEP_PET_LINES), 1800)
      return
    }
    this.w.hearts(rewarded ? 2 : 1)
    if (this.busy) return
    if (this.current?.kind === 'pose' && this.current.anim === 'petted') {
      this.elapsed = 0 // đang được vuốt thì kéo dài thêm
    } else {
      this.interrupt([{ kind: 'pose', anim: 'petted', seconds: 1.8, activity: 'petted' }])
    }
    if (rewarded && Math.random() < 0.35) this.w.say(pick(PET_LINES), 1800)
    if (rewarded) saveSoon()
  }

  talk(): void {
    if (this.busy) return
    if (this.sleeping) {
      this.w.say('…zzz…', 1600)
      return
    }
    const s = store().save
    if (!s) return
    store().reward('talk')
    sfx('meow')
    const line = talkLine(dominantNeed(s.cat.stats), bondLevel(s.cat.bondPoints).level, Math.random, seasonalLines(new Date()))
    this.interrupt([
      { kind: 'call', fn: () => this.w.say(line, 3200) },
      { kind: 'pose', anim: 'talk', seconds: 1.6, activity: 'talking' },
      { kind: 'pose', anim: 'sit', seconds: 1.4, activity: 'talking' },
    ])
    saveSoon()
  }

  feed(): void {
    if (this.busy) return
    this.setBusy(true)
    this.w.setBowlFull(true)
    const { cat } = this.w
    this.interrupt([
      { kind: 'walk', x: this.w.layout.spots.bowl.x - 50, y: this.w.layout.spots.bowl.y - 4, run: true, activity: 'eating' },
      { kind: 'call', fn: () => cat.face(1) },
      { kind: 'pose', anim: 'eat', seconds: 3.4, activity: 'eating' },
      {
        kind: 'call',
        fn: () => {
          this.w.setBowlFull(false)
          store().reward('feed')
          sfx('heart')
          this.w.hearts(3)
          this.w.say(pick(FEED_LINES))
          cat.hop()
          saveSoon()
        },
      },
      { kind: 'pose', anim: 'happy', seconds: 1.2, activity: 'eating' },
      { kind: 'call', fn: () => this.setBusy(false) },
    ])
  }

  /** Chơi cuộn len. `thrownByPlayer`: người chơi đã tự ném bằng tay. */
  play(thrownByPlayer: boolean): void {
    if (this.busy) return
    this.setBusy(true)
    if (!thrownByPlayer) this.w.yarn.throwRandom()
    this.interrupt([
      { kind: 'chase' },
      { kind: 'call', fn: () => this.bat() },
      { kind: 'pose', anim: 'pounce', seconds: 0.35, activity: 'playing' },
      { kind: 'chase' },
      { kind: 'call', fn: () => this.bat() },
      { kind: 'pose', anim: 'pounce', seconds: 0.35, activity: 'playing' },
      { kind: 'chase' },
      {
        kind: 'call',
        fn: () => {
          store().reward('play')
          sfx('meow')
          this.w.hearts(3)
          this.w.say(pick(PLAY_LINES))
          this.w.cat.hop()
          saveSoon()
        },
      },
      { kind: 'pose', anim: 'happy', seconds: 1.3, activity: 'playing' },
      { kind: 'call', fn: () => this.setBusy(false) },
    ])
  }

  /** Người chơi bấm lên sàn: mèo đi tới chỗ đó. */
  comeTo(x: number, y: number): void {
    if (this.busy || this.sleeping) return
    this.interrupt([
      { kind: 'walk', x: this.clampX(x), y: this.clampY(y) },
      { kind: 'pose', anim: 'sit', seconds: 3, activity: 'sitting' },
    ])
  }

  /** Người chơi đút món ăn đặc biệt (điểm đã cộng ở store): mèo ăn tại chỗ rồi vui. */
  treat(): void {
    this.w.hearts(4)
    sfx('meow')
    if (this.busy) return
    this.interrupt([
      { kind: 'call', fn: () => this.w.say(pick(TREAT_LINES)) },
      { kind: 'pose', anim: 'eat', seconds: 2, activity: 'eating' },
      { kind: 'call', fn: () => { this.w.cat.hop(); this.w.hearts(2) } },
      { kind: 'pose', anim: 'happy', seconds: 1.2, activity: 'eating' },
    ])
  }

  /** Mèo vui lây khi người chơi làm được gì đó (ví dụ thu hoạch). */
  cheer(): void {
    if (this.busy || this.sleeping) return
    this.interrupt([
      { kind: 'call', fn: () => this.w.cat.hop() },
      { kind: 'pose', anim: 'happy', seconds: 1.2, activity: 'idle' },
    ])
  }

  // ---------- Nội bộ ----------

  private setBusy(busy: boolean): void {
    this.busy = busy
    store().setBusy(busy)
  }

  private interrupt(steps: Step[]): void {
    this.steps = steps
    this.current = null
    this.next()
  }

  private next(): void {
    if (this.steps.length === 0) this.think()
    const step = this.steps.shift() ?? null
    this.current = step
    this.elapsed = 0
    if (step) this.begin(step)
  }

  private begin(step: Step): void {
    const { cat } = this.w
    switch (step.kind) {
      case 'walk':
        cat.play(step.run ? 'run' : 'walk')
        store().setActivity(step.activity ?? 'walking')
        break
      case 'chase':
        cat.play('run')
        store().setActivity('playing')
        break
      case 'pose':
        cat.play(step.anim)
        store().setActivity(step.activity)
        break
      case 'sleep':
        cat.play('sleep')
        store().setActivity('sleeping')
        break
      case 'call':
        break
    }
  }

  /** Chạy một bước. Trả về true khi bước đã xong. */
  private run(step: Step, dt: number): boolean {
    const { cat, yarn } = this.w
    switch (step.kind) {
      case 'call':
        step.fn()
        return true
      case 'walk':
        return cat.moveToward(step.x, step.y, step.run ? RUN_SPEED : WALK_SPEED, dt)
      case 'chase': {
        const side = cat.x < yarn.x ? -1 : 1
        const tx = this.clampX(yarn.x + side * 52)
        const ty = this.clampY(yarn.y)
        const arrived = cat.moveToward(tx, ty, RUN_SPEED, dt)
        if (arrived) cat.face(yarn.x >= cat.x ? 1 : -1)
        return (arrived && yarn.speed < 120) || this.elapsed > CHASE_TIMEOUT
      }
      case 'pose':
        if (step.anim === 'eat') this.every(0.45, dt, () => this.w.crumbs())
        return this.elapsed >= step.seconds
      case 'sleep': {
        this.every(1.4, dt, () => this.w.zzz())
        const energy = store().save?.cat.stats.energy ?? 100
        return energy >= 97 || this.elapsed > MAX_SLEEP_SECONDS
      }
    }
  }

  private every(period: number, dt: number, fn: () => void): void {
    this.effectTimer += dt
    if (this.effectTimer >= period) {
      this.effectTimer = 0
      fn()
    }
  }

  /** Mèo khều cuộn len đi một đoạn. */
  private bat(): void {
    const { cat, yarn } = this.w
    const dir = yarn.x >= cat.x ? 1 : -1
    cat.face(dir)
    yarn.kick(dir * Phaser.Math.Between(260, 420), Phaser.Math.Between(-160, 160))
    sfx('pop')
    this.w.sparkles(yarn.x, yarn.y - 20)
  }

  /** Mèo tự chọn việc tiếp theo dựa trên nhu cầu. */
  private think(): void {
    const save = store().save
    if (!save) {
      this.steps.push({ kind: 'pose', anim: 'idle', seconds: 2, activity: 'idle' })
      return
    }
    const stats = save.cat.stats
    const need = dominantNeed(stats)

    if (need === 'sleepy') return this.queueNap()

    // Đang vui thì thỉnh thoảng tự làm trò đã học.
    const tricks = this.knownTricks()
    if (tricks.length && stats.mood > 70 && Math.random() < 0.05) {
      this.steps.push(...this.trickSteps(pick(tricks), false))
      return
    }

    if (need === 'hungry' && this.clock - this.lastHungryHint > 30) {
      this.lastHungryHint = this.clock
      this.steps.push(
        { kind: 'walk', x: this.w.layout.spots.bowl.x - 90, y: this.w.layout.spots.bowl.y - 10 },
        { kind: 'call', fn: () => { this.w.cat.face(1); this.w.say(talkLine('hungry', 1)) } },
        { kind: 'pose', anim: 'sit', seconds: 6, activity: 'sitting' },
      )
      return
    }

    // Có bướm bay gần thì thỉnh thoảng ngồi ngắm.
    const target = this.w.watchTarget?.()
    if (target && Math.random() < 0.25) {
      this.steps.push(
        { kind: 'call', fn: () => { this.w.cat.face(target.x >= this.w.cat.x ? 1 : -1); if (Math.random() < 0.5) this.w.say(pick(WATCH_LINES), 2200) } },
        { kind: 'pose', anim: 'sit', seconds: Phaser.Math.FloatBetween(3, 5), activity: 'sitting' },
      )
      return
    }

    const r = Math.random()
    // Ban đêm mèo lười đi lại và hay ngủ hơn.
    const night = dayPhaseAt(new Date()) === 'night'
    if (night && r < 0.3 && stats.energy < 92) {
      this.queueNap()
    } else if (r < 0.36) {
      this.steps.push(
        { kind: 'walk', x: this.randX(), y: this.randY() },
        { kind: 'pose', anim: 'idle', seconds: Phaser.Math.FloatBetween(1.5, 3), activity: 'idle' },
      )
    } else if (r < 0.58) {
      this.steps.push({ kind: 'pose', anim: 'idle', seconds: Phaser.Math.FloatBetween(3, 5), activity: 'idle' })
    } else if (r < 0.8) {
      this.steps.push({ kind: 'pose', anim: 'sit', seconds: Phaser.Math.FloatBetween(5, 9), activity: 'sitting' })
    } else if (r < 0.88 && stats.energy < 70) {
      this.queueNap()
    } else if (r < 0.95) {
      // Tự chơi với cuộn len một chút, không cộng điểm.
      this.steps.push(
        { kind: 'chase' },
        { kind: 'call', fn: () => this.bat() },
        { kind: 'pose', anim: 'pounce', seconds: 0.35, activity: 'playing' },
        { kind: 'pose', anim: 'happy', seconds: 1, activity: 'playing' },
      )
    } else {
      const line = talkLine(need, bondLevel(save.cat.bondPoints).level, Math.random, seasonalLines(new Date()))
      this.steps.push(
        { kind: 'call', fn: () => this.w.say(line) },
        { kind: 'pose', anim: 'talk', seconds: 1.4, activity: 'idle' },
        { kind: 'pose', anim: 'sit', seconds: 2, activity: 'sitting' },
      )
    }
  }

  private queueNap(): void {
    this.steps.push(
      { kind: 'walk', x: this.w.layout.spots.bed.x, y: this.w.layout.spots.bed.y - 6, activity: 'walking' },
      { kind: 'call', fn: () => this.w.cat.face(1) },
      { kind: 'sleep' },
      { kind: 'pose', anim: 'sit', seconds: 1.5, activity: 'sitting' },
      { kind: 'walk', x: this.w.layout.spots.bed.x + 130, y: this.clampY(this.w.layout.spots.bed.y + 20) },
    )
  }

  private clampX(x: number) {
    const f = this.w.layout.floor
    return Phaser.Math.Clamp(x, f.left, f.right)
  }
  private clampY(y: number) {
    const f = this.w.layout.floor
    return Phaser.Math.Clamp(y, f.top, f.bottom)
  }
  private randX() {
    const f = this.w.layout.floor
    return Phaser.Math.Between(f.left + 40, f.right - 40)
  }
  private randY() {
    const f = this.w.layout.floor
    return Phaser.Math.Between(f.top + 10, f.bottom - 10)
  }
}
