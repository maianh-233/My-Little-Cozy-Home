import { describe, expect, it } from 'vitest'
import { dayPhaseAt, festivalAt, seasonalLines } from './seasons'

const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min)

describe('ngày và đêm', () => {
  it('chia buổi theo giờ thật', () => {
    expect(dayPhaseAt(at(2026, 6, 1, 4, 59))).toBe('night')
    expect(dayPhaseAt(at(2026, 6, 1, 5))).toBe('dawn')
    expect(dayPhaseAt(at(2026, 6, 1, 7))).toBe('day')
    expect(dayPhaseAt(at(2026, 6, 1, 17, 30))).toBe('dusk')
    expect(dayPhaseAt(at(2026, 6, 1, 19, 30))).toBe('night')
    expect(dayPhaseAt(at(2026, 6, 1, 0))).toBe('night')
  })
})

describe('lễ hội', () => {
  it('Noel là cả tháng 12', () => {
    expect(festivalAt(at(2026, 12, 1))).toBe('christmas')
    expect(festivalAt(at(2026, 12, 31))).toBe('christmas')
    expect(festivalAt(at(2026, 11, 30))).toBeNull()
    expect(festivalAt(at(2027, 1, 1))).toBeNull()
  })

  it('Tết: 2 tuần trước đến mùng 7, theo âm lịch từng năm', () => {
    expect(festivalAt(at(2027, 2, 6))).toBe('tet') // mùng 1 Tết Đinh Mùi
    expect(festivalAt(at(2027, 1, 23))).toBe('tet')
    expect(festivalAt(at(2027, 1, 22))).toBeNull()
    expect(festivalAt(at(2027, 2, 12))).toBe('tet') // mùng 7
    expect(festivalAt(at(2027, 2, 13))).toBeNull()
    expect(festivalAt(at(2028, 1, 26))).toBe('tet')
  })

  it('Trung thu quanh rằm tháng Tám', () => {
    expect(festivalAt(at(2027, 9, 15))).toBe('midautumn')
    expect(festivalAt(at(2027, 9, 5))).toBe('midautumn')
    expect(festivalAt(at(2027, 9, 4))).toBeNull()
    expect(festivalAt(at(2027, 9, 18))).toBeNull()
  })

  it('năm chưa có trong bảng âm lịch thì không lỗi', () => {
    expect(festivalAt(at(2099, 2, 1))).toBeNull()
  })

  it('mèo có câu chúc theo mùa', () => {
    expect(seasonalLines(at(2026, 12, 24, 12)).some((l) => l.includes('Giáng sinh'))).toBe(true)
    expect(seasonalLines(at(2027, 2, 6, 23)).some((l) => l.includes('năm mới'))).toBe(true)
    expect(seasonalLines(at(2026, 6, 1, 12))).toEqual([])
  })
})

describe('đồ theo mùa lễ', async () => {
  const { getItem, isOnSale } = await import('../catalog/items')
  const { buy } = await import('../shop/economy')
  const { createNewSave } = await import('../../services/saveService')

  it('chỉ bán trong đúng mùa lễ', () => {
    expect(isOnSale(getItem('hat_santa'), at(2026, 12, 20))).toBe(true)
    expect(isOnSale(getItem('hat_santa'), at(2027, 3, 1))).toBe(false)
    expect(isOnSale(getItem('hat_mai'), at(2027, 2, 6))).toBe(true)
    expect(isOnSale(getItem('hat_bunny'), at(2027, 9, 15))).toBe(true)
    expect(isOnSale(getItem('hat_bow'), at(2027, 3, 1))).toBe(true)
  })

  it('không mua được ngoài mùa, đã mua thì giữ qua bản lưu', async () => {
    const { normalizeSave } = await import('../../services/saveService')
    const save = { ...createNewSave('Bơ', 1), coins: 1000 }
    expect(buy(save, 'hat_santa', 1, at(2027, 3, 1)).ok).toBe(false)
    const bought = buy(save, 'hat_santa', 1, at(2026, 12, 20))
    expect(bought.ok).toBe(true)
    if (bought.ok) expect(normalizeSave({ ...bought.save, outfit: { hat: 'hat_santa', neck: null } })?.outfit.hat).toBe('hat_santa')
  })
})
