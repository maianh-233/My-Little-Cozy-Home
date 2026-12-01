/**
 * Thời tiết thay đổi theo giờ thực, mỗi khung 6 phút.
 * Tính được từ thời gian nên không cần lưu, và mọi nơi trong game thấy cùng một thời tiết.
 */
export type Weather = 'sunny' | 'breeze' | 'cloudy' | 'rain'

export const WEATHER_BLOCK_MS = 6 * 60 * 1000

const TABLE: [Weather, number][] = [
  ['sunny', 45],
  ['breeze', 20],
  ['cloudy', 20],
  ['rain', 15],
]

/** Băm số nguyên thành [0, 1) ổn định. */
function hash01(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0
  x = (x ^ (x >>> 16)) >>> 0
  return x / 4294967296
}

export function weatherAt(now: number): Weather {
  const block = Math.floor(now / WEATHER_BLOCK_MS)
  const total = TABLE.reduce((s, [, w]) => s + w, 0)
  let r = hash01(block) * total
  for (const [kind, w] of TABLE) {
    r -= w
    if (r < 0) return kind
  }
  return 'sunny'
}

export const WEATHER_ICON: Record<Weather, string> = {
  sunny: '☀️',
  breeze: '🌸',
  cloudy: '☁️',
  rain: '🌧️',
}
