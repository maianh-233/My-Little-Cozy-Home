import { useMemo, useState, type FormEvent } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { catFrame, DEFAULT_COAT } from '../../game/art/catArt'
import { svgDataUri } from '../../game/art/palette'
import { CozyButton } from '../common/CozyButton'
import { CoatPicker } from '../common/CoatPicker'
import type { CoatId } from '../../types/game'
import { ImportSaveButton } from './BackupControls'
import { t } from '../../i18n'

const DECOR = ['🌷', '🌸', '✿', '♡', '🍓', '☁️', '🌼', '♡']

type Step = 'menu' | 'confirm-new' | 'name'

export function TitleScreen() {
  const existingSave = useGameStore((s) => s.existingSave)
  const startNewGame = useGameStore((s) => s.startNewGame)
  const continueGame = useGameStore((s) => s.continueGame)
  const [step, setStep] = useState<Step>('menu')
  const [name, setName] = useState('')
  const [coat, setCoat] = useState<CoatId>(DEFAULT_COAT)
  // Đang đặt tên thì xem trước màu lông vừa chọn, còn lại hiện bé mèo đang có.
  const shownCoat = step === 'name' ? coat : (existingSave?.cat.coat ?? DEFAULT_COAT)
  const catImg = useMemo(() => svgDataUri(catFrame('petted_0', undefined, shownCoat)), [shownCoat])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    startNewGame(name, coat)
  }

  return (
    <main className="relative grid h-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#fff8ef_0%,#fbe4ea_60%,#f6d3de_100%)] p-4">
      {DECOR.map((d, i) => (
        <span
          key={i}
          aria-hidden
          className="pointer-events-none absolute animate-float text-3xl opacity-60"
          style={{
            left: `${8 + ((i * 37) % 84)}%`,
            top: `${10 + ((i * 53) % 78)}%`,
            animationDelay: `${i * 0.4}s`,
          }}
        >
          {d}
        </span>
      ))}

      {/* Màn hình thấp (điện thoại xoay ngang): chia 2 cột để không bị cắt mất nút. */}
      <section className="relative w-full max-w-md animate-pop-in rounded-[2.5rem] bg-cream/90 px-8 pb-8 pt-6 text-center shadow-cozy ring-4 ring-white backdrop-blur short:grid short:max-w-2xl short:grid-cols-2 short:items-center short:gap-6 short:px-6 short:py-5">
        <div>
          <img src={catImg} alt="" className="mx-auto -mt-2 h-36 animate-float short:mt-0 short:h-24" draggable={false} />
          <h1 className="text-4xl font-extrabold tracking-tight text-pink-deep short:text-3xl">🌷 {t.title}</h1>
          <p className="mt-1 font-bold text-cocoa-soft">{t.subtitle}</p>
        </div>

        <div>
          <div className="mt-7 flex flex-col items-center gap-3 short:mt-0">
            {step === 'menu' && (
              <>
                {existingSave && (
                  <CozyButton className="w-64" onClick={continueGame} autoFocus>
                    {t.continueAs(existingSave.cat.name)}
                  </CozyButton>
                )}
                <CozyButton
                  className="w-64"
                  variant={existingSave ? 'secondary' : 'primary'}
                  onClick={() => setStep(existingSave ? 'confirm-new' : 'name')}
                  autoFocus={!existingSave}
                >
                  {t.newGame}
                </CozyButton>
                <ImportSaveButton variant="ghost" label={t.backup.importShort} className="px-4 py-1.5 text-sm" />
              </>
            )}

            {step === 'confirm-new' && (
              <div className="animate-pop-in">
                <p className="mb-4 font-bold">{t.newGameConfirm}</p>
                <div className="flex justify-center gap-3">
                  <CozyButton variant="secondary" onClick={() => setStep('menu')}>
                    {t.back}
                  </CozyButton>
                  <CozyButton onClick={() => setStep('name')}>{t.newGame}</CozyButton>
                </div>
              </div>
            )}

            {step === 'name' && (
              <form onSubmit={submit} className="flex w-full animate-pop-in flex-col items-center gap-3">
                <label htmlFor="cat-name" className="font-bold">
                  {t.namePrompt}
                </label>
                <input
                  id="cat-name"
                  autoFocus
                  maxLength={20}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-64 rounded-full bg-white px-5 py-3 text-center text-lg font-bold text-cocoa ring-2 ring-pink outline-none placeholder:text-cocoa/30 focus:ring-4 focus:ring-pink-deep/60 short:py-2"
                />
                <CoatPicker value={coat} onChange={setCoat} />
                <div className="flex gap-3">
                  <CozyButton variant="ghost" onClick={() => setStep('menu')}>
                    {t.back}
                  </CozyButton>
                  <CozyButton type="submit">{t.nameConfirm}</CozyButton>
                </div>
              </form>
            )}
          </div>

          <p className="mt-7 text-sm font-semibold italic text-cocoa-soft short:mt-4">🌸 {t.tagline}</p>
        </div>
      </section>
    </main>
  )
}
