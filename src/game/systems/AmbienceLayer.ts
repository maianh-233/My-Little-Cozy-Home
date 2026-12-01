import Phaser from 'phaser'
import { RES, WORLD_H, WORLD_W } from '../config/constants'
import { useGameStore } from '../../stores/gameStore'
import { placedOf } from '../../features/home/decorLogic'
import { getItem, isPlaceable } from '../../features/catalog/items'
import { dayPhaseAt, festivalAt, type DayPhase, type FestivalId } from '../../features/seasons/seasons'
import type { Location, PlacedItem } from '../../types/game'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Ngay dưới lớp thời tiết (85_000) để mưa vẫn rơi "trước" ánh đèn. */
const TINT_DEPTH = 84_990
const GLOW_DEPTH = 84_995
const REFRESH_MS = 20_000

/** Màu phủ cả cảnh theo buổi: [màu, độ đậm ngoài trời, độ đậm trong nhà]. */
const TINT: Record<DayPhase, [number, number, number] | null> = {
  dawn: [0xffc7a8, 0.12, 0.07],
  day: null,
  dusk: [0xff9a7a, 0.16, 0.1],
  night: [0x2a2d63, 0.4, 0.24],
}
/** Màu bầu trời (ngoài trời và qua cửa sổ). */
const SKY: Record<DayPhase, [number, number] | null> = {
  dawn: [0xffc4a3, 0.35],
  day: null,
  dusk: [0xff8f7a, 0.45],
  night: [0x1f2357, 0.82],
}

/** Vị trí bóng đèn tính từ chân món đồ (tỷ lệ theo chiều cao) và độ to vầng sáng. */
const LAMPS: Record<string, { top: number; size: number }> = {
  lamp_floor: { top: 0.86, size: 1.3 },
  lamp_garden: { top: 0.86, size: 1 },
  mushroom_lamp: { top: 0.55, size: 0.9 },
}

/**
 * Không khí của cảnh theo đồng hồ thật:
 * ánh bình minh / hoàng hôn, trời đêm có sao và trăng, đèn trang trí tự sáng khi tối,
 * và đồ trang trí lễ hội (Noel, Tết, Trung thu).
 */
export class AmbienceLayer {
  private phase: DayPhase | null = null
  private festival: FestivalId | null | undefined = undefined
  private parts: Phaser.GameObjects.GameObject[] = []
  private glows: Phaser.GameObjects.GameObject[] = []
  private readonly mask?: Phaser.Display.Masks.GeometryMask
  private readonly maskShape?: Phaser.GameObjects.Graphics
  private readonly timer: Phaser.Time.TimerEvent
  private readonly unsub: () => void

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly location: Location,
    private readonly mode: 'outdoor' | 'window',
    private readonly windowRect?: Rect,
    /** Gọi khi đổi buổi (ví dụ để bướm đi ngủ ban đêm). */
    private readonly onPhase?: (phase: DayPhase) => void,
    /** Hàm cho biết thời gian hiện tại (để thử nghiệm). */
    private readonly now: () => Date = () => new Date(),
  ) {
    if (mode === 'window' && windowRect) {
      this.maskShape = scene.make.graphics({}, false)
      this.maskShape.fillStyle(0xffffff).fillRect(windowRect.x, windowRect.y, windowRect.w, windowRect.h)
      this.mask = this.maskShape.createGeometryMask()
    }
    this.refresh()
    this.timer = scene.time.addEvent({ delay: REFRESH_MS, loop: true, callback: () => this.refresh() })
    this.unsub = useGameStore.subscribe((now, prev) => {
      const a = now.save ? placedOf(now.save, location) : null
      const b = prev.save ? placedOf(prev.save, location) : null
      if (a !== b) this.buildGlows()
    })
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy())
  }

  private refresh(): void {
    const date = this.now()
    const phase = dayPhaseAt(date)
    const festival = festivalAt(date)
    if (phase === this.phase && festival === this.festival) return
    const phaseChanged = phase !== this.phase
    this.phase = phase
    this.festival = festival
    if (phaseChanged) this.onPhase?.(phase)
    this.clear(this.parts)
    this.buildSky(phase, festival)
    this.buildFestival(festival)
    this.buildGlows()
  }

  private keep<T extends Phaser.GameObjects.GameObject>(obj: T, list = this.parts): T {
    list.push(obj)
    return obj
  }

  private masked<T extends Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Mask>(obj: T): T {
    if (this.mask) obj.setMask(this.mask)
    return this.keep(obj)
  }

  private buildSky(phase: DayPhase, festival: FestivalId | null): void {
    const s = this.scene
    const outdoor = this.mode === 'outdoor'
    const tint = TINT[phase]
    if (tint) this.keep(s.add.rectangle(0, 0, WORLD_W, WORLD_H, tint[0], outdoor ? tint[1] : tint[2]).setOrigin(0).setDepth(TINT_DEPTH))

    const sky = SKY[phase]
    const area: Rect = outdoor ? { x: 0, y: 0, w: WORLD_W, h: 360 } : this.windowRect!
    if (!sky || !area) return
    // Trời đậm ở trên, nhạt dần xuống đường chân trời.
    const g = s.add.graphics().setDepth(outdoor ? -995 : -945)
    g.fillGradientStyle(sky[0], sky[0], sky[0], sky[0], sky[1], sky[1], outdoor ? 0 : sky[1] * 0.6, outdoor ? 0 : sky[1] * 0.6)
    g.fillRect(area.x, area.y, area.w, area.h)
    this.masked(g)

    if (phase !== 'night') return
    const stars = outdoor ? 26 : 7
    for (let i = 0; i < stars; i++) {
      const star = s.add
        .image(area.x + Math.random() * area.w, area.y + Math.random() * area.h * (outdoor ? 0.6 : 0.7), 'fx_star')
        .setScale((0.5 + Math.random() * 0.6) / RES)
        .setDepth(outdoor ? -994 : -944)
      this.masked(star)
      s.tweens.add({ targets: star, alpha: { from: 1, to: 0.25 }, duration: 900 + Math.random() * 1400, yoyo: true, repeat: -1, delay: Math.random() * 1500 })
    }
    const full = festival === 'midautumn'
    const moonAt = outdoor ? { x: 1080, y: 100 } : { x: area.x + area.w * 0.75, y: area.y + 44 }
    const moon = s.add
      .image(moonAt.x, moonAt.y, 'fx_moon')
      .setScale(((outdoor ? 1.2 : 0.7) * (full ? 1.35 : 1)) / RES)
      .setDepth(outdoor ? -993 : -943)
    this.masked(moon)
  }

  private buildFestival(festival: FestivalId | null): void {
    if (!festival) return
    const s = this.scene
    const outdoor = this.mode === 'outdoor'

    if (festival === 'christmas') {
      if (!outdoor) this.keep(s.add.image(0, 0, 'fest_garland').setOrigin(0).setScale(1 / RES).setDepth(-900))
      else this.keep(s.add.image(1222, 404, 'fest_tree').setOrigin(0.5, 1).setScale(0.62 / RES).setDepth(404))
      this.falling('fx_snow', { speed: [40, 90], every: outdoor ? 120 : 380, scale: [0.6, 1.2] })
      return
    }

    // Tết và Trung thu: dây treo đèn lồng ngang phía trên.
    this.keep(s.add.image(0, outdoor ? 4 : 0, 'fest_rope').setOrigin(0).setScale(1 / RES).setDepth(-901))
    const key = festival === 'tet' ? 'fest_lantern_red' : 'fest_lantern_star'
    const xs = [160, 400, 640, 880, 1120]
    xs.forEach((x, i) => {
      // Dây võng 2 đoạn (Q 0→640, 640→1280): y = 8 + 52·t·(1−t).
      const t = (x % 640) / 640
      const y = (outdoor ? 4 : 0) + 8 + 52 * t * (1 - t) - 2
      const lantern = this.keep(s.add.image(x, y, key).setOrigin(0.5, 0).setScale(0.8 / RES).setDepth(-900))
      s.tweens.add({ targets: lantern, angle: { from: -4, to: 4 }, duration: 1800 + i * 160, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    })
    if (festival === 'tet') {
      if (outdoor) this.keep(s.add.image(1222, 404, 'fest_mai_pot').setOrigin(0.5, 1).setScale(0.62 / RES).setDepth(404))
      this.falling('fx_mai', { speed: [30, 60], every: outdoor ? 420 : 900, scale: [0.7, 1.1], spin: true })
    }
  }

  /** Thứ gì đó rơi nhẹ: tuyết hoặc cánh hoa mai. */
  private falling(key: string, opt: { speed: [number, number]; every: number; scale: [number, number]; spin?: boolean }): void {
    const outdoor = this.mode === 'outdoor'
    const area: Rect = outdoor ? { x: 0, y: 0, w: WORLD_W, h: WORLD_H } : this.windowRect!
    const p = this.scene.add.particles(0, 0, key, {
      x: { min: area.x - 30, max: area.x + area.w + 30 },
      y: area.y - 12,
      lifespan: ((area.h + 40) / opt.speed[0]) * 1000,
      speedY: { min: opt.speed[0], max: opt.speed[1] },
      speedX: { min: -18, max: 18 },
      rotate: opt.spin ? { start: 0, end: 360 } : 0,
      scale: { min: opt.scale[0] / RES, max: opt.scale[1] / RES },
      alpha: { start: 1, end: 0.6 },
      frequency: opt.every,
    })
    p.setDepth(outdoor ? 85_001 : -931)
    this.masked(p)
  }

  /** Đèn trang trí tự sáng khi trời tối. */
  private buildGlows(): void {
    this.clear(this.glows)
    if (this.phase !== 'night' && this.phase !== 'dusk') return
    const save = useGameStore.getState().save
    if (!save) return
    const strength = this.phase === 'night' ? 0.85 : 0.45
    for (const p of placedOf(save, this.location)) this.addGlow(p, strength)
  }

  private addGlow(p: PlacedItem, strength: number): void {
    const lamp = LAMPS[p.itemId]
    if (!lamp) return
    const item = getItem(p.itemId)
    const h = isPlaceable(item) ? item.h : 100
    const glow = this.scene.add
      .image(p.x, p.y - h * lamp.top, 'fx_glow')
      .setScale(lamp.size / RES)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(strength)
      .setDepth(GLOW_DEPTH)
    this.keep(glow, this.glows)
    this.scene.tweens.add({ targets: glow, alpha: strength * 0.75, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  private clear(list: Phaser.GameObjects.GameObject[]): void {
    for (const p of list) p.destroy()
    list.length = 0
  }

  destroy(): void {
    this.timer.remove()
    this.unsub()
    this.clear(this.parts)
    this.clear(this.glows)
    this.mask?.destroy()
    this.maskShape?.destroy()
  }
}
