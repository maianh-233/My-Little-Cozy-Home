import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from './gameStore'

beforeEach(() => {
  useGameStore.getState().startNewGame('Mochi')
})

describe('gameStore', () => {
  it('bắt đầu game mới với tên mèo', () => {
    const s = useGameStore.getState()
    expect(s.screen).toBe('playing')
    expect(s.save?.cat.name).toBe('Mochi')
  })

  it('cho ăn cộng chỉ số và bộ đếm', () => {
    const before = useGameStore.getState().save!
    expect(useGameStore.getState().reward('feed', 1000)).toBe('ok')
    const after = useGameStore.getState().save!
    expect(after.stats.meals).toBe(1)
    expect(after.cat.bondPoints).toBeGreaterThan(before.cat.bondPoints)
  })

  it('vuốt ve liên tục bị giới hạn bởi cooldown', () => {
    const { reward } = useGameStore.getState()
    expect(reward('pet', 10_000)).toBe('ok')
    expect(reward('pet', 10_500)).toBe('cooldown')
    expect(reward('pet', 11_300)).toBe('ok')
    expect(useGameStore.getState().save?.stats.pets).toBe(2)
  })

  it('ngủ thì hồi năng lượng', () => {
    const { setActivity, tick } = useGameStore.getState()
    const before = useGameStore.getState().save!.cat.stats.energy
    setActivity('sleeping')
    tick(10)
    expect(useGameStore.getState().save!.cat.stats.energy).toBeGreaterThan(before)
  })

  it('không trừ chỉ số khi người chơi rời game (tiếp tục game)', () => {
    const save = { ...useGameStore.getState().save!, lastPlayedAt: Date.now() - 3 * 86_400_000 }
    useGameStore.getState().setExistingSave(save)
    useGameStore.getState().continueGame()
    const s = useGameStore.getState()
    expect(s.save?.cat.stats).toEqual(save.cat.stats)
    expect(s.awayMs).toBeGreaterThan(2 * 86_400_000)
  })
})
