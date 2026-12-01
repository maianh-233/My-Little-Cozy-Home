import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SaveData } from '../types/game'

const saveGame = vi.fn<(data: SaveData) => Promise<boolean>>()
vi.mock('./saveService', async (importOriginal) => ({ ...(await importOriginal<typeof import('./saveService')>()), saveGame }))

const { useGameStore } = await import('../stores/gameStore')
const { saveNow } = await import('./autosave')

/** saveGame chờ đến khi test gọi release(). */
function deferredSave() {
  const releases: ((ok: boolean) => void)[] = []
  saveGame.mockImplementation(() => new Promise<boolean>((r) => releases.push(r)))
  return {
    release: (ok = true) => releases.shift()!(ok),
    get pending() {
      return releases.length
    },
  }
}

const flush = () => new Promise((r) => setTimeout(r, 0))

beforeEach(() => {
  saveGame.mockReset()
  saveGame.mockResolvedValue(true)
  useGameStore.getState().startNewGame('Mochi')
})

describe('saveNow', () => {
  it('lưu khi có thay đổi rồi xóa cờ dirty', async () => {
    await saveNow()
    expect(saveGame).toHaveBeenCalledTimes(1)
    expect(useGameStore.getState().dirty).toBe(false)
  })

  it('không lưu khi không có gì thay đổi', async () => {
    await saveNow()
    await saveNow()
    expect(saveGame).toHaveBeenCalledTimes(1)
  })

  it('lưu thất bại thì vẫn giữ cờ dirty để lần sau thử lại', async () => {
    saveGame.mockResolvedValue(false)
    await saveNow()
    expect(useGameStore.getState().dirty).toBe(true)
  })

  it('thay đổi xảy ra trong lúc đang ghi vẫn được đánh dấu là chưa lưu', async () => {
    const d = deferredSave()
    const p = saveNow()
    useGameStore.getState().reward('feed', 1000)
    d.release()
    await p
    expect(useGameStore.getState().dirty).toBe(true)
    expect(useGameStore.getState().save?.stats.meals).toBe(1)
  })

  it('gọi lưu trong lúc đang ghi thì chờ xong rồi lưu bản mới nhất (ví dụ khi thoát game)', async () => {
    const d = deferredSave()
    const first = saveNow()
    useGameStore.getState().reward('feed', 1000)
    const second = saveNow()
    d.release()
    await flush()
    expect(d.pending).toBe(1)
    d.release()
    await Promise.all([first, second])
    expect(saveGame).toHaveBeenCalledTimes(2)
    expect(saveGame.mock.calls[1][0].stats.meals).toBe(1)
    expect(useGameStore.getState().dirty).toBe(false)
  })

  it('ghi thời điểm lưu vào lastPlayedAt', async () => {
    const before = Date.now()
    await saveNow()
    expect(saveGame.mock.calls[0][0].lastPlayedAt).toBeGreaterThanOrEqual(before)
    expect(useGameStore.getState().save!.lastPlayedAt).toBe(saveGame.mock.calls[0][0].lastPlayedAt)
  })
})
