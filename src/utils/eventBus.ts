import type { CatCommand } from '../types/game'

/**
 * Kênh liên lạc giữa giao diện React và thế giới Phaser.
 * Tự viết thay vì dùng EventEmitter của Phaser để phần React không phải tải Phaser.
 */
interface Events {
  /** React → Phaser: người chơi bấm nút hành động. */
  command: CatCommand
  /** Phaser → React: cảnh ngôi nhà đã sẵn sàng. */
  ready: null
  /** React → Phaser: chụp ảnh màn hình game, trả ảnh qua callback. */
  snapshot: (blob: Blob | null) => void
}

type Handler<T> = (payload: T) => void

class EventBus {
  private handlers = new Map<keyof Events, Set<Handler<never>>>()

  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    let set = this.handlers.get(event)
    if (!set) this.handlers.set(event, (set = new Set()))
    set.add(handler as Handler<never>)
    return () => set.delete(handler as Handler<never>)
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    this.handlers.get(event)?.forEach((h) => (h as Handler<Events[K]>)(payload))
  }
}

export const gameBus = new EventBus()
