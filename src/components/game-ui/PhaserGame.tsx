import { useEffect, useRef } from 'react'
import type Phaser from 'phaser'

/** Khung chứa canvas Phaser. Phaser được tải động để màn hình tiêu đề mở nhanh. */
export function PhaserGame() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let game: Phaser.Game | null = null
    let cancelled = false
    import('../../game/createGame').then(({ createGame }) => {
      if (!cancelled && ref.current) game = createGame(ref.current)
    })
    return () => {
      cancelled = true
      game?.destroy(true)
    }
  }, [])

  return <div ref={ref} className="absolute inset-0" aria-label="Ngôi nhà nhỏ" />
}
