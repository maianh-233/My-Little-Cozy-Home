import type { CatNeed } from './catLogic'

/** Thoại có sẵn của mèo, chọn theo nhu cầu và mức thân thiết. */
const BY_NEED: Record<CatNeed, string[]> = {
  hungry: [
    'Meo~ bụng mình kêu ọc ọc rồi…',
    'Hình như bát cơm đang trống đó nha 🍚',
    'Mình ngửi thấy mùi cá ở đâu đây~',
  ],
  sleepy: [
    'Oáp… mắt mình díp lại rồi…',
    'Cho mình nằm ổ một chút nha 💤',
    'Mình buồn ngủ quá à…',
  ],
  bored: [
    'Chơi cuộn len với mình đi mà~ 🧶',
    'Hôm nay mình muốn chạy nhảy!',
    'Meo! Có gì vui không nè?',
  ],
  content: [
    'Hôm nay trời đẹp ghê ☀️',
    'Ở cạnh bạn mình thấy ấm áp lắm ♡',
    'Meo meo~ nhà mình xinh quá!',
    'Bạn có biết mèo ngủ 16 tiếng một ngày không?',
    'Mình vừa thấy một con bướm ngoài cửa sổ đó!',
    'Purr purr… 🌸',
  ],
}

/** Thoại mở khóa khi thân thiết hơn. */
const BY_BOND: { minLevel: number; lines: string[] }[] = [
  { minLevel: 2, lines: ['Mình nhớ bạn lắm đó~', 'Bạn là người mình thích nhất ♡'] },
  { minLevel: 4, lines: ['Mình sẽ canh nhà cho bạn nhé! 🏠', 'Mai tụi mình cùng trồng hoa nha 🌷'] },
  { minLevel: 6, lines: ['Có bạn là điều tuyệt nhất của mình 💗'] },
]

export const PET_LINES = ['Purr purr~ ♡', 'Hihi nhột quá~', 'Thêm chút nữa đi mà 💕', 'Meo~ ♡']
export const FEED_LINES = ['Ngon quá trời! 😋', 'Cảm ơn bạn nha~ 🐟', 'Măm măm~ no căng rồi ♡']
export const PLAY_LINES = ['Bắt được rồi nè! 🧶', 'Lại lần nữa đi!', 'Hihi vui quá à~']
export const SLEEP_PET_LINES = ['…purr…', '…zzz… ♡']

export function welcomeLine(awayMs: number): string | null {
  const hours = awayMs / 3_600_000
  if (awayMs < 60_000) return null
  if (hours < 1) return 'Bạn quay lại rồi! ♡'
  if (hours < 24) return 'Meo! Mình đợi bạn mãi đó~'
  return 'Bạn về rồi! Mình nhớ bạn nhiều lắm 💗'
}

export function pick<T>(list: readonly T[], rand = Math.random): T {
  return list[Math.floor(rand() * list.length) % list.length]
}

/** `extra`: câu theo mùa lễ / thời điểm trong ngày, chỉ nói khi mèo đang vui vẻ. */
export function talkLine(need: CatNeed, bondLevel: number, rand = Math.random, extra: readonly string[] = []): string {
  const pool = [...BY_NEED[need]]
  if (need === 'content') {
    for (const group of BY_BOND) if (bondLevel >= group.minLevel) pool.push(...group.lines)
    // Câu theo mùa được nhân đôi để dễ nghe thấy hơn.
    pool.push(...extra, ...extra)
  }
  return pick(pool, rand)
}

export const WATCH_LINES = ['Bướm kìa! 🦋', 'Ơ… bay đi đâu đó?', 'Đẹp quá à~ 🌸']
export const TREAT_LINES = ['Món này ngon nhất trần đời! 😻', 'Bạn nấu cho mình hả? Thương ghê 💗', 'Măm măm… hạnh phúc quá~']
