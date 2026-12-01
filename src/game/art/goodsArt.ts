import { C, svg } from './palette'

/** Hình nguyên liệu, cá, món ăn (khung 64 × 64) và bình hoa cắm. */
const o = (w = 2.8) => `stroke="${C.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const box = (body: string) => svg(64, 64, body)

const plate = (color: string = C.cream) => `<ellipse cx="32" cy="50" rx="27" ry="8" fill="${color}" ${o()}/>`
const steam = `<path d="M24 14 q-4 -5 0 -10 M32 12 q-4 -5 0 -10 M40 14 q-4 -5 0 -10" fill="none" stroke="${C.outlineSoft}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`
const heartDot = (x: number, y: number, c: string = C.pink) => `<path d="M${x} ${y + 3} l-4 -4 c-2 -3 2 -6 4 -2 c2 -4 6 -1 4 2 z" fill="${c}"/>`

const fish = (body: string, fin: string, belly: string, sparkle = false) =>
  box(
    `<path d="M10 32 Q26 14 44 26 L56 18 L54 32 L56 46 L44 38 Q26 50 10 32 Z" fill="${body}" ${o()}/>` +
      `<path d="M16 34 Q28 42 42 36" fill="none" stroke="${belly}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M26 24 q6 -8 12 -2" fill="${fin}" ${o(2.2)}/>` +
      `<circle cx="18" cy="29" r="2.6" fill="${C.outline}"/><circle cx="17.3" cy="28.2" r="0.9" fill="#fff"/>` +
      `<ellipse cx="22" cy="34" rx="3" ry="1.8" fill="${C.blush}" opacity="0.8"/>` +
      (sparkle ? `<path d="M50 8 Q51 13 56 14 Q51 15 50 20 Q49 15 44 14 Q49 13 50 8Z" fill="#fff4b0" stroke="#e2b85a" stroke-width="1.5"/>` : ''),
  )

const GOODS: Record<string, () => string> = {
  // Nguyên liệu
  flour: () =>
    box(
      `<path d="M16 22 Q14 56 20 58 H44 Q50 56 48 22 Z" fill="#f6efe3" ${o()}/>` +
        `<path d="M16 22 Q24 14 32 18 Q40 14 48 22" fill="#f6efe3" ${o()}/>` +
        `<path d="M22 14 l4 6 M42 14 l-4 6" ${o(2.5)}/>` +
        `<path d="M26 40 q6 -10 12 0 q-6 8 -12 0" fill="#f3d79a" ${o(2)}/>`,
    ),
  sugar: () =>
    box(
      `<rect x="16" y="20" width="32" height="38" rx="8" fill="#eef7fb" ${o()}/>` +
        `<rect x="14" y="14" width="36" height="10" rx="4" fill="${C.pink}" ${o()}/>` +
        `<rect x="22" y="34" width="9" height="9" rx="2" fill="#fff" ${o(2)}/><rect x="33" y="38" width="9" height="9" rx="2" fill="#fff" ${o(2)}/><rect x="27" y="45" width="9" height="9" rx="2" fill="#fff" ${o(2)}/>`,
    ),
  milk: () =>
    box(
      `<path d="M22 10 h20 v8 l6 10 v28 q0 4 -4 4 h-24 q-4 0 -4 -4 v-28 l6 -10 z" fill="#fff" ${o()}/>` +
        `<rect x="22" y="6" width="20" height="7" rx="3" fill="${C.sky}" ${o(2.5)}/>` +
        `<path d="M16 38 h32 v12 h-32 z" fill="${C.sky}"/>` +
        heartDot(32, 42, '#fff'),
    ),
  egg: () =>
    box(
      `<ellipse cx="26" cy="36" rx="13" ry="17" fill="#fdf3e4" ${o()}/>` +
        `<ellipse cx="40" cy="40" rx="12" ry="15" fill="#f3d3b0" ${o()}/>` +
        `<ellipse cx="22" cy="30" rx="3" ry="4" fill="#fff" opacity="0.8"/>`,
    ),
  butter: () =>
    box(
      `<path d="M10 40 L22 30 H54 L42 40 Z" fill="#fff6c9" ${o()}/>` +
        `<path d="M10 40 H42 V52 H10 Z" fill="${C.yellow}" ${o()}/><path d="M42 40 L54 30 V42 L42 52 Z" fill="#f6d77a" ${o()}/>` +
        `<rect x="6" y="50" width="52" height="8" rx="4" fill="#bfe3f2" ${o(2.2)}/>`,
    ),
  tea_leaf: () =>
    box(
      `<path d="M14 50 Q14 18 46 12 Q50 44 14 50 Z" fill="${C.mintDeep}" ${o()}/>` +
        `<path d="M16 48 Q28 32 44 16" fill="none" stroke="${C.mint}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<path d="M30 54 Q32 34 54 30 Q56 50 30 54 Z" fill="${C.mint}" ${o()}/>`,
    ),

  // Cá
  fish_minnow: () => fish('#bfe3f2', '#9fd0ea', '#e8f6fb'),
  fish_carp: () => fish('#f9bccb', C.pinkDeep, '#fde4ea'),
  fish_salmon: () => fish('#f8b58f', '#ef9a6b', '#fde2cf'),
  fish_golden: () => fish('#fcd34d', '#f5b82e', '#fff1b8', true),

  // Món ăn
  dish_cookie: () =>
    box(
      plate() +
        `<circle cx="24" cy="38" r="11" fill="#e9b97a" ${o()}/><circle cx="40" cy="36" r="11" fill="#e9b97a" ${o()}/>` +
        `<circle cx="21" cy="35" r="1.8" fill="#7a5240"/><circle cx="27" cy="41" r="1.8" fill="#7a5240"/><circle cx="38" cy="33" r="1.8" fill="#7a5240"/><circle cx="43" cy="39" r="1.8" fill="#7a5240"/>`,
    ),
  dish_pudding: () =>
    box(
      plate() +
        `<path d="M18 48 L22 26 H42 L46 48 Z" fill="#fde7a0" ${o()}/>` +
        `<path d="M22 26 Q32 20 42 26 L41 31 Q32 36 23 31 Z" fill="#b8733f" ${o(2.2)}/>` +
        `<ellipse cx="28" cy="38" rx="3" ry="5" fill="#fff" opacity="0.6"/>`,
    ),
  dish_carrot_cake: () =>
    box(
      plate() +
        `<path d="M14 46 V30 L32 20 L50 30 V46 Z" fill="#e9a96b" ${o()}/>` +
        `<path d="M14 30 L32 20 L50 30 L32 38 Z" fill="#fff6ea" ${o()}/>` +
        `<path d="M14 38 L32 46 L50 38" fill="none" stroke="#fff6ea" stroke-width="3"/>` +
        `<path d="M30 26 l4 -2 l2 6 z" fill="#f59e5b" ${o(1.6)}/><path d="M34 24 q2 -4 4 -3" fill="none" stroke="${C.mintDeep}" stroke-width="2"/>`,
    ),
  dish_strawberry_cake: () =>
    box(
      plate(C.pinkPale) +
        `<rect x="14" y="28" width="36" height="20" rx="4" fill="#fff6ea" ${o()}/>` +
        `<path d="M14 38 H50" stroke="${C.pink}" stroke-width="4"/>` +
        `<path d="M14 30 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0 q2 4 4 2" fill="#fff" ${o(2.2)}/>` +
        `<path d="M32 26 C24 22 24 12 32 14 C40 12 40 22 32 26 Z" fill="#f06b85" ${o(2.2)}/>` +
        `<path d="M28 14 l4 -4 l4 4" fill="${C.mintDeep}" ${o(1.8)}/>`,
    ),
  dish_flower_tea: () =>
    box(
      steam +
        `<path d="M14 26 H46 V40 Q46 52 30 52 Q14 52 14 40 Z" fill="#fff" ${o()}/>` +
        `<path d="M46 30 q10 0 10 7 q0 7 -10 6" fill="none" ${o()}/>` +
        `<ellipse cx="30" cy="27" rx="15" ry="3.5" fill="#f7c2d1"/>` +
        `<path d="M26 26 l2 -4 l2 3 l2 -3 l2 4 z" fill="${C.pinkDeep}"/>` +
        `<ellipse cx="32" cy="56" rx="24" ry="5" fill="${C.cream}" ${o(2.2)}/>`,
    ),
  dish_daisy_milk_tea: () =>
    box(
      `<path d="M18 16 H46 L42 56 H22 Z" fill="#f3e3cc" ${o()}/>` +
        `<path d="M19 26 H45" stroke="#fff" stroke-width="3"/>` +
        `<circle cx="26" cy="50" r="2.8" fill="#6d4228"/><circle cx="33" cy="52" r="2.8" fill="#6d4228"/><circle cx="38" cy="48" r="2.8" fill="#6d4228"/>` +
        `<path d="M36 16 L44 2" ${o(3.5)}/>` +
        [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="24" cy="13" rx="3" ry="5" fill="#fff" ${o(1.4)} transform="rotate(${a} 24 18)"/>`).join('') +
        `<circle cx="24" cy="18" r="3" fill="${C.yellow}"/>`,
    ),
  dish_sunflower_cookie: () =>
    box(
      plate() +
        Array.from({ length: 10 }, (_, i) => `<ellipse cx="32" cy="22" rx="4" ry="7" fill="#fcd34d" ${o(1.6)} transform="rotate(${i * 36} 32 36)"/>`).join('') +
        `<circle cx="32" cy="36" r="10" fill="#e9b97a" ${o()}/>` +
        `<circle cx="29" cy="34" r="1.6" fill="#7a5240"/><circle cx="35" cy="37" r="1.6" fill="#7a5240"/><circle cx="31" cy="40" r="1.6" fill="#7a5240"/>`,
    ),
  dish_tomato_soup: () =>
    box(
      steam +
        `<path d="M8 30 H56 Q56 54 32 54 Q8 54 8 30 Z" fill="${C.cream}" ${o()}/>` +
        `<ellipse cx="32" cy="30" rx="24" ry="6" fill="#f27474" ${o(2.2)}/>` +
        `<path d="M24 30 q4 -3 8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` +
        `<circle cx="40" cy="29" r="2" fill="${C.mintDeep}"/>`,
    ),
  dish_fish_treat: () =>
    box(
      plate(C.lavender) +
        `<path d="M12 40 Q22 28 36 36 L46 30 V48 L36 42 Q22 50 12 40 Z" fill="#e9b97a" ${o()}/>` +
        `<path d="M20 40 l4 -3 M26 41 l4 -3" stroke="#c98b5c" stroke-width="2" stroke-linecap="round"/>` +
        `<circle cx="17" cy="38" r="1.8" fill="${C.outline}"/>` +
        heartDot(50, 18),
    ),
  dish_salmon_bowl: () =>
    box(
      `<path d="M8 32 H56 Q56 56 32 56 Q8 56 8 32 Z" fill="${C.mint}" ${o()}/>` +
        `<ellipse cx="32" cy="32" rx="24" ry="7" fill="#fff" ${o(2.2)}/>` +
        `<path d="M20 28 q6 -6 12 0 q6 -6 12 0 l-2 4 h-20 z" fill="#f8b58f" ${o(2)}/>` +
        `<path d="M24 28 l4 3 M32 28 l4 3" stroke="#fff" stroke-width="1.6"/>` +
        heartDot(32, 44, C.pinkDeep),
    ),
  dish_milk_pudding: () =>
    box(
      plate(C.pinkPale) +
        `<path d="M16 48 Q14 28 32 24 Q50 28 48 48 Z" fill="#fffaf0" ${o()}/>` +
        `<path d="M22 22 l-3 -8 l8 5 z M42 22 l3 -8 l-8 5 z" fill="#fffaf0" ${o(2)}/>` +
        `<path d="M27 36 h0.1 M37 36 h0.1" ${o(4)}/><path d="M30 41 q2 2 4 0" fill="none" ${o(1.8)}/>`,
    ),
}

export function goodsArt(id: string): string | null {
  return GOODS[id]?.() ?? null
}

/** Bình hoa cắm: 90 × 130, đáy bình ở đáy hình. */
export function bouquetArt(vase: 'pink' | 'mint' | 'lavender'): string {
  const fill = vase === 'pink' ? C.pink : vase === 'mint' ? C.mint : C.lavender
  const deep = vase === 'pink' ? C.pinkDeep : vase === 'mint' ? C.mintDeep : C.lavenderDeep
  const stem = (x2: number, y2: number) => `<path d="M45 80 Q${(45 + x2) / 2} ${(80 + y2) / 2 + 6} ${x2} ${y2}" fill="none" stroke="${C.mintDeep}" stroke-width="3.5" stroke-linecap="round"/>`
  const tulip = (x: number, y: number) => `<path d="M${x - 9} ${y - 10} l4.5 5 l4.5 -8 l4.5 8 l4.5 -5 v10 q0 8 -9 8 q-9 0 -9 -8 z" fill="#f48fb1" ${o(2.2)}/>`
  const daisy = (x: number, y: number) =>
    Array.from({ length: 8 }, (_, i) => `<ellipse cx="${x}" cy="${y - 7}" rx="3" ry="6" fill="#fff" ${o(1.4)} transform="rotate(${i * 45} ${x} ${y})"/>`).join('') +
    `<circle cx="${x}" cy="${y}" r="4" fill="${C.yellow}" ${o(1.6)}/>`
  const sunflower = (x: number, y: number) =>
    Array.from({ length: 10 }, (_, i) => `<ellipse cx="${x}" cy="${y - 8}" rx="3.2" ry="6" fill="#fcd34d" ${o(1.4)} transform="rotate(${i * 36} ${x} ${y})"/>`).join('') +
    `<circle cx="${x}" cy="${y}" r="5.5" fill="#a0673f" ${o(1.6)}/>`
  return svg(
    90,
    130,
    stem(22, 36) +
      stem(45, 22) +
      stem(68, 38) +
      `<path d="M45 70 q-14 -8 -18 -2 q10 6 18 2 M45 66 q14 -8 18 -2 q-10 6 -18 2" fill="${C.mint}" ${o(2)}/>` +
      tulip(22, 36) +
      sunflower(45, 22) +
      daisy(68, 38) +
      `<path d="M28 78 Q22 104 30 126 H60 Q68 104 62 78 Z" fill="${fill}" ${o(3)}/>` +
      `<rect x="26" y="72" width="38" height="10" rx="5" fill="${deep}" ${o(3)}/>` +
      `<path d="M45 108 l-6 -6 c-3 -4 2 -8 6 -3 c4 -5 9 -1 6 3 z" fill="${C.cream}"/>`,
  )
}
