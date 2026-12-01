import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { useMediaQuery, WIDE_HUD } from '../../hooks/useMediaQuery'
import { CozyButton } from '../common/CozyButton'
import { t } from '../../i18n'

const STEPS = t.tour.steps

/** Vài thẻ giới thiệu ngắn cho người chơi mới. Có thể xem lại trong Cài đặt. */
export function Tour() {
  const name = useGameStore((s) => s.save?.cat.name ?? '')
  const setTour = useGameStore((s) => s.setTour)
  const wide = useMediaQuery(WIDE_HUD)
  const [i, setI] = useState(0)
  const nextRef = useRef<HTMLButtonElement>(null)
  const step = STEPS[i]
  const last = i === STEPS.length - 1
  const close = () => setTour(false)

  useEffect(() => {
    nextRef.current?.focus()
  }, [i])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTour(false)
      else if (e.key === 'ArrowRight') setI((v) => Math.min(v + 1, STEPS.length - 1))
      else if (e.key === 'ArrowLeft') setI((v) => Math.max(v - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setTour])

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 grid place-items-center bg-cocoa/20 p-4 backdrop-blur-[1px]">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        className="w-full max-w-sm animate-pop-in rounded-[2rem] bg-cream p-6 text-center shadow-cozy ring-4 ring-white short:p-4"
      >
        <div key={i} className="animate-pop-in">
          <p className="text-5xl short:text-4xl" aria-hidden>
            {step.icon}
          </p>
          <h2 id="tour-title" className="mt-2 text-xl font-extrabold text-pink-deep">
            {step.title()}
          </h2>
          <p className="mt-2 font-bold leading-relaxed text-cocoa">{step.text(name)}</p>
          {i === 2 && !wide && <p className="mt-2 text-sm font-bold text-cocoa-soft">{t.tour.moreHint}</p>}
        </div>

        <div className="mt-4 flex justify-center gap-1.5" aria-label={t.tour.step(i + 1, STEPS.length)}>
          {STEPS.map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-pink-deep' : 'w-2 bg-beige'}`} />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 short:mt-3">
          {i === 0 ? (
            <CozyButton variant="ghost" className="px-3 py-2 text-base" onClick={close}>
              {t.tour.skip}
            </CozyButton>
          ) : (
            <CozyButton variant="ghost" className="px-3 py-2 text-base" onClick={() => setI(i - 1)}>
              {t.tour.back}
            </CozyButton>
          )}
          <CozyButton ref={nextRef} className="px-6 py-2.5 text-base" onClick={() => (last ? close() : setI(i + 1))}>
            {last ? t.tour.done : t.tour.next}
          </CozyButton>
        </div>
      </section>
    </div>
  )
}
