import { C, svg } from './palette'

/** Hình cho ngày–đêm và lễ hội. Kích thước theo đơn vị thế giới game. */
const o = (w = 2.5) => `stroke="${C.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

const GLOW = svg(
  160,
  160,
  `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff4c2" stop-opacity="0.95"/><stop offset="0.45" stop-color="#ffd98a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="80" cy="80" r="80" fill="url(#g)"/>`,
)

const STAR = svg(18, 18, `<path d="M9 0 Q10 8 18 9 Q10 10 9 18 Q8 10 0 9 Q8 8 9 0 Z" fill="#fffbe8"/>`)

const SNOW = svg(
  14,
  14,
  `<defs><radialGradient id="s"><stop offset="0.5" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs><circle cx="7" cy="7" r="7" fill="url(#s)"/>`,
)

const MAI_PETAL = svg(
  16,
  16,
  [0, 72, 144, 216, 288].map((a) => `<ellipse cx="8" cy="4.2" rx="2.6" ry="3.6" fill="#ffd84d" transform="rotate(${a} 8 8)"/>`).join('') +
    `<circle cx="8" cy="8" r="1.8" fill="#f29a2e"/>`,
)

const MOON = svg(
  100,
  100,
  `<defs><radialGradient id="m"><stop offset="0.55" stop-color="#fff6c9" stop-opacity="0.55"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="50" cy="50" r="50" fill="url(#m)"/>` +
    `<circle cx="50" cy="50" r="28" fill="#fff3b8" ${o(2)}/>` +
    `<circle cx="40" cy="44" r="5" fill="#f5e29a"/><circle cx="58" cy="58" r="7" fill="#f5e29a"/><circle cx="60" cy="38" r="3" fill="#f5e29a"/>`,
)

/** Dây trang trí Noel võng ngang khung hình, có quả châu và nơ. */
function xmasGarland(): string {
  const W = 1280
  const spans = 5
  const sw = W / spans
  let path = `M0 14`
  for (let i = 0; i < spans; i++) path += ` Q${sw * i + sw / 2} 58 ${sw * (i + 1)} 14`
  const balls: string[] = []
  const colors = ['#e8576f', '#ffd166', '#8fcdb0', '#b9a6e6']
  for (let i = 0; i < spans; i++) {
    for (const t of [0.25, 0.5, 0.75]) {
      const x = sw * i + sw * t
      const y = 14 + 4 * 44 * t * (1 - t) + 6
      const color = colors[(i * 3 + Math.round(t * 4)) % colors.length]
      balls.push(`<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 2}" stroke="${C.outlineSoft}" stroke-width="1.5"/>`)
      balls.push(`<circle cx="${x}" cy="${y + 10}" r="9" fill="${color}" ${o(2)}/><circle cx="${x - 3}" cy="${y + 7}" r="2.4" fill="#fff" opacity="0.8"/>`)
    }
  }
  const bows = Array.from({ length: spans + 1 }, (_, i) => {
    const x = Math.min(W - 14, Math.max(14, sw * i))
    return `<path d="M${x} 16 l-13 -8 v16 Z M${x} 16 l13 -8 v16 Z" fill="#e8576f" ${o(2)}/><circle cx="${x}" cy="16" r="4.5" fill="#c94058" ${o(1.6)}/>`
  }).join('')
  return svg(
    W,
    90,
    `<path d="${path}" fill="none" stroke="#5ea37c" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="${path}" fill="none" stroke="#7fbf95" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 9"/>` +
      balls.join('') +
      bows,
  )
}

/** Đèn lồng đỏ ngày Tết. */
const LANTERN_RED = svg(
  60,
  120,
  `<line x1="30" y1="0" x2="30" y2="20" stroke="${C.outline}" stroke-width="2"/>` +
    `<rect x="20" y="18" width="20" height="8" rx="2" fill="#ffcf5c" ${o(2)}/>` +
    `<ellipse cx="30" cy="54" rx="26" ry="30" fill="#e8475f" ${o()}/>` +
    `<path d="M30 25 Q14 54 30 83 M30 25 Q46 54 30 83" fill="none" stroke="#c22f48" stroke-width="2"/>` +
    `<rect x="20" y="81" width="20" height="8" rx="2" fill="#ffcf5c" ${o(2)}/>` +
    `<path d="M25 89 l-2 26 M30 89 v28 M35 89 l2 26" stroke="#ffcf5c" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M30 44 L40 54 L30 64 L20 54 Z" fill="#ffd96b" ${o(1.6)}/>`,
)

/** Đèn ông sao ngày Trung thu. */
const LANTERN_STAR = (() => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? 34 : 15
    return `${36 + Math.cos(a) * r},${62 + Math.sin(a) * r}`
  }).join(' ')
  return svg(
    72,
    130,
    `<line x1="36" y1="0" x2="36" y2="28" stroke="${C.outline}" stroke-width="2"/>` +
      `<polygon points="${pts}" fill="#ffd166" ${o()}/>` +
      `<polygon points="${pts}" fill="#f7a8bd" opacity="0.45" transform="scale(0.55) translate(29.5 50.7)"/>` +
      `<path d="M30 96 l-4 30 M36 96 v32 M42 96 l4 30" stroke="#e8576f" stroke-width="3" stroke-linecap="round"/>`,
  )
})()

/** Hoa mai (cành nhỏ cắm bình) cho dịp Tết, đặt ở góc phòng. */
const MAI_POT = (() => {
  const flowers = [
    [40, 40],
    [70, 22],
    [100, 44],
    [58, 64],
    [120, 70],
    [30, 82],
    [88, 82],
  ]
    .map(
      ([x, y]) =>
        [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 6}" rx="4.6" ry="6.4" fill="#ffd84d" ${o(1.4)} transform="rotate(${a} ${x} ${y})"/>`).join('') +
        `<circle cx="${x}" cy="${y}" r="3.2" fill="#f29a2e"/>`,
    )
    .join('')
  return svg(
    150,
    210,
    `<path d="M75 150 Q70 110 40 80 M75 150 Q80 100 70 22 M75 150 Q95 110 120 70 M73 120 Q90 90 100 44 M72 130 Q50 110 30 82" fill="none" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/>` +
      flowers +
      `<path d="M42 150 h66 l-10 56 h-46 Z" fill="#e8475f" ${o()}/>` +
      `<path d="M48 168 h54" stroke="#ffcf5c" stroke-width="4"/>`,
  )
})()

/** Cây thông Noel nhỏ đặt ở góc phòng. */
const XMAS_TREE = svg(
  150,
  220,
  `<path d="M75 10 L120 80 H100 L132 140 H108 L140 196 H10 L42 140 H18 L50 80 H30 Z" fill="#6bb58a" ${o()}/>` +
    `<path d="M40 92 Q75 108 108 88 M30 150 Q75 168 120 146" fill="none" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>` +
    [
      [60, 70, '#e8576f'],
      [92, 112, '#b9a6e6'],
      [52, 128, '#ffd166'],
      [100, 170, '#e8576f'],
      [46, 178, '#8fcdb0'],
      [78, 150, '#f7a8bd'],
    ]
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" ${o(1.8)}/>`)
      .join('') +
    `<path d="M75 0 l5 10 h11 l-9 7 l3 11 l-10 -6 l-10 6 l3 -11 l-9 -7 h11 Z" fill="#ffd166" ${o(1.8)}/>` +
    `<rect x="62" y="196" width="26" height="22" rx="3" fill="#b98a63" ${o()}/>`,
)

/** Dây treo đèn lồng ngang khung hình (Tết, Trung thu). */
const ROPE = svg(1280, 40, `<path d="M0 8 Q320 34 640 8 Q960 34 1280 8" fill="none" stroke="${C.outlineSoft}" stroke-width="3"/>`)

export const FESTIVAL_TEXTURES: Record<string, string> = {
  fx_glow: GLOW,
  fx_star: STAR,
  fx_snow: SNOW,
  fx_mai: MAI_PETAL,
  fx_moon: MOON,
  fest_garland: xmasGarland(),
  fest_lantern_red: LANTERN_RED,
  fest_lantern_star: LANTERN_STAR,
  fest_mai_pot: MAI_POT,
  fest_tree: XMAS_TREE,
  fest_rope: ROPE,
}
