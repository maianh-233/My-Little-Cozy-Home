/**
 * Thời gian trong ngày và lễ hội, tính theo đồng hồ thật của người chơi.
 * Như thời tiết, mọi thứ tính được từ thời gian nên không cần lưu.
 */
export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night'
export type FestivalId = 'christmas' | 'tet' | 'midautumn'

export const PHASE_ICON: Record<DayPhase, string> = { dawn: '🌅', day: '☀️', dusk: '🌇', night: '🌙' }
export const FESTIVAL_ICON: Record<FestivalId, string> = { christmas: '🎄', tet: '🧧', midautumn: '🏮' }

export function dayPhaseAt(date: Date): DayPhase {
  const h = date.getHours() + date.getMinutes() / 60
  if (h >= 5 && h < 7) return 'dawn'
  if (h >= 7 && h < 17.5) return 'day'
  if (h >= 17.5 && h < 19.5) return 'dusk'
  return 'night'
}

/** Mùng 1 Tết Nguyên Đán (âm lịch). Cần bổ sung khi qua năm 2030. */
const TET: Record<number, [number, number]> = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3] }
/** Rằm tháng Tám (Tết Trung thu). Cần bổ sung khi qua năm 2030. */
const MID_AUTUMN: Record<number, [number, number]> = { 2026: [9, 25], 2027: [9, 15], 2028: [10, 3], 2029: [9, 22], 2030: [9, 12] }

const DAY = 86_400_000
const dayIndex = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / DAY)

/** Số ngày từ `date` đến ngày lễ trong năm `year` (âm = đã qua). */
function daysTo(date: Date, table: Record<number, [number, number]>, year: number): number | null {
  const at = table[year]
  if (!at) return null
  return dayIndex(year, at[0], at[1]) - dayIndex(date.getFullYear(), date.getMonth() + 1, date.getDate())
}

/** Đang trong mùa lễ nào. Noel: cả tháng 12. Tết: 2 tuần trước đến mùng 7. Trung thu: 10 ngày trước đến 2 ngày sau rằm. */
export function festivalAt(date: Date): FestivalId | null {
  if (date.getMonth() === 11) return 'christmas'
  const y = date.getFullYear()
  const tet = daysTo(date, TET, y)
  if (tet !== null && tet <= 14 && tet >= -6) return 'tet'
  const moon = daysTo(date, MID_AUTUMN, y)
  if (moon !== null && moon <= 10 && moon >= -2) return 'midautumn'
  return null
}

/** Câu mèo nói thêm theo mùa lễ và thời điểm trong ngày. */
export function seasonalLines(date: Date): string[] {
  const lines: string[] = []
  const festival = festivalAt(date)
  if (festival === 'christmas') lines.push('Giáng sinh an lành nha~ 🎄', 'Ông già Noel có ghé nhà mình không ta? 🎁', 'Lạnh lạnh, ôm mình cho ấm đi ❄️')
  if (festival === 'tet') lines.push('Chúc mừng năm mới! 🧧', 'Năm mới mình xin lì xì cá được không? 🐟', 'Hoa mai nở vàng cả nhà rồi nè 🌼')
  if (festival === 'midautumn') lines.push('Trăng rằm tròn quá à 🌕', 'Mình muốn ăn bánh trung thu~ 🥮', 'Rước đèn cùng mình đi! 🏮')
  const phase = dayPhaseAt(date)
  if (phase === 'dawn') lines.push('Chào buổi sáng! Hôm nay dậy sớm ghê ☀️')
  if (phase === 'dusk') lines.push('Hoàng hôn đẹp quá… 🌇')
  if (phase === 'night') lines.push('Khuya rồi, bạn nhớ ngủ sớm nha 🌙', 'Nhìn kìa, có sao lấp lánh ✨')
  return lines
}
