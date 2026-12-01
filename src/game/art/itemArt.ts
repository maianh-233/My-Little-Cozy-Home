import { C, svg } from './palette'
import { ITEMS, isCrop, itemsOf, type CropItem } from '../../features/catalog/items'
import { floorSvg, wallpaperSvg } from './roomArt'
import { catPortrait } from './catArt'
import { bouquetArt, goodsArt } from './goodsArt'
import { CLOUD_SVG, kitchenBackground, RAINDROP_SVG } from './kitchenArt'

/**
 * Hình vẽ cho mọi vật phẩm. Key trùng với id trong danh mục.
 * Đồ đặt sàn: đáy hình là chỗ chạm sàn. Đồ treo tường, thảm: neo ở tâm.
 */
const o = (w = 3.5) => `stroke="${C.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

/** Bọc phần thân vẽ bằng tọa độ cũ vào khung (w × h), dịch đi (dx, dy). */
const frame = (w: number, h: number, body: string, dx = 0, dy = 0) =>
  svg(w, h, dx || dy ? `<g transform="translate(${dx} ${dy})">${body}</g>` : body)

// ===================== NỘI THẤT =====================

function sofa(): string {
  const x = 860
  const y = 360
  const oo = o(4)
  return frame(
    380,
    150,
    `<rect x="${x}" y="${y}" width="340" height="110" rx="40" fill="${C.mint}" ${oo}/>` +
      `<rect x="${x + 30}" y="${y + 60}" width="280" height="64" rx="20" fill="${C.mint}" ${oo}/>` +
      `<path d="M${x + 170} ${y + 64} V${y + 120}" ${oo}/>` +
      `<rect x="${x - 20}" y="${y + 40}" width="60" height="90" rx="28" fill="${C.mintDeep}" ${oo}/>` +
      `<rect x="${x + 300}" y="${y + 40}" width="60" height="90" rx="28" fill="${C.mintDeep}" ${oo}/>` +
      `<rect x="${x + 70}" y="${y + 20}" width="64" height="54" rx="18" fill="${C.pink}" transform="rotate(-8 ${x + 102} ${y + 47})" ${oo}/>` +
      `<path d="M${x + 92} ${y + 40} l10 10 l10 -12" fill="none" stroke="${C.cream}" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="${x + 210}" y="${y + 22}" width="62" height="52" rx="18" fill="${C.lavender}" transform="rotate(7 ${x + 241} ${y + 48})" ${oo}/>` +
      `<rect x="${x + 20}" y="${y + 120}" width="14" height="22" rx="4" fill="${C.woodDeep}" ${oo}/>` +
      `<rect x="${x + 306}" y="${y + 120}" width="14" height="22" rx="4" fill="${C.woodDeep}" ${oo}/>`,
    -840,
    -355,
  )
}

function monstera(): string {
  const x = 60
  const y = 520
  const leaf = (rot: number, len: number, color: string) =>
    `<path d="M0 0 Q${-len * 0.35} ${-len * 0.5} 0 ${-len} Q${len * 0.35} ${-len * 0.5} 0 0 Z" fill="${color}" ${o()} transform="translate(${x} ${y - 70}) rotate(${rot})"/>` +
    `<path d="M0 -6 L0 ${-len + 12}" stroke="${C.mintDeep}" stroke-width="2.5" transform="translate(${x} ${y - 70}) rotate(${rot})"/>`
  return frame(
    200,
    230,
    leaf(-50, 120, C.mint) + leaf(-15, 150, C.mintDeep) + leaf(25, 135, C.mint) + leaf(60, 105, C.mintDeep) + leaf(-80, 90, C.mintDeep) +
      `<path d="M${x - 48} ${y - 74} h96 l-12 74 h-72 z" fill="${C.peach}" ${o(4)}/>` +
      `<rect x="${x - 54}" y="${y - 84}" width="108" height="18" rx="8" fill="${C.pink}" ${o(4)}/>`,
    40,
    -292,
  )
}

function rugLavender(): string {
  const cx = 350
  const cy = 100
  const scallops = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2
    return `<circle cx="${cx + Math.cos(a) * 330}" cy="${cy + Math.sin(a) * 82}" r="14" fill="${C.cream}" stroke="${C.outline}" stroke-width="3"/>`
  }).join('')
  return svg(
    700,
    200,
    scallops +
      `<ellipse cx="${cx}" cy="${cy}" rx="330" ry="82" fill="${C.cream}"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="310" ry="72" fill="${C.lavender}" stroke="${C.outline}" stroke-width="3"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="250" ry="52" fill="none" stroke="${C.cream}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`,
  )
}

function shelfBooks(): string {
  const x = 120
  const y = 200
  const oo = o(4)
  return frame(
    240,
    110,
    `<rect x="${x}" y="${y}" width="230" height="16" rx="6" fill="${C.woodDark}" ${oo}/>` +
      `<path d="M${x + 24} ${y + 16} l10 22 M${x + 206} ${y + 16} l-10 22" ${oo}/>` +
      `<rect x="${x + 16}" y="${y - 62}" width="20" height="62" rx="4" fill="${C.mint}" ${oo}/>` +
      `<rect x="${x + 38}" y="${y - 54}" width="18" height="54" rx="4" fill="${C.pink}" ${oo}/>` +
      `<rect x="${x + 58}" y="${y - 66}" width="20" height="66" rx="4" fill="${C.lavender}" ${oo}/>` +
      `<rect x="${x + 82}" y="${y - 50}" width="18" height="50" rx="4" fill="${C.cream}" transform="rotate(14 ${x + 91} ${y})" ${oo}/>` +
      `<rect x="${x + 120}" y="${y - 60}" width="50" height="60" rx="8" fill="${C.cream}" ${oo}/>` +
      `<path d="M${x + 145} ${y - 18} l-12 -12 c-6 -7 4 -16 12 -8 c8 -8 18 1 12 8 z" fill="${C.pink}"/>` +
      `<path d="M${x + 180} ${y} l4 -24 h32 l4 24 z" fill="${C.peach}" ${oo}/>` +
      `<rect x="${x + 190}" y="${y - 60}" width="20" height="38" rx="10" fill="${C.mintDeep}" ${oo}/>` +
      `<circle cx="${x + 200}" cy="${y - 62}" r="5" fill="${C.pink}"/>`,
    -115,
    -132,
  )
}

function paintingFlower(): string {
  const x = 5
  const y = 5
  const oo = o(4)
  return svg(
    160,
    180,
    `<rect x="${x}" y="${y}" width="150" height="170" rx="12" fill="${C.woodDark}" ${oo}/>` +
      `<rect x="${x + 14}" y="${y + 14}" width="122" height="142" rx="6" fill="${C.cream}" ${oo}/>` +
      `<path d="M${x + 75} ${y + 140} V${y + 80}" stroke="${C.mintDeep}" stroke-width="5"/>` +
      `<path d="M${x + 75} ${y + 120} q-22 -4 -26 -20 q20 0 26 20 M${x + 75} ${y + 110} q22 -4 26 -20 q-20 0 -26 20" fill="${C.mint}" stroke="${C.outline}" stroke-width="2.5"/>` +
      [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${x + 75}" cy="${y + 62}" rx="10" ry="18" fill="${C.pink}" stroke="${C.outline}" stroke-width="2.5" transform="rotate(${a} ${x + 75} ${y + 76})"/>`).join('') +
      `<circle cx="${x + 75}" cy="${y + 76}" r="10" fill="${C.yellow}" stroke="${C.outline}" stroke-width="2.5"/>`,
  )
}

const armchair = () =>
  svg(
    170,
    160,
    `<rect x="22" y="14" width="126" height="100" rx="40" fill="${C.pink}" ${o()}/>` +
      `<path d="M50 40 q35 -16 70 0" fill="none" stroke="#fbc6d4" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="30" y="82" width="110" height="46" rx="16" fill="#f9bccb" ${o()}/>` +
      `<rect x="6" y="60" width="38" height="76" rx="19" fill="${C.pinkDeep}" ${o()}/>` +
      `<rect x="126" y="60" width="38" height="76" rx="19" fill="${C.pinkDeep}" ${o()}/>` +
      `<rect x="26" y="134" width="12" height="22" rx="4" fill="${C.woodDeep}" ${o()}/>` +
      `<rect x="132" y="134" width="12" height="22" rx="4" fill="${C.woodDeep}" ${o()}/>` +
      `<circle cx="85" cy="104" r="7" fill="${C.cream}" ${o(2.5)}/>`,
  )

const lampFloor = () =>
  svg(
    90,
    250,
    `<ellipse cx="45" cy="240" rx="30" ry="8" fill="${C.woodDark}" ${o()}/>` +
      `<rect x="41" y="80" width="8" height="160" rx="4" fill="${C.woodDeep}" ${o(3)}/>` +
      `<path d="M14 84 L26 20 H64 L76 84 Z" fill="${C.yellow}" ${o()}/>` +
      `<path d="M14 84 q8 8 15 0 q8 8 16 0 q8 8 16 0 q8 8 15 0" fill="${C.cream}" ${o(2.5)}/>` +
      `<circle cx="45" cy="60" r="4" fill="${C.pink}"/>`,
  )

const tableTea = () =>
  svg(
    170,
    130,
    `<path d="M40 74 L28 126 M130 74 L142 126 M85 78 V128" ${o(6)}/>` +
      `<path d="M40 74 L28 126 M130 74 L142 126 M85 78 V128" stroke="${C.woodDark}" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="85" cy="72" rx="78" ry="16" fill="${C.woodDark}" ${o()}/>` +
      `<ellipse cx="85" cy="68" rx="70" ry="12" fill="${C.cream}" ${o(2.5)}/>` +
      `<path d="M60 64 q0 -32 26 -32 q26 0 26 32 z" fill="${C.mint}" ${o()}/>` +
      `<path d="M112 50 q16 -2 16 -14" fill="none" ${o()}/><path d="M60 50 q-12 0 -12 10 q0 6 10 6" fill="none" ${o()}/>` +
      `<circle cx="86" cy="30" r="5" fill="${C.pink}" ${o(2.5)}/>` +
      `<path d="M76 50 l10 9 l10 -9 c3 -5 -4 -9 -10 -3 c-6 -6 -13 -2 -10 3z" fill="${C.pink}"/>` +
      `<path d="M130 64 h22 v-14 h-22 z" fill="${C.cream}" ${o(2.5)}/><path d="M152 54 q8 0 8 5 q0 5 -8 4" fill="none" ${o(2.5)}/>`,
  )

const bookshelf = () => {
  const books = (y: number, seed: number) =>
    [C.pink, C.mint, C.lavender, C.yellow, C.peach, C.pinkDeep]
      .map((c, i) => {
        const h = 40 + ((i * 7 + seed) % 14)
        return `<rect x="${22 + i * 19}" y="${y - h}" width="16" height="${h}" rx="3" fill="${c}" ${o(2.5)}/>`
      })
      .join('')
  return svg(
    160,
    250,
    `<rect x="8" y="8" width="144" height="238" rx="12" fill="${C.woodDark}" ${o()}/>` +
      `<rect x="18" y="20" width="124" height="216" rx="6" fill="#c99b72"/>` +
      `<path d="M18 92 H142 M18 166 H142" ${o(4)}/>` +
      books(90, 1) +
      books(164, 5) +
      `<path d="M30 234 v-28 h28 v28" fill="${C.pink}" ${o(2.5)}/><circle cx="110" cy="214" r="16" fill="${C.mint}" ${o(2.5)}/>` +
      `<path d="M104 214 l6 6 l8 -10" fill="none" stroke="${C.cream}" stroke-width="3" stroke-linecap="round"/>`,
  )
}

const plantSmall = () =>
  svg(
    80,
    110,
    `<path d="M40 60 q-30 -10 -30 -40 q22 4 30 40" fill="${C.mint}" ${o(3)}/>` +
      `<path d="M40 60 q30 -12 30 -44 q-24 6 -30 44" fill="${C.mintDeep}" ${o(3)}/>` +
      `<path d="M40 62 q-4 -30 4 -54 q10 26 -4 54" fill="${C.mint}" ${o(3)}/>` +
      `<path d="M16 62 h48 l-6 44 h-36 z" fill="${C.lavender}" ${o()}/>` +
      `<path d="M20 76 h40" stroke="${C.cream}" stroke-width="4"/>`,
  )

const rugHeart = () =>
  svg(
    300,
    170,
    `<path d="M150 158 C40 110 6 70 30 34 C54 0 120 8 150 46 C180 8 246 0 270 34 C294 70 260 110 150 158 Z" fill="${C.cream}" ${o(3)}/>` +
      `<path d="M150 140 C58 100 30 70 46 44 C64 18 118 24 150 58 C182 24 236 18 254 44 C270 70 242 100 150 140 Z" fill="#f9c0cf" stroke="${C.pinkDeep}" stroke-width="3" stroke-dasharray="3 10" stroke-linecap="round"/>`,
  )

const clockWall = () =>
  svg(
    110,
    140,
    `<path d="M22 40 L16 8 L42 24 Z M88 40 L94 8 L68 24 Z" fill="${C.lavender}" ${o()}/>` +
      `<circle cx="55" cy="62" r="40" fill="${C.lavender}" ${o()}/>` +
      `<circle cx="55" cy="62" r="30" fill="${C.cream}" ${o(2.5)}/>` +
      [0, 90, 180, 270].map((a) => `<circle cx="55" cy="38" r="2.6" fill="${C.outline}" transform="rotate(${a} 55 62)"/>`).join('') +
      `<path d="M55 62 V44 M55 62 L68 68" ${o(3)}/>` +
      `<path d="M55 102 q0 16 12 30" fill="none" ${o(3)}/><circle cx="68" cy="132" r="6" fill="${C.pink}" ${o(2.5)}/>`,
  )

const paintingCat = () =>
  svg(
    150,
    130,
    `<rect x="5" y="5" width="140" height="120" rx="14" fill="${C.pink}" ${o()}/>` +
      `<rect x="17" y="17" width="116" height="96" rx="8" fill="${C.sky}" ${o(2.5)}/>` +
      `<path d="M17 92 q58 -18 116 0 v21 h-116 z" fill="${C.mint}"/>` +
      `<path d="M58 72 l-4 -16 l12 8 z M92 72 l4 -16 l-12 8 z" fill="${C.cream}" ${o(2.5)}/>` +
      `<ellipse cx="75" cy="80" rx="22" ry="18" fill="${C.cream}" ${o(2.5)}/>` +
      `<path d="M67 80 h0.1 M83 80 h0.1" ${o(5)}/><path d="M72 88 q3 3 6 0" fill="none" ${o(2)}/>` +
      `<circle cx="112" cy="38" r="10" fill="${C.yellow}"/>`,
  )

const cushionStack = () =>
  svg(
    130,
    90,
    `<rect x="6" y="52" width="118" height="34" rx="16" fill="${C.lavender}" ${o()}/>` +
      `<rect x="16" y="26" width="98" height="32" rx="15" fill="${C.mint}" ${o()}/>` +
      `<rect x="30" y="4" width="70" height="28" rx="13" fill="${C.pink}" ${o()}/>` +
      `<path d="M58 14 l7 6 l7 -6 c2 -4 -3 -7 -7 -3 c-4 -4 -9 -1 -7 3z" fill="${C.cream}"/>`,
  )

const catTower = () =>
  svg(
    150,
    270,
    `<rect x="10" y="246" width="130" height="20" rx="8" fill="${C.beige}" ${o()}/>` +
      `<rect x="62" y="70" width="26" height="178" rx="6" fill="#e7cfa6" ${o()}/>` +
      Array.from({ length: 8 }, (_, i) => `<path d="M62 ${88 + i * 20} l26 -8" stroke="#c9a77a" stroke-width="3"/>`).join('') +
      `<rect x="20" y="150" width="70" height="16" rx="6" fill="${C.pink}" ${o()}/>` +
      `<rect x="14" y="50" width="122" height="26" rx="10" fill="${C.lavender}" ${o()}/>` +
      `<path d="M30 50 q45 -54 90 0" fill="${C.lavender}" ${o()}/>` +
      `<ellipse cx="75" cy="44" rx="22" ry="14" fill="#8f73c9" opacity="0.5"/>` +
      `<path d="M112 76 v38" ${o(2.5)}/><circle cx="112" cy="122" r="9" fill="${C.yellow}" ${o(2.5)}/>`,
  )

// ===================== ĐỒ VƯỜN =====================

const fenceWhite = () =>
  svg(
    160,
    90,
    `<rect x="4" y="38" width="152" height="12" rx="4" fill="${C.white}" ${o(3)}/>` +
      `<rect x="4" y="64" width="152" height="12" rx="4" fill="${C.white}" ${o(3)}/>` +
      [12, 48, 84, 120]
        .map((x) => `<path d="M${x} 88 V18 L${x + 14} 6 L${x + 28} 18 V88 Z" fill="${C.white}" ${o(3)}/>`)
        .join(''),
  )

const lampGarden = () =>
  svg(
    60,
    170,
    `<rect x="26" y="50" width="8" height="114" rx="3" fill="#8b9fa8" ${o(3)}/>` +
      `<ellipse cx="30" cy="164" rx="16" ry="5" fill="#8b9fa8" ${o(3)}/>` +
      `<path d="M12 52 h36 l-6 -34 h-24 z" fill="#fff4c4" ${o()}/>` +
      `<path d="M8 20 h44 l-22 -16 z" fill="${C.mintDeep}" ${o()}/>` +
      `<circle cx="30" cy="36" r="7" fill="${C.yellow}"/>`,
  )

const benchWood = () =>
  svg(
    220,
    120,
    `<rect x="10" y="12" width="200" height="16" rx="6" fill="${C.wood}" ${o()}/>` +
      `<rect x="10" y="34" width="200" height="16" rx="6" fill="${C.wood}" ${o()}/>` +
      `<rect x="4" y="64" width="212" height="18" rx="6" fill="${C.woodDark}" ${o()}/>` +
      `<path d="M30 50 v66 M190 50 v66 M30 28 v-22 M190 28 v-22" ${o(7)}/>` +
      `<path d="M30 50 v66 M190 50 v66" stroke="${C.woodDeep}" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="80" y="44" width="60" height="26" rx="12" fill="${C.pink}" ${o(3)}/>`,
  )

const birdbath = () =>
  svg(
    120,
    140,
    `<path d="M44 136 h32 l-6 -16 h-20 z" fill="#d9d3e8" ${o(3)}/>` +
      `<path d="M50 120 q-4 -40 4 -64 h12 q8 24 4 64 z" fill="#e9e4f3" ${o(3)}/>` +
      `<path d="M8 50 q52 30 104 0 z" fill="#e9e4f3" ${o()}/>` +
      `<ellipse cx="60" cy="50" rx="52" ry="10" fill="#bfe3f2" ${o()}/>` +
      `<path d="M40 48 q8 -4 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  )

const flowerpotBig = () =>
  svg(
    100,
    110,
    [
      [30, 34, C.pink],
      [50, 22, C.yellow],
      [70, 34, C.lavenderDeep],
      [42, 46, C.white],
      [60, 44, C.pinkDeep],
    ]
      .map(
        ([x, y, c]) =>
          [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${(y as number) - 6}" r="5.5" fill="${c}" stroke="${C.outline}" stroke-width="1.6" transform="rotate(${a} ${x} ${y})"/>`).join('') +
          `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.yellow}"/>`,
      )
      .join('') +
      `<path d="M14 60 h72 l-10 46 h-52 z" fill="#f2b38f" ${o()}/>` +
      `<rect x="10" y="54" width="80" height="14" rx="6" fill="#e99a76" ${o()}/>`,
  )

const mushroomLamp = () =>
  svg(
    90,
    100,
    `<path d="M34 96 q-4 -26 4 -46 h14 q8 20 4 46 z" fill="${C.cream}" ${o()}/>` +
      `<path d="M6 54 q0 -48 39 -48 q39 0 39 48 z" fill="#f48fb1" ${o()}/>` +
      `<circle cx="28" cy="30" r="7" fill="${C.cream}"/><circle cx="56" cy="22" r="5" fill="${C.cream}"/><circle cx="64" cy="42" r="6" fill="${C.cream}"/>` +
      `<path d="M40 74 h0.1 M50 74 h0.1" ${o(4)}/><path d="M42 82 q3 3 6 0" fill="none" ${o(2)}/>`,
  )

// ===================== CÂY TRỒNG =====================

/** Biểu tượng nông sản trong khung 64 × 64 (chỉ phần thân, chưa bọc svg). */
function cropIconBody(id: string): string {
  switch (id) {
    case 'tulip':
      return (
        `<path d="M32 60 V34" ${o(4)}/><path d="M32 60 V34" stroke="${C.mintDeep}" stroke-width="2"/>` +
        `<path d="M32 52 q-16 -2 -18 -16 q14 2 18 16" fill="${C.mint}" ${o(2.5)}/>` +
        `<path d="M18 14 l7 8 l7 -12 l7 12 l7 -8 v16 q0 12 -14 12 q-14 0 -14 -12 z" fill="#f48fb1" ${o(3)}/>`
      )
    case 'daisy':
      return (
        `<path d="M32 62 V38" ${o(4)}/><path d="M32 62 V38" stroke="${C.mintDeep}" stroke-width="2"/>` +
        Array.from({ length: 8 }, (_, i) => `<ellipse cx="32" cy="12" rx="5" ry="10" fill="#fff" ${o(2)} transform="rotate(${i * 45} 32 24)"/>`).join('') +
        `<circle cx="32" cy="24" r="7" fill="${C.yellow}" ${o(2.5)}/>`
      )
    case 'sunflower':
      return (
        `<path d="M32 62 V40" ${o(4)}/><path d="M32 62 V40" stroke="${C.mintDeep}" stroke-width="2"/>` +
        Array.from({ length: 12 }, (_, i) => `<ellipse cx="32" cy="7" rx="4.5" ry="9" fill="#fcd34d" ${o(1.8)} transform="rotate(${i * 30} 32 24)"/>`).join('') +
        `<circle cx="32" cy="24" r="10" fill="#a0673f" ${o(2.5)}/>` +
        `<circle cx="29" cy="21" r="1.5" fill="#6d4228"/><circle cx="35" cy="25" r="1.5" fill="#6d4228"/><circle cx="30" cy="28" r="1.5" fill="#6d4228"/>`
      )
    case 'carrot':
      return (
        `<path d="M32 22 q-10 -12 -6 -20 q6 6 6 20 q0 -14 8 -20 q2 10 -8 20" fill="${C.mintDeep}" ${o(2.5)}/>` +
        `<path d="M20 24 q12 -6 24 0 l-10 36 q-2 4 -4 0 z" fill="#f59e5b" ${o(3)}/>` +
        `<path d="M24 34 l6 1 M28 44 l5 1 M36 30 l-5 1" stroke="#d9783a" stroke-width="2" stroke-linecap="round"/>`
      )
    case 'tomato':
      return (
        `<circle cx="32" cy="38" r="20" fill="#f27474" ${o(3)}/>` +
        `<path d="M22 32 q4 -6 10 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>` +
        `<path d="M32 20 l-10 -2 l6 -4 l-2 -6 l6 4 l6 -4 l-2 6 l6 4 l-10 2 z" fill="${C.mintDeep}" ${o(2)}/>`
      )
    case 'strawberry':
      return (
        `<path d="M32 60 C16 52 10 36 14 26 Q32 18 50 26 C54 36 48 52 32 60 Z" fill="#f06b85" ${o(3)}/>` +
        [
          [24, 32],
          [32, 30],
          [40, 32],
          [28, 40],
          [36, 40],
          [32, 49],
        ]
          .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="${C.yellow}"/>`)
          .join('') +
        `<path d="M18 24 l8 -8 l6 6 l6 -6 l8 8 q-14 4 -28 0z" fill="${C.mintDeep}" ${o(2.5)}/>`
      )
    default:
      return `<circle cx="32" cy="32" r="16" fill="${C.pink}"/>`
  }
}

const cropIcon = (id: string) => svg(64, 64, cropIconBody(id))

const seedPacket = (cropId: string) =>
  svg(
    64,
    76,
    `<path d="M8 10 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 v60 q0 4 -4 4 h-40 q-4 0 -4 -4 z" fill="${C.cream}" ${o(3)}/>` +
      `<rect x="8" y="54" width="48" height="12" fill="${ITEMS[cropId] && isCrop(ITEMS[cropId]) ? (ITEMS[cropId] as CropItem).color : C.pink}" opacity="0.7"/>` +
      `<g transform="translate(13 12) scale(0.6)">${cropIconBody(cropId)}</g>` +
      `<circle cx="20" cy="60" r="2" fill="${C.outline}"/><circle cx="32" cy="61" r="2" fill="${C.outline}"/><circle cx="44" cy="60" r="2" fill="${C.outline}"/>`,
  )

/** Cây trên ô đất qua từng giai đoạn. Khung 120 × 130, gốc cây ở đáy giữa. */
const PLANT_W = 120
const PLANT_H = 130

function plantStage(crop: CropItem, stage: number): string {
  const base = PLANT_H - 6
  const cx = PLANT_W / 2
  if (stage === 0) {
    return svg(
      PLANT_W,
      PLANT_H,
      `<ellipse cx="${cx}" cy="${base - 4}" rx="26" ry="9" fill="#a8774f" ${o(2.5)}/>` +
        `<ellipse cx="${cx - 10}" cy="${base - 8}" rx="3" ry="2" fill="#f3e3cc"/><ellipse cx="${cx + 2}" cy="${base - 10}" rx="3" ry="2" fill="#f3e3cc"/><ellipse cx="${cx + 12}" cy="${base - 6}" rx="3" ry="2" fill="#f3e3cc"/>`,
    )
  }
  const leaf = (x: number, y: number, rot: number, len: number, color: string = C.mint) =>
    `<path d="M0 0 Q${len * 0.5} ${-len * 0.45} ${len} 0 Q${len * 0.5} ${len * 0.35} 0 0 Z" fill="${color}" ${o(2.5)} transform="translate(${x} ${y}) rotate(${rot})"/>`
  if (stage === 1) {
    return svg(
      PLANT_W,
      PLANT_H,
      `<path d="M${cx} ${base} V${base - 26}" ${o(4)}/><path d="M${cx} ${base} V${base - 26}" stroke="${C.mintDeep}" stroke-width="2"/>` +
        leaf(cx, base - 24, -150, 24) +
        leaf(cx, base - 24, -30, 24, C.mintDeep),
    )
  }
  const height = crop.kind === 'flower' ? (crop.id === 'sunflower' ? 86 : 64) : 40
  const stem =
    `<path d="M${cx} ${base} V${base - height}" ${o(5)}/><path d="M${cx} ${base} V${base - height}" stroke="${C.mintDeep}" stroke-width="2.5"/>` +
    leaf(cx, base - 10, -160, 34) +
    leaf(cx, base - 14, -20, 34, C.mintDeep) +
    leaf(cx, base - height * 0.55, -145, 28, C.mintDeep) +
    leaf(cx, base - height * 0.6, -35, 28)
  if (stage === 2) {
    const bud =
      crop.kind === 'flower'
        ? `<ellipse cx="${cx}" cy="${base - height - 8}" rx="9" ry="13" fill="${crop.color}" ${o(2.5)}/><path d="M${cx - 9} ${base - height - 2} q9 8 18 0" fill="${C.mint}" ${o(2.5)}/>`
        : `<circle cx="${cx - 12}" cy="${base - 30}" r="4" fill="#fff" ${o(1.5)}/><circle cx="${cx + 14}" cy="${base - 26}" r="4" fill="#fff" ${o(1.5)}/>`
    return svg(PLANT_W, PLANT_H, stem + bud)
  }
  // Giai đoạn 3: chín, thu hoạch được.
  const icon = (x: number, y: number, s: number) => `<g transform="translate(${x - 32 * s} ${y - 32 * s}) scale(${s})">${cropIconBody(crop.id)}</g>`
  let fruit: string
  if (crop.kind === 'flower') {
    // Chỉ lấy phần bông (nửa trên biểu tượng), đặt lên đỉnh thân.
    const s = crop.id === 'sunflower' ? 1.25 : 1.05
    fruit = `<g transform="translate(${cx - 32 * s} ${base - height - 24 * s}) scale(${s})"><svg width="64" height="40" viewBox="0 0 64 40" overflow="hidden">${cropIconBody(crop.id)}</svg></g>`
  } else if (crop.id === 'carrot') {
    fruit = icon(cx - 18, base - 4, 0.55) + icon(cx + 18, base - 2, 0.55)
  } else {
    fruit = icon(cx - 20, base - 26, 0.5) + icon(cx + 20, base - 30, 0.5) + icon(cx, base - 46, 0.5)
  }
  return svg(PLANT_W, PLANT_H, stem + fruit)
}

const plot = (wet: boolean) =>
  svg(
    170,
    84,
    `<rect x="4" y="8" width="162" height="72" rx="26" fill="${C.woodDark}" ${o()}/>` +
      `<rect x="14" y="16" width="142" height="56" rx="20" fill="${wet ? '#8a5b3c' : '#b98a63'}"/>` +
      Array.from({ length: 4 }, (_, i) => `<path d="M${30 + i * 36} 34 q8 -5 16 0" fill="none" stroke="${wet ? '#74492e' : '#a57552'}" stroke-width="3" stroke-linecap="round"/>`).join('') +
      (wet ? `<circle cx="48" cy="56" r="3" fill="#bfe3f2"/><circle cx="118" cy="50" r="2.5" fill="#bfe3f2"/>` : ''),
  )

// ===================== SINH VẬT & BIỂU TƯỢNG =====================

const butterfly = (color: string, accent: string) =>
  svg(
    44,
    36,
    `<path d="M22 18 C10 -2 -2 6 6 18 C-2 30 12 36 22 20 Z" fill="${color}" ${o(2)}/>` +
      `<path d="M22 18 C34 -2 46 6 38 18 C46 30 32 36 22 20 Z" fill="${color}" ${o(2)}/>` +
      `<circle cx="11" cy="14" r="3" fill="${accent}"/><circle cx="33" cy="14" r="3" fill="${accent}"/>` +
      `<ellipse cx="22" cy="19" rx="2.5" ry="9" fill="${C.outline}"/>` +
      `<path d="M21 10 q-4 -6 -6 -6 M23 10 q4 -6 6 -6" fill="none" ${o(1.6)}/>`,
  )

const rainbowButterfly = () =>
  svg(
    44,
    36,
    `<defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9bccb"/><stop offset="0.35" stop-color="#fde7a0"/><stop offset="0.65" stop-color="#bfe6d3"/><stop offset="1" stop-color="#d9cdf2"/></linearGradient></defs>` +
      `<path d="M22 18 C10 -2 -2 6 6 18 C-2 30 12 36 22 20 Z" fill="url(#rb)" ${o(2)}/>` +
      `<path d="M22 18 C34 -2 46 6 38 18 C46 30 32 36 22 20 Z" fill="url(#rb)" ${o(2)}/>` +
      `<circle cx="11" cy="14" r="2.5" fill="#fff"/><circle cx="33" cy="14" r="2.5" fill="#fff"/>` +
      `<ellipse cx="22" cy="19" rx="2.5" ry="9" fill="${C.outline}"/>` +
      `<path d="M21 10 q-4 -6 -6 -6 M23 10 q4 -6 6 -6" fill="none" ${o(1.6)}/>`,
  )

const bird = () =>
  svg(
    48,
    40,
    `<path d="M8 22 q-6 -2 -6 6 q6 2 10 -2" fill="#9fd0ea" ${o(2.2)}/>` +
      `<ellipse cx="24" cy="24" rx="15" ry="12" fill="#bfe3f2" ${o(2.5)}/>` +
      `<circle cx="34" cy="14" r="9" fill="#bfe3f2" ${o(2.5)}/>` +
      `<path d="M42 14 l6 2 l-6 3 z" fill="${C.yellow}" ${o(1.8)}/>` +
      `<circle cx="36" cy="12" r="1.8" fill="${C.outline}"/>` +
      `<path d="M18 22 q6 8 14 2" fill="#9fd0ea" ${o(2)}/>` +
      `<path d="M20 35 v4 M28 35 v4" ${o(2)}/>` +
      `<ellipse cx="38" cy="18" rx="3" ry="1.8" fill="${C.blush}"/>`,
  )

const droplet = () => svg(24, 30, `<path d="M12 2 Q22 16 22 20 a10 10 0 0 1 -20 0 Q2 16 12 2 Z" fill="#9fd0ea" ${o(2)}/><circle cx="8" cy="19" r="2.5" fill="#fff"/>`)

const bubbleIcon = (inner: string) =>
  svg(
    46,
    50,
    `<path d="M23 48 l-6 -9 h-9 q-6 0 -6 -6 v-25 q0 -6 6 -6 h30 q6 0 6 6 v25 q0 6 -6 6 h-9 z" fill="#fff" ${o(2.5)}/>` + inner,
  )

const waterIcon = () => bubbleIcon(`<path d="M23 8 Q31 20 31 24 a8 8 0 0 1 -16 0 Q15 20 23 8 Z" fill="#9fd0ea" ${o(2)}/>`)
const readyIcon = () =>
  bubbleIcon(`<path d="M23 7 Q25 18 35 20 Q25 22 23 33 Q21 22 11 20 Q21 18 23 7 Z" fill="${C.yellow}" stroke="#e2b85a" stroke-width="2" stroke-linejoin="round"/>`)

// ===================== KHU VƯỜN =====================

export const GARDEN_GROUND_TOP = 380

function gardenBackground(): string {
  const W = 1280
  const H = 720
  const g = GARDEN_GROUND_TOP
  const tuft = (x: number, y: number) => `<path d="M${x} ${y} q-2 -10 -6 -14 M${x} ${y} q0 -12 2 -16 M${x} ${y} q3 -8 8 -12" fill="none" stroke="#a6d68f" stroke-width="3" stroke-linecap="round"/>`
  const tinyFlower = (x: number, y: number, c: string) =>
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - 4}" r="3.2" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="2" fill="${C.yellow}"/>`
  // Vị trí ngẫu nhiên nhưng cố định (để hình luôn giống nhau).
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const decor: string[] = []
  for (let i = 0; i < 40; i++) decor.push(tuft(130 + rnd() * 1120, g + 30 + rnd() * (H - g - 40)))
  const fc = [C.pink, '#fff', C.lavenderDeep, C.yellow]
  for (let i = 0; i < 26; i++) decor.push(tinyFlower(130 + rnd() * 1120, g + 30 + rnd() * (H - g - 40), fc[i % 4]))
  const tree = (x: number, y: number, s: number, c: string) =>
    `<rect x="${x - 8 * s}" y="${y - 10}" width="${16 * s}" height="${60 * s}" rx="6" fill="${C.woodDeep}" ${o()}/>` +
    `<circle cx="${x}" cy="${y - 40 * s}" r="${46 * s}" fill="${c}" ${o()}/>` +
    `<circle cx="${x - 30 * s}" cy="${y - 14 * s}" r="${30 * s}" fill="${c}" ${o()}/>` +
    `<circle cx="${x + 32 * s}" cy="${y - 16 * s}" r="${30 * s}" fill="${c}" ${o()}/>` +
    `<circle cx="${x - 14 * s}" cy="${y - 52 * s}" r="${5 * s}" fill="${C.pink}"/><circle cx="${x + 18 * s}" cy="${y - 30 * s}" r="${5 * s}" fill="${C.pink}"/>`
  const picket = Array.from({ length: 36 }, (_, i) => {
    const x = 150 + i * 32
    return `<path d="M${x} ${g + 4} V${g - 52} l12 -12 l12 12 V${g + 4} Z" fill="${C.white}" stroke="${C.outlineSoft}" stroke-width="2.5" stroke-linejoin="round"/>`
  }).join('')
  return svg(
    W,
    H,
    `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf7"/><stop offset="0.75" stop-color="#fde9dc"/></linearGradient></defs>` +
      `<rect width="${W}" height="${g}" fill="url(#gsky)"/>` +
      `<circle cx="1110" cy="90" r="44" fill="${C.yellow}" opacity="0.9"/>` +
      `<g fill="#fff"><ellipse cx="300" cy="90" rx="60" ry="22"/><ellipse cx="340" cy="74" rx="40" ry="24"/><ellipse cx="820" cy="130" rx="54" ry="18"/><ellipse cx="850" cy="118" rx="30" ry="18"/></g>` +
      `<path d="M0 ${g - 70} Q200 ${g - 170} 420 ${g - 80} T860 ${g - 90} T1280 ${g - 110} V${g} H0 Z" fill="#d6efd9"/>` +
      `<path d="M0 ${g - 30} Q260 ${g - 110} 560 ${g - 40} T1280 ${g - 50} V${g} H0 Z" fill="#c4e8c9"/>` +
      tree(260, g - 40, 1, '#a9dcb4') +
      tree(760, g - 46, 0.85, '#b7e3c1') +
      tree(1180, g - 40, 1.1, '#a9dcb4') +
      picket +
      `<path d="M140 ${g - 30} H1280" stroke="${C.outlineSoft}" stroke-width="3"/>` +
      `<rect y="${g}" width="${W}" height="${H - g}" fill="#d4efc4"/>` +
      `<path d="M0 ${g} H${W}" stroke="#b5dea3" stroke-width="6"/>` +
      // Lối đi bằng đá
      [
        [150, 520],
        [240, 560],
        [340, 600],
        [200, 640],
      ]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="14" fill="#efe7da" stroke="#cbbfa8" stroke-width="3"/>`)
        .join('') +
      decor.join('') +
      // Tường nhà và cửa ra vào bên trái
      `<rect x="-10" y="90" width="130" height="${g + 30 - 90}" fill="${C.pinkPale}" ${o(4)}/>` +
      `<path d="M-10 90 L60 40 L140 90 Z" fill="${C.pinkDeep}" ${o(4)}/>` +
      `<rect x="20" y="230" width="78" height="${g + 26 - 230}" rx="30" fill="${C.cream}" ${o(4)}/>` +
      `<path d="M59 262 l-10 -10 c-5 -6 3 -13 10 -7 c7 -6 15 1 10 7 z" fill="${C.pink}"/>` +
      `<circle cx="84" cy="320" r="5" fill="${C.yellow}" ${o(2.5)}/>` +
      `<rect x="12" y="${g + 22}" width="94" height="14" rx="6" fill="${C.pink}" ${o(3)}/>`,
  )
}

// ===================== TỔNG HỢP =====================

const PLACEABLE_ART: Record<string, () => string> = {
  sofa_mint: sofa,
  plant_monstera: monstera,
  rug_lavender: rugLavender,
  shelf_books: shelfBooks,
  painting_flower: paintingFlower,
  armchair_pink: armchair,
  lamp_floor: lampFloor,
  table_tea: tableTea,
  bookshelf_tall: bookshelf,
  plant_small: plantSmall,
  rug_heart: rugHeart,
  clock_wall: clockWall,
  painting_cat: paintingCat,
  cushion_stack: cushionStack,
  cat_tower: catTower,
  fence_white: fenceWhite,
  lamp_garden: lampGarden,
  bench_wood: benchWood,
  birdbath: birdbath,
  flowerpot_big: flowerpotBig,
  mushroom_lamp: mushroomLamp,
  bouquet_pink: () => bouquetArt('pink'),
  bouquet_mint: () => bouquetArt('mint'),
  bouquet_lavender: () => bouquetArt('lavender'),
}

export const plantTextureKey = (cropId: string, stage: number) =>
  stage === 0 ? 'plant_seed' : stage === 1 ? 'plant_sprout' : `plant_${cropId}_${stage}`

/** Texture cho Phaser: đồ đặt được, cây trồng, ô đất, sinh vật, khu vườn. */
export function gameItemTextures(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [id, fn] of Object.entries(PLACEABLE_ART)) out[`item_${id}`] = fn()
  const crops = itemsOf('crop').filter(isCrop)
  const anyCrop = crops[0]
  out.plant_seed = plantStage(anyCrop, 0)
  out.plant_sprout = plantStage(anyCrop, 1)
  for (const c of crops) {
    out[plantTextureKey(c.id, 2)] = plantStage(c, 2)
    out[plantTextureKey(c.id, 3)] = plantStage(c, 3)
    out[`crop_${c.id}`] = cropIcon(c.id)
  }
  out.plot_dry = plot(false)
  out.plot_wet = plot(true)
  out.butterfly_pink = butterfly('#fbc6d4', C.pinkDeep)
  out.butterfly_lav = butterfly('#dcd0f5', C.yellow)
  out.butterfly_yellow = butterfly('#fde7a0', C.pink)
  out.butterfly_blue = butterfly('#9fd0ea', '#ffffff')
  out.butterfly_rainbow = rainbowButterfly()
  out.kitchen_bg = kitchenBackground()
  out.raindrop = RAINDROP_SVG
  out.cloud = CLOUD_SVG
  out.bird = bird()
  out.droplet = droplet()
  out.icon_water = waterIcon()
  out.icon_ready = readyIcon()
  out.garden_bg = gardenBackground()
  return out
}

/** Hình bướm theo texture, dùng cho sổ tay trong giao diện. */
export function butterflySvg(texture: string): string {
  switch (texture) {
    case 'butterfly_lav':
      return butterfly('#dcd0f5', C.yellow)
    case 'butterfly_yellow':
      return butterfly('#fde7a0', C.pink)
    case 'butterfly_blue':
      return butterfly('#9fd0ea', '#ffffff')
    case 'butterfly_rainbow':
      return rainbowButterfly()
    default:
      return butterfly('#fbc6d4', C.pinkDeep)
  }
}

const thumbCache = new Map<string, string>()

/** Ảnh thu nhỏ (SVG) của một vật phẩm cho giao diện React. */
export function itemThumbSvg(id: string): string {
  const cached = thumbCache.get(id)
  if (cached) return cached
  const item = ITEMS[id]
  let markup = svg(64, 64, `<circle cx="32" cy="32" r="20" fill="${C.pink}"/>`)
  if (item) {
    switch (item.category) {
      case 'crop':
        markup = cropIcon(id)
        break
      case 'seed':
        markup = seedPacket(item.crop)
        break
      case 'furniture':
      case 'garden':
        markup = PLACEABLE_ART[id]?.() ?? markup
        break
      case 'wallpaper':
        markup = wallpaperSvg(id, 140, 100)
        break
      case 'floor':
        markup = floorSvg(id, 140, 100)
        break
      case 'ingredient':
      case 'fish':
      case 'dish':
        markup = goodsArt(id) ?? markup
        break
      case 'hat':
        markup = catPortrait({ hat: id, neck: null })
        break
      case 'neck':
        markup = catPortrait({ hat: null, neck: id })
        break
    }
  }
  thumbCache.set(id, markup)
  return markup
}
