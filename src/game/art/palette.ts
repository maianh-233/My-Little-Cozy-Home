/** Bảng màu pastel chung cho mọi hình vẽ trong game. */
export const C = {
  outline: '#7a5240',
  outlineSoft: '#a77b62',
  fur: '#f8d9b4',
  furShade: '#efc394',
  furStripe: '#e8a874',
  furLight: '#fff1e0',
  innerEar: '#f7b3c4',
  blush: '#f7a8bd',
  eye: '#4a2e25',
  nose: '#ef8aa6',
  mouthInside: '#c8607a',

  pink: '#f7a8bd',
  pinkDeep: '#e57a9a',
  pinkPale: '#fbe4ea',
  cream: '#fff8ef',
  beige: '#f3e3cc',
  wood: '#e8c9a0',
  woodDark: '#d6ad83',
  woodDeep: '#b98a63',
  mint: '#bfe6d3',
  mintDeep: '#8fcdb0',
  lavender: '#d9cdf2',
  lavenderDeep: '#b9a6e6',
  brown: '#7a5240',
  sky: '#cfeaf7',
  peach: '#fde2cf',
  yellow: '#fde7a0',
  white: '#ffffff',
} as const

/** Phaser cần màu dạng số. */
export const hex = (color: string) => parseInt(color.slice(1), 16)

export const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`

export const svgDataUri = (markup: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
