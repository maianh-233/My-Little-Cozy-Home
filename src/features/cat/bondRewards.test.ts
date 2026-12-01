import { describe, expect, it } from 'vitest'
import { BOND_LEVELS } from './catLogic'
import { bondItemLevel, dailyGift, grantBondItems, rewardsAt, unlockedTricks } from './bondRewards'
import { newlyUnlocked } from './bondRewardText'
import { createNewSave, normalizeSave } from '../../services/saveService'
import { getItem, isOnSale } from '../catalog/items'
import { buy } from '../shop/economy'
import { useGameStore } from '../../stores/gameStore'

const atLevel = (level: number) => ({ ...createNewSave('Bơ', 1), cat: { ...createNewSave('Bơ', 1).cat, bondPoints: BOND_LEVELS[level - 1] } })

describe('phần thưởng thân thiết', () => {
  it('trò mới mở dần theo cấp', () => {
    expect(unlockedTricks(1)).toEqual([])
    expect(unlockedTricks(2)).toEqual(['hop'])
    expect(unlockedTricks(6)).toEqual(['hop', 'spin', 'roll'])
    expect(unlockedTricks(10)).toContain('bow')
  })

  it('món ăn mở theo cấp trong bếp cũng hiện trong bảng phần thưởng', () => {
    expect(rewardsAt(3).some((r) => r.kind === 'recipe' && r.dish === 'dish_strawberry_cake')).toBe(true)
  })

  it('đồ độc quyền: không bán, chỉ nhận khi đủ cấp, nhận lại không bị trùng', () => {
    expect(bondItemLevel('neck_heart')).toBe(3)
    expect(bondItemLevel('hat_bow')).toBeNull()
    expect(isOnSale(getItem('hat_crown'))).toBe(false)
    expect(buy({ ...atLevel(1), coins: 9999 }, 'hat_crown').ok).toBe(false)

    expect(grantBondItems(atLevel(2)).owned).not.toContain('neck_heart')
    const lv5 = grantBondItems(atLevel(5))
    expect(lv5.owned).toEqual(expect.arrayContaining(['neck_heart', 'hat_star']))
    expect(lv5.owned).not.toContain('hat_crown')
    expect(grantBondItems(lv5)).toBe(lv5)
  })

  it('đồ độc quyền giữ được qua bản lưu và có thể đeo', () => {
    const s = { ...grantBondItems(atLevel(10)), outfit: { hat: 'hat_crown', neck: 'neck_heart' } }
    expect(normalizeSave(s)?.outfit).toEqual({ hat: 'hat_crown', neck: 'neck_heart' })
  })

  it('liệt kê đúng phần thưởng vừa mở khi nhảy nhiều cấp', () => {
    const kinds = newlyUnlocked(1, 3).map((r) => r.kind)
    expect(kinds).toEqual(expect.arrayContaining(['trick', 'item', 'recipe', 'lines']))
    expect(newlyUnlocked(5, 5)).toEqual([])
  })
})

describe('quà mỗi ngày', () => {
  const day = (d: number, h = 9) => new Date(2027, 2, d, h)

  it('chỉ có từ cấp 8', () => {
    expect(dailyGift(atLevel(7), day(1))).toBeNull()
    expect(dailyGift(atLevel(8), day(1))).not.toBeNull()
  })

  it('mỗi ngày một lần, sang ngày mới lại có', () => {
    const first = dailyGift(atLevel(8), day(1), () => 0)!
    expect(first.save.inventory[first.itemId]).toBeGreaterThan(0)
    expect(getItem(first.itemId)).toBeDefined()
    expect(dailyGift(first.save, day(1, 23))).toBeNull()
    expect(dailyGift(first.save, day(2, 0))).not.toBeNull()
  })

  it('ngày nhận quà được lưu lại', () => {
    const r = dailyGift(atLevel(8), day(1))!
    expect(normalizeSave(r.save)?.cat.giftDay).toBe('2027-03-01')
    expect(normalizeSave({ ...r.save, cat: { ...r.save.cat, giftDay: 'hôm qua' } })?.cat).not.toHaveProperty('giftDay')
  })
})

describe('lên cấp trong game', () => {
  it('vuốt ve tới cấp 3 thì nhận vòng tim và được báo phần thưởng', () => {
    const st = useGameStore.getState()
    st.startNewGame('Bơ')
    useGameStore.setState({ save: { ...useGameStore.getState().save!, cat: { ...useGameStore.getState().save!.cat, bondPoints: BOND_LEVELS[2] - 1 } } })
    expect(useGameStore.getState().reward('feed', 1_000_000)).toBe('ok')
    const s = useGameStore.getState()
    expect(s.save!.owned).toContain('neck_heart')
    expect(s.toasts.some((x) => x.text.includes('Vòng tim'))).toBe(true)
  })

  it('người chơi cũ đã thân thiết nhận bù đồ khi tiếp tục game', () => {
    useGameStore.getState().setExistingSave(atLevel(6))
    useGameStore.getState().continueGame()
    expect(useGameStore.getState().save!.owned).toEqual(expect.arrayContaining(['neck_heart', 'hat_star']))
  })
})
