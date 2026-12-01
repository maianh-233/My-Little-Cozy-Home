import { C, svg } from './palette'

const o = `stroke="${C.outline}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`

/** Ổ nằm của mèo. Gốc (origin) đặt ở giữa đáy. */
const bed = svg(
  200,
  100,
  `<ellipse cx="100" cy="62" rx="94" ry="34" fill="${C.pink}" ${o}/>` +
    `<ellipse cx="100" cy="56" rx="72" ry="22" fill="${C.cream}" ${o}/>` +
    `<path d="M40 60 Q100 82 160 60" fill="none" stroke="#f2e2cf" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M10 64 Q100 112 190 64" fill="none" stroke="${C.pinkDeep}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`,
)

const bowl = (full: boolean) =>
  svg(
    110,
    70,
    (full
      ? `<ellipse cx="55" cy="30" rx="36" ry="12" fill="#c98b5c" ${o}/>` +
        [
          [36, 26],
          [48, 22],
          [60, 25],
          [72, 28],
          [44, 32],
          [58, 31],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#b47546" stroke="${C.outline}" stroke-width="2"/>`)
          .join('') +
        // Con cá nhỏ trên cùng
        `<path d="M50 18 q8 -8 16 0 q-8 8 -16 0 z M66 18 l7 -5 v10 z" fill="${C.sky}" stroke="${C.outline}" stroke-width="2" stroke-linejoin="round"/>`
      : `<ellipse cx="55" cy="32" rx="38" ry="12" fill="#f3e3cc" ${o}/>`) +
      `<path d="M14 32 Q16 60 55 62 Q94 60 96 32" fill="${C.mint}" ${o}/>` +
      `<path d="M14 32 Q55 46 96 32" fill="none" ${o}/>` +
      `<path d="M55 55 l-6 -6 c-3 -4 2 -8 6 -3 c4 -5 9 -1 6 3 z" fill="${C.pink}"/>`,
  )

const yarn = svg(
  64,
  64,
  `<circle cx="32" cy="32" r="26" fill="${C.pink}" ${o}/>` +
    `<path d="M10 24 Q32 36 54 22 M8 36 Q30 50 52 40 M18 12 Q28 32 22 56 M34 8 Q46 30 40 58" fill="none" stroke="${C.pinkDeep}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M52 44 q10 8 4 14" fill="none" stroke="${C.pinkDeep}" stroke-width="3" stroke-linecap="round"/>`,
)

const heart = (color: string) =>
  svg(40, 36, `<path d="M20 33 L6 19 C-2 10 8 -2 20 8 C32 -2 42 10 34 19 Z" fill="${color}" stroke="${C.outline}" stroke-width="2.5" stroke-linejoin="round"/>`)

const sparkle = svg(
  32,
  32,
  `<path d="M16 2 Q18 14 30 16 Q18 18 16 30 Q14 18 2 16 Q14 14 16 2 Z" fill="${C.yellow}" stroke="#e2b85a" stroke-width="2" stroke-linejoin="round"/>`,
)

const crumb = svg(12, 12, `<circle cx="6" cy="6" r="4" fill="#b47546"/>`)

const petal = svg(16, 12, `<ellipse cx="8" cy="6" rx="7" ry="4.5" fill="#fbcfe0" stroke="#f3a7c0" stroke-width="1.5"/>`)

export const PROP_TEXTURES: Record<string, string> = {
  bed,
  bowl_empty: bowl(false),
  bowl_full: bowl(true),
  yarn,
  heart: heart(C.pink),
  heart_lav: heart(C.lavenderDeep),
  sparkle,
  crumb,
  petal,
}
