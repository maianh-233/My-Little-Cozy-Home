import { C, svg } from './palette'

export const KITCHEN_FLOOR_TOP = 480

/** Vị trí lò nướng (bấm để nấu ăn) và cửa sổ (để vẽ thời tiết). */
export const OVEN_RECT = { x: 820, y: 300, w: 200, h: 180 }
export const KITCHEN_WINDOW = { x: 380, y: 70, w: 240, h: 180 }

const o = (w = 4) => `stroke="${C.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

/** Toàn cảnh bếp (1280 × 720). Mèo và đồ đặt thêm được vẽ đè lên. */
export function kitchenBackground(): string {
  const W = 1280
  const H = 720
  const ft = KITCHEN_FLOOR_TOP
  const w = KITCHEN_WINDOW
  const ov = OVEN_RECT
  const jar = (x: number, h: number, lid: string, fill: string) =>
    `<rect x="${x}" y="${150 - h}" width="34" height="${h}" rx="8" fill="${fill}" ${o(3)}/><rect x="${x - 2}" y="${144 - h}" width="38" height="10" rx="4" fill="${lid}" ${o(3)}/>`
  const tiles: string[] = []
  for (let y = 0; y < 320; y += 30)
    for (let x = (y / 30) % 2 ? -30 : 0; x < W; x += 60) tiles.push(`<rect x="${x + 2}" y="${y + 2}" width="56" height="26" rx="6" fill="#e3f4ea"/>`)
  const floor: string[] = []
  for (let y = ft, r = 0; y < H; y += 60, r++)
    for (let x = (r % 2) * 60; x < W; x += 120) floor.push(`<rect x="${x}" y="${y}" width="60" height="60" fill="#f6cdb4"/>`)
  return svg(
    W,
    H,
    `<defs><linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.peach}"/></linearGradient></defs>` +
      // Tường gạch men bạc hà
      `<rect width="${W}" height="${ft}" fill="#d3eedf"/>` +
      tiles.join('') +
      `<rect y="320" width="${W}" height="${ft - 320}" fill="${C.cream}"/>` +
      // Cửa sổ
      `<rect x="${w.x - 12}" y="${w.y - 12}" width="${w.w + 24}" height="${w.h + 24}" rx="16" fill="${C.cream}" ${o()}/>` +
      `<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="8" fill="url(#ksky)" ${o()}/>` +
      `<g fill="#fff"><ellipse cx="${w.x + 70}" cy="${w.y + 60}" rx="30" ry="12"/><ellipse cx="${w.x + 170}" cy="${w.y + 110}" rx="26" ry="10"/></g>` +
      `<path d="M${w.x + w.w / 2} ${w.y} V${w.y + w.h} M${w.x} ${w.y + w.h / 2} H${w.x + w.w}" stroke="${C.cream}" stroke-width="9"/>` +
      `<path d="M${w.x + w.w / 2} ${w.y} V${w.y + w.h} M${w.x} ${w.y + w.h / 2} H${w.x + w.w}" ${o()} fill="none"/>` +
      // Rèm ngắn kẻ caro
      `<path d="M${w.x - 20} ${w.y - 18} H${w.x + w.w + 20} V${w.y + 30} Q${w.x + w.w * 0.75} ${w.y + 50} ${w.x + w.w / 2} ${w.y + 30} Q${w.x + w.w * 0.25} ${w.y + 50} ${w.x - 20} ${w.y + 30} Z" fill="${C.pink}" ${o()}/>` +
      `<path d="M${w.x} ${w.y - 18} V${w.y + 36} M${w.x + 60} ${w.y - 18} V${w.y + 44} M${w.x + 120} ${w.y - 18} V${w.y + 32} M${w.x + 180} ${w.y - 18} V${w.y + 44}" stroke="#fbd0dc" stroke-width="6"/>` +
      // Kệ hũ bên trái
      `<rect x="80" y="150" width="220" height="14" rx="6" fill="${C.woodDark}" ${o()}/>` +
      jar(96, 50, C.pink, '#fff6e6') +
      jar(140, 64, C.mint, '#fde7a0') +
      jar(184, 44, C.lavender, '#f8d2c0') +
      `<circle cx="250" cy="126" r="22" fill="${C.mint}" ${o(3)}/><path d="M240 108 q10 -14 20 0" fill="${C.mintDeep}" ${o(3)}/>` +
      // Dụng cụ treo
      `<path d="M680 110 H800" ${o(4)}/>` +
      `<path d="M700 110 v20 M740 110 v20 M780 110 v20" ${o(2.5)}/>` +
      `<circle cx="700" cy="148" r="16" fill="#d9d3e8" ${o(3)}/><path d="M700 132 v-4" ${o(3)}/>` +
      `<rect x="734" y="128" width="12" height="44" rx="6" fill="${C.wood}" ${o(3)}/>` +
      `<path d="M780 128 v30 q0 10 -8 10 q8 0 8 10" fill="none" ${o(3)}/><ellipse cx="780" cy="182" rx="10" ry="6" fill="#d9d3e8" ${o(3)}/>` +
      // Quầy bếp
      `<rect x="40" y="320" width="760" height="22" rx="8" fill="#fff6ea" ${o()}/>` +
      `<rect x="54" y="342" width="732" height="${ft - 342 + 10}" fill="${C.wood}" ${o()}/>` +
      [70, 250, 430, 610]
        .map((x) => `<rect x="${x}" y="358" width="164" height="${ft - 372}" rx="12" fill="#efd6b3" ${o(3)}/><circle cx="${x + 82}" cy="372" r="6" fill="${C.pink}" ${o(2.5)}/>`)
        .join('') +
      // Bồn rửa và đồ trên quầy
      `<path d="M460 320 h120 v-6 h-120 z" fill="#d9d3e8" ${o(3)}/><path d="M520 314 v-40 q0 -10 14 -10 h10" fill="none" ${o(4)}/>` +
      `<rect x="120" y="282" width="44" height="38" rx="8" fill="${C.pink}" ${o(3)}/><path d="M142 282 v-10" ${o(3)}/>` +
      `<path d="M200 320 q0 -34 40 -34 q40 0 40 34 z" fill="${C.lavender}" ${o(3)}/><circle cx="240" cy="282" r="5" fill="${C.pinkDeep}"/>` +
      `<ellipse cx="660" cy="318" rx="50" ry="8" fill="${C.cream}" ${o(3)}/><circle cx="640" cy="306" r="10" fill="#f06b85" ${o(2.5)}/><circle cx="664" cy="304" r="10" fill="#f59e5b" ${o(2.5)}/><circle cx="684" cy="308" r="9" fill="${C.yellow}" ${o(2.5)}/>` +
      // Lò nướng
      `<rect x="${ov.x}" y="${ov.y}" width="${ov.w}" height="${ft - ov.y + 6}" rx="18" fill="${C.cream}" ${o()}/>` +
      `<rect x="${ov.x + 10}" y="${ov.y + 10}" width="${ov.w - 20}" height="34" rx="10" fill="${C.pink}" ${o(3)}/>` +
      [0, 1, 2, 3].map((i) => `<circle cx="${ov.x + 36 + i * 42}" cy="${ov.y + 27}" r="8" fill="#fff" ${o(2.5)}/>`).join('') +
      `<rect x="${ov.x + 22}" y="${ov.y + 62}" width="${ov.w - 44}" height="${ft - ov.y - 80}" rx="14" fill="#fde2cf" ${o(3)}/>` +
      `<rect x="${ov.x + 38}" y="${ov.y + 78}" width="${ov.w - 76}" height="${ft - ov.y - 118}" rx="10" fill="#f7b68a" opacity="0.7"/>` +
      `<rect x="${ov.x + 40}" y="${ov.y + 54}" width="${ov.w - 80}" height="10" rx="5" fill="${C.woodDeep}" ${o(2.5)}/>` +
      // Nồi trên bếp
      `<path d="M${ov.x + 50} ${ov.y - 4} v-40 h100 v40 z" fill="${C.mint}" ${o()}/><rect x="${ov.x + 44}" y="${ov.y - 52}" width="112" height="12" rx="6" fill="${C.mintDeep}" ${o(3)}/><path d="M${ov.x + 92} ${ov.y - 52} h16 v-8 h-16 z" fill="${C.cream}" ${o(3)}/>` +
      // Tủ lạnh
      `<rect x="1070" y="140" width="170" height="${ft - 140 + 6}" rx="26" fill="${C.lavender}" ${o()}/>` +
      `<path d="M1070 260 H1240" ${o(4)}/>` +
      `<rect x="1088" y="180" width="10" height="56" rx="5" fill="#fff" ${o(2.5)}/><rect x="1088" y="284" width="10" height="80" rx="5" fill="#fff" ${o(2.5)}/>` +
      `<path d="M1170 196 l-8 -8 c-4 -5 3 -10 8 -5 c5 -5 12 0 8 5 z" fill="${C.pink}"/>` +
      `<rect x="1180" y="290" width="36" height="44" rx="4" fill="#fff" ${o(2.5)}/><path d="M1188 302 h20 M1188 312 h20 M1188 322 h12" stroke="${C.outlineSoft}" stroke-width="2"/>` +
      // Sàn gạch đất nung
      `<rect y="${ft}" width="${W}" height="${H - ft}" fill="#fbe1d0"/>` +
      floor.join('') +
      `<rect y="${ft - 6}" width="${W}" height="10" fill="${C.woodDeep}"/>`,
  )
}

/** Hạt mưa, mây phủ (texture thời tiết). */
export const RAINDROP_SVG = svg(6, 26, `<rect x="1" y="1" width="4" height="24" rx="2" fill="#bfe3f2" opacity="0.85"/>`)
export const CLOUD_SVG = svg(
  260,
  110,
  `<g fill="#ffffff" opacity="0.95"><ellipse cx="90" cy="70" rx="80" ry="34"/><ellipse cx="150" cy="50" rx="60" ry="40"/><ellipse cx="200" cy="74" rx="56" ry="30"/></g>`,
)
