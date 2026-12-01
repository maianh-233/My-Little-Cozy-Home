import { C, svg } from './palette'

export const ROOM_W = 1280
export const ROOM_H = 720
/** Mép trên của sàn nhà. */
export const FLOOR_TOP = 470

const o = `stroke="${C.outline}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`

function wall(): string {
  return (
    `<defs>` +
    `<pattern id="wp" width="64" height="64" patternUnits="userSpaceOnUse">` +
    `<rect width="64" height="64" fill="${C.pinkPale}"/>` +
    `<rect x="28" width="8" height="64" fill="#fdeef2"/>` +
    `<path d="M12 14 c-3 -4 -9 -1 -6 4 l6 6 l6 -6 c3 -5 -3 -8 -6 -4z" fill="#f6c7d4"/>` +
    `<circle cx="48" cy="46" r="3" fill="#f6c7d4"/>` +
    `</pattern>` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.peach}"/>` +
    `</linearGradient>` +
    `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#fff7d6" stop-opacity="0.55"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="${ROOM_W}" height="${FLOOR_TOP}" fill="url(#wp)"/>` +
    // Ốp gỗ chân tường
    `<rect y="370" width="${ROOM_W}" height="${FLOOR_TOP - 370}" fill="${C.cream}"/>` +
    Array.from({ length: 16 }, (_, i) => `<rect x="${i * 80 + 12}" y="384" width="56" height="72" rx="8" fill="none" stroke="#f0dcc4" stroke-width="3"/>`).join('') +
    `<rect y="362" width="${ROOM_W}" height="12" fill="${C.woodDark}"/>` +
    `<rect y="${FLOOR_TOP - 12}" width="${ROOM_W}" height="16" fill="${C.woodDeep}"/>`
  )
}

function floor(): string {
  const planks: string[] = []
  for (let row = 0, y = FLOOR_TOP + 4; y < ROOM_H; row++, y += 44) {
    planks.push(`<path d="M0 ${y} H${ROOM_W}" stroke="${C.woodDark}" stroke-width="3"/>`)
    for (let x = (row % 2) * 110 + 60; x < ROOM_W; x += 220) {
      planks.push(`<path d="M${x} ${y} V${y + 44}" stroke="${C.woodDark}" stroke-width="3"/>`)
    }
  }
  return `<rect y="${FLOOR_TOP}" width="${ROOM_W}" height="${ROOM_H - FLOOR_TOP}" fill="${C.wood}"/>` + planks.join('')
}

function windowArt(): string {
  const x = 500
  const y = 70
  const w = 280
  const h = 230
  const blossom = (bx: number, by: number) =>
    `<g transform="translate(${bx} ${by})">` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-6" r="5" fill="#fbcfe0" transform="rotate(${a})"/>`).join('') +
    `<circle r="3" fill="${C.yellow}"/></g>`
  return (
    // Vệt nắng xuống sàn
    `<path d="M${x + 20} ${y + h} L${x + w - 20} ${y + h} L${x + w + 150} ${ROOM_H - 40} L${x - 150} ${ROOM_H - 40} Z" fill="url(#beam)"/>` +
    `<rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" rx="18" fill="${C.cream}" ${o}/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#sky)" ${o}/>` +
    `<circle cx="${x + 210}" cy="${y + 60}" r="26" fill="${C.yellow}" opacity="0.9"/>` +
    `<g fill="#fff"><ellipse cx="${x + 80}" cy="${y + 70}" rx="34" ry="14"/><ellipse cx="${x + 104}" cy="${y + 60}" rx="22" ry="14"/>` +
    `<ellipse cx="${x + 190}" cy="${y + 140}" rx="30" ry="11"/><ellipse cx="${x + 210}" cy="${y + 132}" rx="18" ry="11"/></g>` +
    // Cành hoa ngoài cửa sổ
    `<path d="M${x} ${y + 30} Q${x + 60} ${y + 40} ${x + 110} ${y + 20} M${x + 50} ${y + 36} Q${x + 70} ${y + 60} ${x + 64} ${y + 80}" stroke="#a77b62" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    blossom(x + 30, y + 26) + blossom(x + 74, y + 34) + blossom(x + 108, y + 16) + blossom(x + 62, y + 76) + blossom(x + 90, y + 50) +
    `<path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${C.cream}" stroke-width="10"/>` +
    `<path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" ${o} fill="none"/>` +
    // Bậu cửa và chậu hoa nhỏ
    `<rect x="${x - 30}" y="${y + h + 8}" width="${w + 60}" height="18" rx="8" fill="${C.woodDark}" ${o}/>` +
    `<path d="M${x + 196} ${y + h + 8} l6 -30 h36 l6 30 z" fill="${C.pink}" ${o}/>` +
    `<circle cx="${x + 208}" cy="${y + h - 34}" r="10" fill="${C.lavenderDeep}" ${o}/>` +
    `<circle cx="${x + 230}" cy="${y + h - 40}" r="10" fill="${C.pinkDeep}" ${o}/>` +
    `<circle cx="${x + 220}" cy="${y + h - 54}" r="10" fill="${C.yellow}" ${o}/>` +
    // Rèm cửa
    `<path d="M${x - 70} ${y - 30} H${x + 20} Q${x + 10} ${y + 120} ${x + 30} ${y + h + 10} Q${x - 30} ${y + h + 40} ${x - 70} ${y + h + 20} Z" fill="${C.lavender}" ${o}/>` +
    `<path d="M${x + w + 70} ${y - 30} H${x + w - 20} Q${x + w - 10} ${y + 120} ${x + w - 30} ${y + h + 10} Q${x + w + 30} ${y + h + 40} ${x + w + 70} ${y + h + 20} Z" fill="${C.lavender}" ${o}/>` +
    `<path d="M${x - 40} ${y} Q${x - 46} ${y + 100} ${x - 30} ${y + h} M${x + w + 40} ${y} Q${x + w + 46} ${y + 100} ${x + w + 30} ${y + h}" stroke="${C.lavenderDeep}" stroke-width="3" fill="none"/>` +
    `<rect x="${x - 90}" y="${y - 40}" width="${w + 180}" height="14" rx="7" fill="${C.woodDeep}" ${o}/>` +
    `<circle cx="${x - 90}" cy="${y - 33}" r="11" fill="${C.pink}" ${o}/><circle cx="${x + w + 90}" cy="${y - 33}" r="11" fill="${C.pink}" ${o}/>`
  )
}

function stringLights(): string {
  const colors = [C.pink, C.mint, C.lavender, C.yellow]
  const bulbs: string[] = []
  const curve = (t: number, x0: number, x1: number) => {
    const x = x0 + (x1 - x0) * t
    const y = 22 + Math.sin(t * Math.PI) * 34
    return [x, y]
  }
  for (const [x0, x1] of [[0, 430], [850, 1280]]) {
    bulbs.push(`<path d="M${x0} 22 Q${(x0 + x1) / 2} 90 ${x1} 22" stroke="${C.outlineSoft}" stroke-width="2.5" fill="none"/>`)
    for (let i = 1; i < 8; i++) {
      const [bx, by] = curve(i / 8, x0, x1)
      bulbs.push(`<ellipse cx="${bx}" cy="${by + 12}" rx="8" ry="11" fill="${colors[i % 4]}" stroke="${C.outline}" stroke-width="2.5"/>`)
    }
  }
  return bulbs.join('')
}

function shelf(): string {
  const x = 120
  const y = 200
  return (
    `<rect x="${x}" y="${y}" width="230" height="16" rx="6" fill="${C.woodDark}" ${o}/>` +
    `<path d="M${x + 24} ${y + 16} l10 22 M${x + 206} ${y + 16} l-10 22" ${o}/>` +
    // Sách
    `<rect x="${x + 16}" y="${y - 62}" width="20" height="62" rx="4" fill="${C.mint}" ${o}/>` +
    `<rect x="${x + 38}" y="${y - 54}" width="18" height="54" rx="4" fill="${C.pink}" ${o}/>` +
    `<rect x="${x + 58}" y="${y - 66}" width="20" height="66" rx="4" fill="${C.lavender}" ${o}/>` +
    `<rect x="${x + 82}" y="${y - 50}" width="18" height="50" rx="4" fill="${C.cream}" transform="rotate(14 ${x + 91} ${y})" ${o}/>` +
    // Khung ảnh trái tim
    `<rect x="${x + 120}" y="${y - 60}" width="50" height="60" rx="8" fill="${C.cream}" ${o}/>` +
    `<path d="M${x + 145} ${y - 18} l-12 -12 c-6 -7 4 -16 12 -8 c8 -8 18 1 12 8 z" fill="${C.pink}"/>` +
    // Chậu xương rồng
    `<path d="M${x + 180} ${y} l4 -24 h32 l4 24 z" fill="${C.peach}" ${o}/>` +
    `<rect x="${x + 190}" y="${y - 60}" width="20" height="38" rx="10" fill="${C.mintDeep}" ${o}/>` +
    `<circle cx="${x + 200}" cy="${y - 62}" r="5" fill="${C.pink}"/>`
  )
}

function painting(): string {
  const x = 940
  const y = 120
  return (
    `<rect x="${x}" y="${y}" width="150" height="170" rx="12" fill="${C.woodDark}" ${o}/>` +
    `<rect x="${x + 14}" y="${y + 14}" width="122" height="142" rx="6" fill="${C.cream}" ${o}/>` +
    `<path d="M${x + 75} ${y + 140} V${y + 80}" stroke="${C.mintDeep}" stroke-width="5"/>` +
    `<path d="M${x + 75} ${y + 120} q-22 -4 -26 -20 q20 0 26 20 M${x + 75} ${y + 110} q22 -4 26 -20 q-20 0 -26 20" fill="${C.mint}" stroke="${C.outline}" stroke-width="2.5"/>` +
    [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${x + 75}" cy="${y + 62}" rx="10" ry="18" fill="${C.pink}" stroke="${C.outline}" stroke-width="2.5" transform="rotate(${a} ${x + 75} ${y + 76})"/>`).join('') +
    `<circle cx="${x + 75}" cy="${y + 76}" r="10" fill="${C.yellow}" stroke="${C.outline}" stroke-width="2.5"/>`
  )
}

function sofa(): string {
  const x = 860
  const y = 360
  return (
    `<rect x="${x}" y="${y}" width="340" height="110" rx="40" fill="${C.mint}" ${o}/>` +
    `<rect x="${x + 30}" y="${y + 60}" width="280" height="64" rx="20" fill="${C.mint}" ${o}/>` +
    `<path d="M${x + 170} ${y + 64} V${y + 120}" ${o}/>` +
    `<rect x="${x - 20}" y="${y + 40}" width="60" height="90" rx="28" fill="${C.mintDeep}" ${o}/>` +
    `<rect x="${x + 300}" y="${y + 40}" width="60" height="90" rx="28" fill="${C.mintDeep}" ${o}/>` +
    `<rect x="${x + 70}" y="${y + 20}" width="64" height="54" rx="18" fill="${C.pink}" transform="rotate(-8 ${x + 102} ${y + 47})" ${o}/>` +
    `<path d="M${x + 92} ${y + 40} l10 10 l10 -12" fill="none" stroke="${C.cream}" stroke-width="3" stroke-linecap="round"/>` +
    `<rect x="${x + 210}" y="${y + 22}" width="62" height="52" rx="18" fill="${C.lavender}" transform="rotate(7 ${x + 241} ${y + 48})" ${o}/>` +
    `<rect x="${x + 20}" y="${y + 120}" width="14" height="22" rx="4" fill="${C.woodDeep}" ${o}/>` +
    `<rect x="${x + 306}" y="${y + 120}" width="14" height="22" rx="4" fill="${C.woodDeep}" ${o}/>`
  )
}

function bigPlant(): string {
  const x = 60
  const y = 520
  const leaf = (rot: number, len: number, color: string) =>
    `<path d="M0 0 Q${-len * 0.35} ${-len * 0.5} 0 ${-len} Q${len * 0.35} ${-len * 0.5} 0 0 Z" fill="${color}" stroke="${C.outline}" stroke-width="3.5" transform="translate(${x} ${y - 70}) rotate(${rot})"/>` +
    `<path d="M0 -6 L0 ${-len + 12}" stroke="${C.mintDeep}" stroke-width="2.5" transform="translate(${x} ${y - 70}) rotate(${rot})"/>`
  return (
    leaf(-50, 120, C.mint) + leaf(-15, 150, C.mintDeep) + leaf(25, 135, C.mint) + leaf(60, 105, C.mintDeep) + leaf(-80, 90, C.mintDeep) +
    `<path d="M${x - 48} ${y - 74} h96 l-12 74 h-72 z" fill="${C.peach}" ${o}/>` +
    `<rect x="${x - 54}" y="${y - 84}" width="108" height="18" rx="8" fill="${C.pink}" ${o}/>`
  )
}

function rug(): string {
  const cx = 640
  const cy = 568
  const scallops = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2
    return `<circle cx="${cx + Math.cos(a) * 330}" cy="${cy + Math.sin(a) * 82}" r="14" fill="${C.cream}" stroke="${C.outline}" stroke-width="3"/>`
  }).join('')
  return (
    scallops +
    `<ellipse cx="${cx}" cy="${cy}" rx="330" ry="82" fill="${C.cream}"/>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="310" ry="72" fill="${C.lavender}" stroke="${C.outline}" stroke-width="3"/>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="250" ry="52" fill="none" stroke="${C.cream}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`
  )
}

export const ROOM_SVG = svg(
  ROOM_W,
  ROOM_H,
  wall() + floor() + stringLights() + shelf() + painting() + windowArt() + sofa() + bigPlant() + rug(),
)
