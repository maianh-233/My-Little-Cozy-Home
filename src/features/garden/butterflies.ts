/** Các loài bướm có thể bay ngang vườn. Loài hiếm xuất hiện ít hơn. */
export interface ButterflySpecies {
  id: string
  name: string
  texture: string
  weight: number
}

export const BUTTERFLIES: ButterflySpecies[] = [
  { id: 'pink', name: 'Bướm hồng phấn', texture: 'butterfly_pink', weight: 35 },
  { id: 'lavender', name: 'Bướm oải hương', texture: 'butterfly_lav', weight: 30 },
  { id: 'yellow', name: 'Bướm vàng chanh', texture: 'butterfly_yellow', weight: 25 },
  { id: 'blue', name: 'Bướm xanh trời', texture: 'butterfly_blue', weight: 8 },
  { id: 'rainbow', name: 'Bướm cầu vồng', texture: 'butterfly_rainbow', weight: 2 },
]

export function pickButterfly(rand = Math.random): ButterflySpecies {
  const total = BUTTERFLIES.reduce((s, b) => s + b.weight, 0)
  let r = rand() * total
  for (const b of BUTTERFLIES) {
    r -= b.weight
    if (r < 0) return b
  }
  return BUTTERFLIES[0]
}

export const getButterfly = (id: string) => BUTTERFLIES.find((b) => b.id === id)
