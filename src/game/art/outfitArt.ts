import { C } from './palette'

/**
 * Trang phục vẽ tương đối với tâm đầu mèo (cx, cy) và bán kính r,
 * nên tự khớp với mọi tư thế và mọi góc nghiêng đầu.
 */
const o = (w = 2.8) => `stroke="${C.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

const flower = (x: number, y: number, s: number, petal: string) =>
  [0, 72, 144, 216, 288]
    .map((a) => `<ellipse cx="${x}" cy="${y - s * 0.55}" rx="${s * 0.38}" ry="${s * 0.55}" fill="${petal}" ${o(1.6)} transform="rotate(${a} ${x} ${y})"/>`)
    .join('') + `<circle cx="${x}" cy="${y}" r="${s * 0.35}" fill="${C.yellow}" ${o(1.6)}/>`

export function hatArt(id: string, cx: number, cy: number, r: number): string {
  switch (id) {
    case 'hat_bow': {
      const x = cx + r * 0.5
      const y = cy - r * 0.86
      const s = r * 0.42
      return (
        `<path d="M${x} ${y} L${x - s * 1.3} ${y - s * 0.8} Q${x - s * 1.6} ${y} ${x - s * 1.3} ${y + s * 0.8} Z" fill="${C.pink}" ${o()}/>` +
        `<path d="M${x} ${y} L${x + s * 1.3} ${y - s * 0.8} Q${x + s * 1.6} ${y} ${x + s * 1.3} ${y + s * 0.8} Z" fill="${C.pink}" ${o()}/>` +
        `<path d="M${x - s * 0.2} ${y + s * 0.3} l-${s * 0.4} ${s * 1.1} M${x + s * 0.2} ${y + s * 0.3} l${s * 0.4} ${s * 1.1}" stroke="${C.pinkDeep}" stroke-width="${s * 0.35}" stroke-linecap="round"/>` +
        `<circle cx="${x}" cy="${y}" r="${s * 0.42}" fill="${C.pinkDeep}" ${o()}/>`
      )
    }
    case 'hat_flower_crown': {
      const pts = [-150, -120, -90, -60, -30].map((deg) => {
        const a = (deg * Math.PI) / 180
        return [cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.88]
      })
      const colors = [C.pink, C.white, C.lavenderDeep, C.white, C.pink]
      return (
        `<path d="M${pts[0]} Q${cx} ${cy - r * 1.25} ${pts[4]}" fill="none" stroke="${C.mintDeep}" stroke-width="4" stroke-linecap="round"/>` +
        pts.map(([x, y], i) => flower(x, y, r * 0.24, colors[i])).join('')
      )
    }
    case 'hat_beret':
      return (
        `<g transform="rotate(-12 ${cx} ${cy - r * 0.8})">` +
        `<ellipse cx="${cx - r * 0.05}" cy="${cy - r * 0.78}" rx="${r * 0.86}" ry="${r * 0.34}" fill="${C.lavenderDeep}" ${o()}/>` +
        `<path d="M${cx - r * 0.75} ${cy - r * 0.68} Q${cx} ${cy - r * 0.48} ${cx + r * 0.68} ${cy - r * 0.68}" fill="none" stroke="#9c88d6" stroke-width="3"/>` +
        `<path d="M${cx} ${cy - r * 1.1} l${r * 0.08} -${r * 0.18}" ${o(4)}/>` +
        `</g>`
      )
    case 'hat_strawberry': {
      const top = cy - r * 1.22
      const seeds = [
        [-0.3, -0.95],
        [0.05, -1.05],
        [0.35, -0.92],
        [-0.12, -0.8],
        [0.2, -0.75],
      ]
        .map(([dx, dy]) => `<ellipse cx="${cx + dx * r}" cy="${cy + dy * r}" rx="1.6" ry="2.4" fill="${C.yellow}"/>`)
        .join('')
      return (
        `<path d="M${cx - r * 0.62} ${cy - r * 0.66} Q${cx - r * 0.6} ${top} ${cx} ${top} Q${cx + r * 0.6} ${top} ${cx + r * 0.62} ${cy - r * 0.66} Q${cx} ${cy - r * 0.52} ${cx - r * 0.62} ${cy - r * 0.66} Z" fill="#f06b85" ${o()}/>` +
        seeds +
        `<path d="M${cx - r * 0.3} ${top + 4} L${cx} ${top - r * 0.18} L${cx + r * 0.3} ${top + 4} L${cx + r * 0.12} ${top + 2} L${cx} ${top + 8} L${cx - r * 0.12} ${top + 2} Z" fill="${C.mintDeep}" ${o(2.2)}/>` +
        `<path d="M${cx} ${top - r * 0.16} l${r * 0.06} -${r * 0.14}" ${o(3)}/>`
      )
    }
    case 'hat_straw': {
      const y = cy - r * 0.74
      return (
        `<ellipse cx="${cx}" cy="${y}" rx="${r * 1.3}" ry="${r * 0.28}" fill="#f6dc9c" ${o()}/>` +
        `<path d="M${cx - r * 0.62} ${y} Q${cx - r * 0.62} ${y - r * 0.62} ${cx} ${y - r * 0.62} Q${cx + r * 0.62} ${y - r * 0.62} ${cx + r * 0.62} ${y} Z" fill="#f6dc9c" ${o()}/>` +
        `<path d="M${cx - r * 0.6} ${y - r * 0.12} Q${cx} ${y - r * 0.02} ${cx + r * 0.6} ${y - r * 0.12}" fill="none" stroke="${C.pink}" stroke-width="${r * 0.16}"/>` +
        flower(cx + r * 0.45, y - r * 0.12, r * 0.15, C.pink)
      )
    }
    case 'hat_star': {
      // Kẹp tóc ngôi sao bên tai phải.
      const x = cx + r * 0.55
      const y = cy - r * 0.82
      const s = r * 0.3
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5
        const rr = i % 2 === 0 ? s : s * 0.45
        return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`
      }).join(' ')
      return `<polygon points="${pts}" fill="#ffd166" ${o()}/>` + `<circle cx="${x - s * 0.25}" cy="${y - s * 0.2}" r="${s * 0.14}" fill="#fff"/>`
    }
    case 'hat_crown': {
      // Vương miện nhỏ đính tim, phần thưởng thân thiết cao nhất.
      const y = cy - r * 0.78
      const w = r * 0.62
      const h = r * 0.5
      return (
        `<path d="M${cx - w} ${y} L${cx - w} ${y - h * 0.8} L${cx - w * 0.5} ${y - h * 0.35} L${cx} ${y - h} L${cx + w * 0.5} ${y - h * 0.35} L${cx + w} ${y - h * 0.8} L${cx + w} ${y} Z" fill="#ffd166" ${o()}/>` +
        `<path d="M${cx - w} ${y - h * 0.12} H${cx + w}" stroke="#f2b84b" stroke-width="3"/>` +
        `<path d="M${cx} ${y - h * 0.22} c-4 -6 -11 -2 -7 4 l7 6 l7 -6 c4 -6 -3 -10 -7 -4 Z" fill="${C.pinkDeep}" ${o(1.6)}/>` +
        `<circle cx="${cx - w}" cy="${y - h * 0.82}" r="3" fill="${C.pink}" ${o(1.4)}/><circle cx="${cx + w}" cy="${y - h * 0.82}" r="3" fill="${C.pink}" ${o(1.4)}/><circle cx="${cx}" cy="${y - h}" r="3" fill="${C.pink}" ${o(1.4)}/>`
      )
    }
    case 'hat_santa': {
      // Mũ Noel nghiêng sang phải, chóp rủ xuống có quả bông.
      const y = cy - r * 0.72
      return (
        `<path d="M${cx - r * 0.78} ${y} Q${cx - r * 0.5} ${cy - r * 1.55} ${cx + r * 0.35} ${cy - r * 1.45} Q${cx + r * 0.95} ${cy - r * 1.35} ${cx + r * 1.05} ${cy - r * 0.95} Q${cx + r * 0.7} ${cy - r * 1.05} ${cx + r * 0.72} ${y} Z" fill="#e8475f" ${o()}/>` +
        `<path d="M${cx - r * 0.86} ${y + r * 0.02} Q${cx} ${y - r * 0.26} ${cx + r * 0.82} ${y + r * 0.02}" fill="none" stroke="${C.outline}" stroke-width="${r * 0.36 + 3}" stroke-linecap="round"/>` +
        `<path d="M${cx - r * 0.86} ${y + r * 0.02} Q${cx} ${y - r * 0.26} ${cx + r * 0.82} ${y + r * 0.02}" fill="none" stroke="#ffffff" stroke-width="${r * 0.36}" stroke-linecap="round"/>` +
        `<circle cx="${cx + r * 1.05}" cy="${cy - r * 0.9}" r="${r * 0.2}" fill="#ffffff" ${o()}/>`
      )
    }
    case 'hat_mai': {
      // Vòng hoa mai vàng ngày Tết.
      const pts = [-155, -125, -95, -65, -35].map((deg) => {
        const a = (deg * Math.PI) / 180
        return [cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.88]
      })
      return (
        `<path d="M${pts[0]} Q${cx} ${cy - r * 1.25} ${pts[4]}" fill="none" stroke="#8a5a3c" stroke-width="4" stroke-linecap="round"/>` +
        pts.map(([x, y], i) => flower(x, y, r * (i % 2 ? 0.2 : 0.25), '#ffd84d')).join('')
      )
    }
    case 'hat_bunny': {
      // Tai thỏ ngọc Trung thu, hơi nghiêng ra hai bên.
      const ear = (x: number, rot: number) =>
        `<g transform="rotate(${rot} ${x} ${cy - r * 0.8})">` +
        `<ellipse cx="${x}" cy="${cy - r * 1.18}" rx="${r * 0.2}" ry="${r * 0.42}" fill="#ffffff" ${o()}/>` +
        `<ellipse cx="${x}" cy="${cy - r * 1.14}" rx="${r * 0.09}" ry="${r * 0.28}" fill="${C.pink}"/>` +
        `</g>`
      return (
        ear(cx - r * 0.22, -14) +
        ear(cx + r * 0.22, 14) +
        `<path d="M${cx - r * 0.72} ${cy - r * 0.7} Q${cx} ${cy - r * 1.02} ${cx + r * 0.72} ${cy - r * 0.7}" fill="none" stroke="${C.outline}" stroke-width="${r * 0.14 + 3}" stroke-linecap="round"/>` +
        `<path d="M${cx - r * 0.72} ${cy - r * 0.7} Q${cx} ${cy - r * 1.02} ${cx + r * 0.72} ${cy - r * 0.7}" fill="none" stroke="${C.lavender}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`
      )
    }
    default:
      return ''
  }
}

export function neckArt(id: string, cx: number, cy: number, r: number): string {
  const y = cy + r * 0.92
  switch (id) {
    case 'neck_bowtie': {
      const x = cx - r * 0.05
      const s = r * 0.3
      return (
        `<path d="M${x} ${y} L${x - s * 1.4} ${y - s * 0.75} L${x - s * 1.4} ${y + s * 0.75} Z" fill="${C.pinkDeep}" ${o()}/>` +
        `<path d="M${x} ${y} L${x + s * 1.4} ${y - s * 0.75} L${x + s * 1.4} ${y + s * 0.75} Z" fill="${C.pinkDeep}" ${o()}/>` +
        `<circle cx="${x}" cy="${y}" r="${s * 0.4}" fill="${C.pink}" ${o()}/>`
      )
    }
    case 'neck_scarf':
      return (
        `<path d="M${cx + r * 0.2} ${y} q${r * 0.12} ${r * 0.5} -${r * 0.05} ${r * 0.72} l${r * 0.3} 0 q${r * 0.05} -${r * 0.4} -${r * 0.05} -${r * 0.7} z" fill="${C.mintDeep}" ${o()}/>` +
        `<ellipse cx="${cx}" cy="${y}" rx="${r * 0.78}" ry="${r * 0.2}" fill="${C.mint}" ${o()}/>` +
        `<path d="M${cx - r * 0.5} ${y - 2} v5 M${cx - r * 0.2} ${y - 3} v6 M${cx + r * 0.1} ${y - 3} v6 M${cx + r * 0.4} ${y - 2} v5" stroke="${C.cream}" stroke-width="2.2"/>`
      )
    case 'neck_heart': {
      // Vòng cổ mặt trái tim, nhận ở cấp thân thiết 3.
      const hy = y + r * 0.22
      return (
        `<path d="M${cx - r * 0.7} ${y - 3} Q${cx} ${y + r * 0.22} ${cx + r * 0.7} ${y - 3}" fill="none" stroke="${C.outline}" stroke-width="${r * 0.16 + 3}" stroke-linecap="round"/>` +
        `<path d="M${cx - r * 0.7} ${y - 3} Q${cx} ${y + r * 0.22} ${cx + r * 0.7} ${y - 3}" fill="none" stroke="${C.lavender}" stroke-width="${r * 0.16}" stroke-linecap="round"/>` +
        `<path d="M${cx} ${hy + r * 0.32} l-${r * 0.24} -${r * 0.24} a${r * 0.12} ${r * 0.12} 0 0 1 ${r * 0.24} -${r * 0.14} a${r * 0.12} ${r * 0.12} 0 0 1 ${r * 0.24} ${r * 0.14} Z" fill="${C.pinkDeep}" ${o(2)}/>`
      )
    }
    case 'neck_bell':
      return (
        `<path d="M${cx - r * 0.7} ${y - 3} Q${cx} ${y + r * 0.22} ${cx + r * 0.7} ${y - 3}" fill="none" stroke="${C.outline}" stroke-width="${r * 0.2 + 3}" stroke-linecap="round"/>` +
        `<path d="M${cx - r * 0.7} ${y - 3} Q${cx} ${y + r * 0.22} ${cx + r * 0.7} ${y - 3}" fill="none" stroke="${C.pink}" stroke-width="${r * 0.2}" stroke-linecap="round"/>` +
        `<circle cx="${cx}" cy="${y + r * 0.28}" r="${r * 0.2}" fill="${C.yellow}" ${o()}/>` +
        `<path d="M${cx - r * 0.12} ${y + r * 0.3} h${r * 0.24}" ${o(2)}/>`
      )
    default:
      return ''
  }
}
