import { C, svg } from './palette'

export const ROOM_W = 1280
export const ROOM_H = 720
/** Mép trên của sàn nhà. */
export const FLOOR_TOP = 470

const o = `stroke="${C.outline}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`

// ---------- Giấy dán tường ----------

interface WallStyle {
  base: string
  pattern: string
  size: number
}

const WALLPAPERS: Record<string, WallStyle> = {
  wall_hearts: {
    base: C.pinkPale,
    size: 64,
    pattern:
      `<rect x="28" width="8" height="64" fill="#fdeef2"/>` +
      `<path d="M12 14 c-3 -4 -9 -1 -6 4 l6 6 l6 -6 c3 -5 -3 -8 -6 -4z" fill="#f6c7d4"/>` +
      `<circle cx="48" cy="46" r="3" fill="#f6c7d4"/>`,
  },
  wall_mint_stripes: {
    base: '#e6f5ec',
    size: 72,
    pattern: `<rect x="0" width="28" height="72" fill="#d3eedf"/><circle cx="50" cy="18" r="2.5" fill="#fff"/><circle cx="50" cy="54" r="2.5" fill="#fff"/>`,
  },
  wall_lavender_stars: {
    base: '#efe9fb',
    size: 80,
    pattern:
      `<path d="M20 8 Q22 18 32 20 Q22 22 20 32 Q18 22 8 20 Q18 18 20 8Z" fill="#dcd0f5"/>` +
      `<path d="M60 48 Q61 55 68 56 Q61 57 60 64 Q59 57 52 56 Q59 55 60 48Z" fill="#fff6d9"/>` +
      `<circle cx="62" cy="16" r="2.5" fill="#dcd0f5"/><circle cx="16" cy="60" r="2" fill="#fff"/>`,
  },
  wall_cream_dots: {
    base: '#fff7ec',
    size: 56,
    pattern: `<circle cx="14" cy="14" r="6" fill="#f6e4cd"/><circle cx="42" cy="42" r="6" fill="#f6e4cd"/><circle cx="42" cy="14" r="2.5" fill="#f7c3d2"/><circle cx="14" cy="42" r="2.5" fill="#f7c3d2"/>`,
  },
  wall_peach_flowers: {
    base: '#fdece1',
    size: 76,
    pattern:
      [0, 72, 144, 216, 288].map((a) => `<ellipse cx="22" cy="15" rx="4.5" ry="7" fill="#f9cdb5" transform="rotate(${a} 22 22)"/>`).join('') +
      `<circle cx="22" cy="22" r="3.5" fill="${C.yellow}"/>` +
      `<path d="M56 52 q6 -8 12 0 q-6 8 -12 0z" fill="#cfe9d9"/><circle cx="58" cy="62" r="2" fill="#f9cdb5"/>`,
  },
}

/** Tường (kèm ốp gỗ chân tường nếu vẽ cả bức). Dùng w,h nhỏ để làm ảnh xem trước. */
export function wallpaperSvg(id: string, w = ROOM_W, h = FLOOR_TOP): string {
  const s = WALLPAPERS[id] ?? WALLPAPERS.wall_hearts
  const full = h >= FLOOR_TOP
  return svg(
    w,
    h,
    `<defs><pattern id="wp" width="${s.size}" height="${s.size}" patternUnits="userSpaceOnUse">` +
      `<rect width="${s.size}" height="${s.size}" fill="${s.base}"/>${s.pattern}</pattern></defs>` +
      `<rect width="${w}" height="${h}" fill="url(#wp)"/>` +
      (full
        ? `<rect y="370" width="${w}" height="${h - 370}" fill="${C.cream}"/>` +
          Array.from({ length: Math.ceil(w / 80) }, (_, i) => `<rect x="${i * 80 + 12}" y="384" width="56" height="72" rx="8" fill="none" stroke="#f0dcc4" stroke-width="3"/>`).join('') +
          `<rect y="362" width="${w}" height="12" fill="${C.woodDark}"/>` +
          `<rect y="${h - 12}" width="${w}" height="16" fill="${C.woodDeep}"/>`
        : ''),
  )
}

// ---------- Sàn nhà ----------

export const FLOOR_H = ROOM_H - FLOOR_TOP

export function floorSvg(id: string, w = ROOM_W, h = FLOOR_H): string {
  const parts: string[] = []
  switch (id) {
    case 'floor_checker': {
      const s = 62
      parts.push(`<rect width="${w}" height="${h}" fill="${C.cream}"/>`)
      for (let y = 0, r = 0; y < h; y += s, r++)
        for (let x = (r % 2) * s; x < w; x += s * 2) parts.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#f9d3de"/>`)
      break
    }
    case 'floor_mint_tiles': {
      const s = 84
      parts.push(`<rect width="${w}" height="${h}" fill="#cdeedd"/>`)
      for (let y = 0; y < h; y += s) parts.push(`<path d="M0 ${y} H${w}" stroke="#fff" stroke-width="4"/>`)
      for (let x = 0; x < w; x += s) parts.push(`<path d="M${x} 0 V${h}" stroke="#fff" stroke-width="4"/>`)
      for (let y = s / 2; y < h; y += s)
        for (let x = s / 2; x < w; x += s) parts.push(`<circle cx="${x}" cy="${y}" r="5" fill="#b7e3cc"/>`)
      break
    }
    case 'floor_lavender_carpet': {
      parts.push(`<rect width="${w}" height="${h}" fill="#e3daf6"/>`)
      for (let y = 10; y < h; y += 22)
        for (let x = (y % 44 === 10 ? 0 : 11); x < w; x += 22) parts.push(`<circle cx="${x}" cy="${y}" r="2.2" fill="#d3c6f0"/>`)
      break
    }
    default: {
      parts.push(`<rect width="${w}" height="${h}" fill="${C.wood}"/>`)
      for (let row = 0, y = 4; y < h; row++, y += 44) {
        parts.push(`<path d="M0 ${y} H${w}" stroke="${C.woodDark}" stroke-width="3"/>`)
        for (let x = (row % 2) * 110 + 60; x < w; x += 220) parts.push(`<path d="M${x} ${y} V${y + 44}" stroke="${C.woodDark}" stroke-width="3"/>`)
      }
    }
  }
  return svg(w, h, parts.join(''))
}

// ---------- Phần cố định: cửa sổ, vệt nắng, đèn dây ----------

/** Khung kính cửa sổ phòng khách (để vẽ mưa, mây phía sau kính). */
export const HOME_WINDOW = { x: 500, y: 70, w: 280, h: 230 }

function windowArt(): string {
  const { x, y, w, h } = HOME_WINDOW
  const blossom = (bx: number, by: number) =>
    `<g transform="translate(${bx} ${by})">` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-6" r="5" fill="#fbcfe0" transform="rotate(${a})"/>`).join('') +
    `<circle r="3" fill="${C.yellow}"/></g>`
  return (
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.peach}"/></linearGradient>` +
    `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6" stop-opacity="0.55"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></linearGradient></defs>` +
    `<path d="M${x + 20} ${y + h} L${x + w - 20} ${y + h} L${x + w + 150} ${ROOM_H - 40} L${x - 150} ${ROOM_H - 40} Z" fill="url(#beam)"/>` +
    `<rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" rx="18" fill="${C.cream}" ${o}/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#sky)" ${o}/>` +
    `<circle cx="${x + 210}" cy="${y + 60}" r="26" fill="${C.yellow}" opacity="0.9"/>` +
    `<g fill="#fff"><ellipse cx="${x + 80}" cy="${y + 70}" rx="34" ry="14"/><ellipse cx="${x + 104}" cy="${y + 60}" rx="22" ry="14"/>` +
    `<ellipse cx="${x + 190}" cy="${y + 140}" rx="30" ry="11"/><ellipse cx="${x + 210}" cy="${y + 132}" rx="18" ry="11"/></g>` +
    `<path d="M${x} ${y + 30} Q${x + 60} ${y + 40} ${x + 110} ${y + 20} M${x + 50} ${y + 36} Q${x + 70} ${y + 60} ${x + 64} ${y + 80}" stroke="#a77b62" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    blossom(x + 30, y + 26) + blossom(x + 74, y + 34) + blossom(x + 108, y + 16) + blossom(x + 62, y + 76) + blossom(x + 90, y + 50) +
    `<path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${C.cream}" stroke-width="10"/>` +
    `<path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" ${o} fill="none"/>` +
    `<rect x="${x - 30}" y="${y + h + 8}" width="${w + 60}" height="18" rx="8" fill="${C.woodDark}" ${o}/>` +
    `<path d="M${x + 196} ${y + h + 8} l6 -30 h36 l6 30 z" fill="${C.pink}" ${o}/>` +
    `<circle cx="${x + 208}" cy="${y + h - 34}" r="10" fill="${C.lavenderDeep}" ${o}/>` +
    `<circle cx="${x + 230}" cy="${y + h - 40}" r="10" fill="${C.pinkDeep}" ${o}/>` +
    `<circle cx="${x + 220}" cy="${y + h - 54}" r="10" fill="${C.yellow}" ${o}/>` +
    `<path d="M${x - 70} ${y - 30} H${x + 20} Q${x + 10} ${y + 120} ${x + 30} ${y + h + 10} Q${x - 30} ${y + h + 40} ${x - 70} ${y + h + 20} Z" fill="${C.lavender}" ${o}/>` +
    `<path d="M${x + w + 70} ${y - 30} H${x + w - 20} Q${x + w - 10} ${y + 120} ${x + w - 30} ${y + h + 10} Q${x + w + 30} ${y + h + 40} ${x + w + 70} ${y + h + 20} Z" fill="${C.lavender}" ${o}/>` +
    `<path d="M${x - 40} ${y} Q${x - 46} ${y + 100} ${x - 30} ${y + h} M${x + w + 40} ${y} Q${x + w + 46} ${y + 100} ${x + w + 30} ${y + h}" stroke="${C.lavenderDeep}" stroke-width="3" fill="none"/>` +
    `<rect x="${x - 90}" y="${y - 40}" width="${w + 180}" height="14" rx="7" fill="${C.woodDeep}" ${o}/>` +
    `<circle cx="${x - 90}" cy="${y - 33}" r="11" fill="${C.pink}" ${o}/><circle cx="${x + w + 90}" cy="${y - 33}" r="11" fill="${C.pink}" ${o}/>`
  )
}

function stringLights(): string {
  const colors = [C.pink, C.mint, C.lavender, C.yellow]
  const out: string[] = []
  for (const [x0, x1] of [
    [0, 430],
    [850, 1280],
  ]) {
    out.push(`<path d="M${x0} 22 Q${(x0 + x1) / 2} 90 ${x1} 22" stroke="${C.outlineSoft}" stroke-width="2.5" fill="none"/>`)
    for (let i = 1; i < 8; i++) {
      const t = i / 8
      const bx = x0 + (x1 - x0) * t
      const by = 22 + Math.sin(t * Math.PI) * 34
      out.push(`<ellipse cx="${bx}" cy="${by + 12}" rx="8" ry="11" fill="${colors[i % 4]}" stroke="${C.outline}" stroke-width="2.5"/>`)
    }
  }
  return out.join('')
}

/** Lớp cố định phủ lên tường: cửa sổ, rèm, đèn dây (nền trong suốt). */
export const ROOM_FIXED_SVG = svg(ROOM_W, ROOM_H, windowArt() + stringLights())
