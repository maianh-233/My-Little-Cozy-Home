import { C, svg } from './palette'
import { hatArt, neckArt } from './outfitArt'
import type { CoatId, Outfit } from '../../types/game'
import { DEFAULT_COAT } from '../../features/cat/coats'

export { COAT_IDS, DEFAULT_COAT } from '../../features/cat/coats'

export const NO_OUTFIT: Outfit = { hat: null, neck: null }

/**
 * Mèo chibi vẽ bằng SVG, quay mặt sang phải.
 * Mỗi khung hình (frame) là một tổ hợp tư thế + mắt + miệng + đuôi…
 * Khi có sprite thật, chỉ cần thay CAT_FRAMES bằng file ảnh cùng key.
 */
export const CAT_W = 180
export const CAT_H = 150
/** Vị trí chân mèo (đáy) trong khung hình, dùng làm gốc (origin) của sprite. */
export const CAT_FEET_Y = 136

type Eyes = 'open' | 'happy' | 'closed' | 'blink'
type Mouth = 'w' | 'open' | 'smile'

interface Pose {
  pose: 'stand' | 'sit' | 'sleep'
  eyes?: Eyes
  mouth?: Mouth
  /** Độ nhấc của 4 chân (đứng): [sau-xa, trước-xa, sau-gần, trước-gần]. */
  legLift?: [number, number, number, number]
  legShift?: [number, number, number, number]
  head?: { dx?: number; dy?: number; rot?: number }
  tail?: number
  /** Hệ số "thở" của thân khi ngủ. */
  breathe?: number
  bodyDy?: number
}

const SW = 3.5
const line = `stroke="${C.outline}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`

/** Trang phục đang vẽ. Chỉ đổi trong lúc gọi render() (đồng bộ). */
let OUTFIT: Outfit = NO_OUTFIT

function head(cx: number, cy: number, r: number, eyes: Eyes, mouth: Mouth, rot = 0): string {
  const ear = (pts: number[][]) => {
    const [a, b, c] = pts
    const mx = (a[0] + b[0] + c[0]) / 3
    const my = (a[1] + b[1] + c[1]) / 3
    const inner = pts.map(([x, y]) => [mx + (x - mx) * 0.5, my + (y - my) * 0.5 + 3])
    return (
      `<path d="M${a} L${b} L${c} Z" fill="${C.fur}" ${line}/>` +
      `<path d="M${inner[0]} L${inner[1]} L${inner[2]} Z" fill="${C.innerEar}" stroke="${C.innerEar}" stroke-width="3" stroke-linejoin="round"/>`
    )
  }
  const earL = ear([
    [cx - r * 0.92, cy - r * 0.25],
    [cx - r * 0.72, cy - r * 1.22],
    [cx - r * 0.12, cy - r * 0.86],
  ])
  const earR = ear([
    [cx + r * 0.12, cy - r * 0.86],
    [cx + r * 0.72, cy - r * 1.22],
    [cx + r * 0.92, cy - r * 0.25],
  ])

  const ey = cy + r * 0.1
  const ex = r * 0.38
  const eye = (x: number) => {
    switch (eyes) {
      case 'open':
        return (
          `<ellipse cx="${x}" cy="${ey}" rx="${r * 0.13}" ry="${r * 0.18}" fill="${C.eye}"/>` +
          `<circle cx="${x - r * 0.04}" cy="${ey - r * 0.07}" r="${r * 0.055}" fill="#fff"/>` +
          `<circle cx="${x + r * 0.05}" cy="${ey + r * 0.06}" r="${r * 0.025}" fill="#fff"/>`
        )
      case 'happy':
        return `<path d="M${x - 6} ${ey + 3} Q${x} ${ey - 7} ${x + 6} ${ey + 3}" fill="none" stroke="${C.eye}" stroke-width="3.2" stroke-linecap="round"/>`
      case 'closed':
        return `<path d="M${x - 6} ${ey} Q${x} ${ey + 6} ${x + 6} ${ey}" fill="none" stroke="${C.eye}" stroke-width="3.2" stroke-linecap="round"/>`
      case 'blink':
        return `<path d="M${x - 6} ${ey + 1} L${x + 6} ${ey + 1}" stroke="${C.eye}" stroke-width="3.2" stroke-linecap="round"/>`
    }
  }

  const ny = cy + r * 0.3
  const nose = `<path d="M${cx - 3.5} ${ny - 2} L${cx + 3.5} ${ny - 2} L${cx} ${ny + 2} Z" fill="${C.nose}" stroke="${C.nose}" stroke-width="2.5" stroke-linejoin="round"/>`
  const my = ny + 3
  const w = `<path d="M${cx - 6} ${my} Q${cx - 3} ${my + 5} ${cx} ${my} Q${cx + 3} ${my + 5} ${cx + 6} ${my}" fill="none" stroke="${C.outline}" stroke-width="2.4" stroke-linecap="round"/>`
  let mouthSvg = w
  if (mouth === 'open') {
    mouthSvg = `<path d="M${cx - 5} ${my + 1} Q${cx} ${my + 13} ${cx + 5} ${my + 1} Z" fill="${C.mouthInside}" stroke="${C.outline}" stroke-width="2.2" stroke-linejoin="round"/>` + w
  } else if (mouth === 'smile') {
    mouthSvg = `<path d="M${cx - 8} ${my} Q${cx - 4} ${my + 7} ${cx} ${my + 1} Q${cx + 4} ${my + 7} ${cx + 8} ${my}" fill="none" stroke="${C.outline}" stroke-width="2.4" stroke-linecap="round"/>`
  }

  const whisker = (x1: number, y1: number, x2: number, y2: number) =>
    `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${C.outlineSoft}" stroke-width="1.8" stroke-linecap="round"/>`
  const wl = cx - r * 0.8
  const wr = cx + r * 0.8
  const whiskers =
    whisker(wl, ny, wl - 15, ny - 4) +
    whisker(wl, ny + 5, wl - 15, ny + 7) +
    whisker(wr, ny, wr + 15, ny - 4) +
    whisker(wr, ny + 5, wr + 15, ny + 7)

  const stripes = [-9, 0, 9]
    .map(
      (dx) =>
        `<path d="M${cx + dx} ${cy - r * 0.9} L${cx + dx * 0.8} ${cy - r * 0.62}" stroke="${C.furStripe}" stroke-width="4" stroke-linecap="round"/>`,
    )
    .join('')

  const blush = [-1, 1]
    .map(
      (s) =>
        `<ellipse cx="${cx + s * r * 0.6}" cy="${cy + r * 0.34}" rx="${r * 0.16}" ry="${r * 0.095}" fill="${C.blush}" opacity="0.85"/>`,
    )
    .join('')

  return (
    `<g transform="rotate(${rot} ${cx} ${cy + r * 0.6})">` +
    (OUTFIT.neck ? neckArt(OUTFIT.neck, cx, cy, r) : '') +
    earL +
    earR +
    `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.08}" ry="${r * 0.94}" fill="${C.fur}" ${line}/>` +
    `<ellipse cx="${cx}" cy="${cy + r * 0.38}" rx="${r * 0.45}" ry="${r * 0.3}" fill="${C.furLight}"/>` +
    stripes +
    blush +
    eye(cx - ex) +
    eye(cx + ex) +
    nose +
    mouthSvg +
    whiskers +
    (OUTFIT.hat ? hatArt(OUTFIT.hat, cx, cy, r) : '') +
    `</g>`
  )
}

function tail(path: string, rot: number, ox: number, oy: number): string {
  return (
    `<g transform="rotate(${rot} ${ox} ${oy})">` +
    `<path d="${path}" fill="none" stroke="${C.outline}" stroke-width="17" stroke-linecap="round"/>` +
    `<path d="${path}" fill="none" stroke="${C.fur}" stroke-width="10" stroke-linecap="round"/>` +
    `</g>`
  )
}

function leg(x: number, top: number, bottom: number, lift: number, shift: number, far: boolean): string {
  const fill = far ? C.furShade : C.fur
  const h = bottom - top - lift
  return (
    `<rect x="${x + shift}" y="${top}" width="15" height="${h}" rx="7.5" fill="${fill}" ${line}/>` +
    `<ellipse cx="${x + shift + 8}" cy="${top + h - 3}" rx="9" ry="5.5" fill="${far ? C.furShade : C.furLight}" ${line}/>`
  )
}

function standing(p: Pose): string {
  const lift = p.legLift ?? [0, 0, 0, 0]
  const shift = p.legShift ?? [0, 0, 0, 0]
  const by = p.bodyDy ?? 0
  const h = p.head ?? {}
  return (
    tail('M40 92 C 22 90, 12 72, 18 52', p.tail ?? 0, 40, 92) +
    leg(46, 98, CAT_FEET_Y, lift[0], shift[0], true) +
    leg(96, 98, CAT_FEET_Y, lift[1], shift[1], true) +
    `<ellipse cx="76" cy="${96 + by}" rx="44" ry="26" fill="${C.fur}" ${line}/>` +
    `<ellipse cx="84" cy="${106 + by}" rx="24" ry="11" fill="${C.furLight}"/>` +
    `<path d="M52 ${74 + by} Q56 ${84 + by} 52 ${92 + by} M66 ${71 + by} Q70 ${81 + by} 66 ${89 + by}" fill="none" stroke="${C.furStripe}" stroke-width="4.5" stroke-linecap="round"/>` +
    leg(58, 100, CAT_FEET_Y, lift[2], shift[2], false) +
    leg(108, 100, CAT_FEET_Y, lift[3], shift[3], false) +
    head(122 + (h.dx ?? 0), 60 + by + (h.dy ?? 0), 33, p.eyes ?? 'open', p.mouth ?? 'w', h.rot ?? 0)
  )
}

function sitting(p: Pose): string {
  const h = p.head ?? {}
  return (
    tail('M50 128 C 26 134, 10 120, 18 100', p.tail ?? 0, 50, 128) +
    `<ellipse cx="70" cy="112" rx="32" ry="22" fill="${C.fur}" ${line}/>` +
    `<path d="M56 98 Q62 106 56 116" fill="none" stroke="${C.furStripe}" stroke-width="4.5" stroke-linecap="round"/>` +
    `<ellipse cx="94" cy="100" rx="26" ry="32" fill="${C.fur}" ${line}/>` +
    `<ellipse cx="100" cy="108" rx="14" ry="20" fill="${C.furLight}"/>` +
    `<ellipse cx="56" cy="${CAT_FEET_Y - 4}" rx="15" ry="6.5" fill="${C.furLight}" ${line}/>` +
    leg(84, 104, CAT_FEET_Y, 0, 0, false) +
    leg(100, 104, CAT_FEET_Y, 0, 0, false) +
    head(106 + (h.dx ?? 0), 56 + (h.dy ?? 0), 33, p.eyes ?? 'open', p.mouth ?? 'w', h.rot ?? 0)
  )
}

function sleeping(p: Pose): string {
  const b = p.breathe ?? 1
  const ry = 24 * b
  const cy = CAT_FEET_Y - ry
  return (
    `<ellipse cx="80" cy="${cy}" rx="${52 + (b - 1) * 20}" ry="${ry}" fill="${C.fur}" ${line}/>` +
    `<path d="M50 ${cy - ry + 6} Q56 ${cy - ry + 14} 50 ${cy - ry + 22} M66 ${cy - ry + 3} Q72 ${cy - ry + 12} 66 ${cy - ry + 20} M82 ${cy - ry + 2} Q88 ${cy - ry + 11} 82 ${cy - ry + 19}" fill="none" stroke="${C.furStripe}" stroke-width="4.5" stroke-linecap="round"/>` +
    `<path d="M34 120 C 30 142, 92 144, 122 132" fill="none" stroke="${C.outline}" stroke-width="17" stroke-linecap="round"/>` +
    `<path d="M34 120 C 30 142, 92 144, 122 132" fill="none" stroke="${C.fur}" stroke-width="10" stroke-linecap="round"/>` +
    head(122, 108 + (1 - b) * 10, 27, 'closed', 'w', 8)
  )
}

function render(p: Pose): string {
  const body = p.pose === 'stand' ? standing(p) : p.pose === 'sit' ? sitting(p) : sleeping(p)
  return svg(CAT_W, CAT_H, body)
}

const POSES: Record<string, Pose> = {
  idle_0: { pose: 'stand', tail: 0 },
  idle_1: { pose: 'stand', tail: 10, bodyDy: 1 },
  idle_2: { pose: 'stand', tail: 5, eyes: 'blink' },
  walk_0: { pose: 'stand', tail: -6, legLift: [0, 7, 7, 0], legShift: [-4, 4, 4, -4], head: { dy: 0 } },
  walk_1: { pose: 'stand', tail: 0, legLift: [0, 0, 0, 0], head: { dy: 2 }, bodyDy: 1 },
  walk_2: { pose: 'stand', tail: 6, legLift: [7, 0, 0, 7], legShift: [4, -4, -4, 4], head: { dy: 0 } },
  walk_3: { pose: 'stand', tail: 0, legLift: [0, 0, 0, 0], head: { dy: 2 }, bodyDy: 1 },
  sit_0: { pose: 'sit', tail: 0 },
  sit_1: { pose: 'sit', tail: 12 },
  sit_2: { pose: 'sit', tail: 6, eyes: 'blink' },
  talk_0: { pose: 'sit', tail: 4, mouth: 'open', head: { rot: -4 } },
  talk_1: { pose: 'sit', tail: 10, mouth: 'w', head: { rot: 3 } },
  sleep_0: { pose: 'sleep', breathe: 1 },
  sleep_1: { pose: 'sleep', breathe: 1.07 },
  eat_0: { pose: 'stand', eyes: 'closed', mouth: 'open', head: { dx: 6, dy: 30, rot: 10 }, tail: 8 },
  eat_1: { pose: 'stand', eyes: 'closed', mouth: 'w', head: { dx: 6, dy: 27, rot: 6 }, tail: 14 },
  happy_0: { pose: 'stand', eyes: 'happy', mouth: 'open', tail: 22, head: { rot: -6, dy: -2 }, bodyDy: -1 },
  happy_1: { pose: 'stand', eyes: 'happy', mouth: 'smile', tail: -8, head: { rot: 5 } },
  petted_0: { pose: 'sit', eyes: 'happy', mouth: 'smile', tail: 16, head: { rot: -8 } },
  petted_1: { pose: 'sit', eyes: 'happy', mouth: 'w', tail: 4, head: { rot: 7, dy: 1 } },
  pounce_0: { pose: 'stand', eyes: 'open', mouth: 'open', tail: 28, legLift: [0, 10, 0, 12], legShift: [0, 6, 0, 8], head: { dy: 6, rot: 8 }, bodyDy: 3 },
}

/**
 * Màu lông. Mèo luôn được vẽ bằng bảng màu "cam" rồi đổi màu trên chuỗi SVG,
 * nên mọi tư thế và trang phục tự có đủ các màu lông mà không phải vẽ lại.
 * Màu sọc trùng màu lông nghĩa là mèo không có sọc.
 */
export const COATS: Record<CoatId, { fur: string; furShade: string; furStripe: string; furLight: string }> = {
  ginger: { fur: C.fur, furShade: C.furShade, furStripe: C.furStripe, furLight: C.furLight },
  cream: { fur: '#fff6ea', furShade: '#f0e2cf', furStripe: '#fff6ea', furLight: '#ffffff' },
  tabby: { fur: '#dcd8df', furShade: '#c4bfca', furStripe: '#9a93a4', furLight: '#f6f4f8' },
  choco: { fur: '#cfa688', furShade: '#b98e6f', furStripe: '#9c7257', furLight: '#f0dccb' },
  smoky: { fur: '#857c90', furShade: '#6f667a', furStripe: '#857c90', furLight: '#b3aabd' },
}
function recolor(markup: string, coat: CoatId): string {
  if (coat === 'ginger') return markup
  const to = COATS[coat]
  return markup.split(C.fur).join(to.fur).split(C.furShade).join(to.furShade).split(C.furStripe).join(to.furStripe).split(C.furLight).join(to.furLight)
}

function withOutfit<T>(outfit: Outfit, draw: () => T): T {
  OUTFIT = outfit
  try {
    return draw()
  } finally {
    OUTFIT = NO_OUTFIT
  }
}

/** Vẽ toàn bộ khung hình của mèo với một bộ trang phục và màu lông. */
export function catFrames(outfit: Outfit = NO_OUTFIT, coat: CoatId = DEFAULT_COAT): Record<string, string> {
  return withOutfit(outfit, () => Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, recolor(render(p), coat)])))
}

/** Một khung hình riêng lẻ, dùng làm ảnh minh họa trong giao diện. */
export function catFrame(frame: string, outfit: Outfit = NO_OUTFIT, coat: CoatId = DEFAULT_COAT): string {
  return withOutfit(outfit, () => recolor(render(POSES[frame]), coat))
}

/** Chân dung (chỉ phần đầu) để làm ảnh thu nhỏ cho trang phục. */
export function catPortrait(outfit: Outfit = NO_OUTFIT, size = 110, coat: CoatId = DEFAULT_COAT): string {
  return withOutfit(outfit, () => recolor(svg(size, size, `<g transform="scale(${size / 110})">${head(55, 64, 34, 'open', 'w')}</g>`), coat))
}

export type CatAnim = 'idle' | 'walk' | 'run' | 'sit' | 'talk' | 'sleep' | 'eat' | 'happy' | 'petted' | 'pounce'

export const CAT_ANIMS: Record<CatAnim, { frames: string[]; frameRate: number; repeat: number }> = {
  idle: { frames: ['idle_0', 'idle_1', 'idle_0', 'idle_1', 'idle_2'], frameRate: 3, repeat: -1 },
  walk: { frames: ['walk_0', 'walk_1', 'walk_2', 'walk_3'], frameRate: 8, repeat: -1 },
  run: { frames: ['walk_0', 'walk_1', 'walk_2', 'walk_3'], frameRate: 14, repeat: -1 },
  sit: { frames: ['sit_0', 'sit_1', 'sit_0', 'sit_1', 'sit_2'], frameRate: 2.5, repeat: -1 },
  talk: { frames: ['talk_0', 'talk_1'], frameRate: 4, repeat: -1 },
  sleep: { frames: ['sleep_0', 'sleep_1'], frameRate: 1.2, repeat: -1 },
  eat: { frames: ['eat_0', 'eat_1'], frameRate: 5, repeat: -1 },
  happy: { frames: ['happy_0', 'happy_1'], frameRate: 5, repeat: -1 },
  petted: { frames: ['petted_0', 'petted_1'], frameRate: 3, repeat: -1 },
  pounce: { frames: ['pounce_0'], frameRate: 1, repeat: 0 },
}

/** Chữ ký ngắn của bộ trang phục, dùng trong key texture. */
export const outfitSig = (o: Outfit) => `${o.hat ?? 'x'}.${o.neck ?? 'x'}`

/** Chữ ký của cả màu lông lẫn trang phục: đổi một trong hai là phải vẽ lại texture. */
export const lookSig = (outfit: Outfit, coat: CoatId) => `${coat}.${outfitSig(outfit)}`

export const catTextureKey = (frame: string, outfit: Outfit = NO_OUTFIT, coat: CoatId = DEFAULT_COAT) => `cat_${lookSig(outfit, coat)}_${frame}`
