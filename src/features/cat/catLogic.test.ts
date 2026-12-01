import { describe, expect, it } from 'vitest'
import { applyAction, bondLevel, DECAY_FLOOR, dominantNeed, tickStats } from './catLogic'

const base = { fullness: 80, mood: 80, energy: 80 }

describe('tickStats', () => {
  it('giảm chậm khi mèo thức', () => {
    const next = tickStats(base, 60, false)
    expect(next.fullness).toBeLessThan(80)
    expect(next.fullness).toBeGreaterThan(75)
    expect(next.energy).toBeLessThan(80)
  })

  it('không bao giờ tụt dưới mức sàn, dù trôi qua rất lâu', () => {
    const next = tickStats(base, 1_000_000, false)
    expect(next).toEqual({ fullness: DECAY_FLOOR, mood: DECAY_FLOOR, energy: DECAY_FLOOR })
  })

  it('giữ nguyên chỉ số đã ở dưới mức sàn', () => {
    expect(tickStats({ fullness: 10, mood: 10, energy: 10 }, 100, false).fullness).toBe(10)
  })

  it('hồi năng lượng khi ngủ, tối đa 100', () => {
    expect(tickStats({ ...base, energy: 30 }, 10, true).energy).toBeGreaterThan(30)
    expect(tickStats(base, 1000, true).energy).toBe(100)
  })

  it('bỏ qua thời gian âm', () => {
    expect(tickStats(base, -5, false)).toEqual(base)
  })
})

describe('applyAction', () => {
  it('cho ăn làm no bụng và tăng thân thiết', () => {
    const r = applyAction({ ...base, fullness: 30 }, 'feed')
    expect(r.stats.fullness).toBe(70)
    expect(r.bond).toBeGreaterThan(0)
  })

  it('không vượt quá 100', () => {
    expect(applyAction({ ...base, fullness: 95 }, 'feed').stats.fullness).toBe(100)
  })

  it('chơi tốn năng lượng nhưng không đẩy xuống dưới mức sàn', () => {
    expect(applyAction({ ...base, energy: 30 }, 'play').stats.energy).toBe(DECAY_FLOOR)
    expect(applyAction({ ...base, energy: 10 }, 'play').stats.energy).toBe(10)
  })
})

describe('bondLevel', () => {
  it('tính cấp và tiến độ', () => {
    expect(bondLevel(0)).toMatchObject({ level: 1, progress: 0 })
    expect(bondLevel(15).level).toBe(2)
    expect(bondLevel(27.5).progress).toBeCloseTo(0.5)
  })

  it('cấp tối đa có tiến độ đầy', () => {
    expect(bondLevel(99_999)).toMatchObject({ level: 10, next: null, progress: 1 })
  })
})

describe('dominantNeed', () => {
  it('ưu tiên buồn ngủ, rồi đói, rồi chán', () => {
    expect(dominantNeed({ fullness: 10, mood: 10, energy: 10 })).toBe('sleepy')
    expect(dominantNeed({ fullness: 10, mood: 10, energy: 90 })).toBe('hungry')
    expect(dominantNeed({ fullness: 90, mood: 10, energy: 90 })).toBe('bored')
    expect(dominantNeed(base)).toBe('content')
  })
})
