import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { PROP_TEXTURES } from '../../game/art/propsArt'
import { catPortrait } from '../../game/art/catArt'
import { svgDataUri } from '../../game/art/palette'
import { Modal } from '../common/Modal'
import { CozyButton } from '../common/CozyButton'
import { sfx } from '../../services/audio'
import { t } from '../../i18n'

const W = 480
const H = 320
const DURATION = 30
const CAT_W = 76

interface Ball {
  x: number
  y: number
  vy: number
  spin: number
  gold: boolean
}

const loadImg = (src: string) => {
  const img = new Image()
  img.src = src
  return img
}

type Phase = 'ready' | 'playing' | 'over'

/** Bắt len: di mèo để hứng cuộn len rơi. Không có mạng, không thua, chỉ có điểm. */
export function YarnGame() {
  const closePanel = useGameStore((s) => s.closePanel)
  const finishYarnGame = useGameStore((s) => s.finishYarnGame)
  const outfit = useGameStore((s) => s.save?.outfit)
  const coat = useGameStore((s) => s.save?.cat.coat)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<Phase>('ready')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [result, setResult] = useState<{ coins: number; newBest: boolean } | null>(null)

  // Vòng lặp trò chơi: dùng biến cục bộ, chỉ đẩy điểm và thời gian lên React.
  useEffect(() => {
    if (phase !== 'playing') return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const yarn = loadImg(svgDataUri(PROP_TEXTURES.yarn))
    const sparkle = loadImg(svgDataUri(PROP_TEXTURES.sparkle))
    const cat = loadImg(svgDataUri(catPortrait(outfit ?? { hat: null, neck: null }, 110, coat)))
    let catX = W / 2
    let target = W / 2
    let points = 0
    let spawn = 0
    const balls: Ball[] = []
    const keys = { left: false, right: false }
    const start = performance.now()
    let last = start
    let raf = 0

    const toLocal = (clientX: number) => {
      const r = canvas.getBoundingClientRect()
      return ((clientX - r.left) / r.width) * W
    }
    const onMove = (e: PointerEvent) => {
      target = toLocal(e.clientX)
    }
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keys.left = down
      if (e.key === 'ArrowRight') keys.right = down
    }
    const kd = onKey(true)
    const ku = onKey(false)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onMove)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const elapsed = (now - start) / 1000
      const remaining = Math.max(0, DURATION - elapsed)

      if (keys.left) target -= 420 * dt
      if (keys.right) target += 420 * dt
      target = Math.min(W - CAT_W / 2, Math.max(CAT_W / 2, target))
      catX += (target - catX) * Math.min(1, dt * 14)

      // Len rơi nhanh dần theo thời gian.
      spawn -= dt
      if (spawn <= 0) {
        spawn = Math.max(0.35, 0.9 - elapsed * 0.015)
        balls.push({ x: 24 + Math.random() * (W - 48), y: -24, vy: 110 + Math.random() * 60 + elapsed * 4, spin: 0, gold: Math.random() < 0.08 })
      }
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i]
        b.y += b.vy * dt
        b.spin += dt * 4
        if (b.y > H - 62 && b.y < H - 30 && Math.abs(b.x - catX) < CAT_W / 2 + 6) {
          points += b.gold ? 3 : 1
          sfx(b.gold ? 'coin' : 'blip')
          balls.splice(i, 1)
          setScore(points)
        } else if (b.y > H + 30) {
          balls.splice(i, 1)
        }
      }

      // Vẽ
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#fff8ef'
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = '#f3e3cc'
      ctx.fillRect(0, H - 22, W, 22)
      for (const b of balls) {
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.spin)
        ctx.drawImage(b.gold ? sparkle : yarn, -18, -18, 36, 36)
        ctx.restore()
      }
      ctx.drawImage(cat, catX - CAT_W / 2, H - 92, CAT_W, CAT_W)

      setTimeLeft(Math.ceil(remaining))
      if (remaining <= 0) {
        setResult(finishYarnGame(points))
        setPhase('over')
        sfx('harvest')
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onMove)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
    }
  }, [phase, finishYarnGame, outfit, coat])

  const start = () => {
    setScore(0)
    setTimeLeft(DURATION)
    setResult(null)
    setPhase('playing')
  }

  return (
    <Modal title={`🧶 ${t.yarn.title}`} onClose={closePanel} size="lg">
      <div className="flex flex-col items-center gap-3">
        <div className="flex w-full justify-between font-extrabold" style={{ maxWidth: 'min(480px, calc((100dvh - 12rem) * 1.5))' }}>
          <span>{t.yarn.score(score)}</span>
          <span>{t.yarn.time(timeLeft)}</span>
        </div>
        <div className="relative w-full" style={{ maxWidth: 'min(480px, calc((100dvh - 12rem) * 1.5))' }}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="aspect-[3/2] w-full touch-none rounded-[1.5rem] bg-cream shadow-cozy ring-4 ring-white"
          />
          {phase !== 'playing' && (
            <div className="absolute inset-0 grid place-items-center rounded-[1.5rem] bg-cream/85">
              <div className="flex flex-col items-center gap-3 p-4 text-center">
                {phase === 'over' && result ? (
                  <>
                    <p className="text-lg font-extrabold text-pink-deep">{t.yarn.result(score, result.coins)}</p>
                    {result.newBest && <p className="font-extrabold">{t.yarn.newBest}</p>}
                  </>
                ) : (
                  <p className="font-bold text-cocoa-soft">{t.yarn.hint}</p>
                )}
                <CozyButton onClick={start} autoFocus>
                  {phase === 'over' ? t.yarn.again : t.yarn.start}
                </CozyButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
