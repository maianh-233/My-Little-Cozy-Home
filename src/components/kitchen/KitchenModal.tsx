import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getItem, isGoods } from '../../features/catalog/items'
import { isUnlocked, missingIngredients, RECIPES, type Recipe } from '../../features/kitchen/recipes'
import { Modal } from '../common/Modal'
import { Coins, ItemThumb } from '../common/ItemThumb'
import { CozyButton } from '../common/CozyButton'
import { sfx } from '../../services/audio'
import { t } from '../../i18n'

type Stage = { kind: 'list' } | { kind: 'stir'; recipe: Recipe } | { kind: 'oven'; recipe: Recipe } | { kind: 'done'; recipe: Recipe; qty: number; perfect: boolean }

/** Bếp: chọn công thức rồi làm bánh qua hai bước nhỏ (khuấy, canh lò). */
export function KitchenModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const coins = useGameStore((s) => s.save?.coins ?? 0)
  const [stage, setStage] = useState<Stage>({ kind: 'list' })

  return (
    <Modal title={`🍰 ${t.kitchen.title}`} onClose={closePanel} aside={<Coins value={coins} />}>
      {stage.kind === 'list' && <RecipeList onCook={(recipe) => setStage({ kind: 'stir', recipe })} />}
      {stage.kind === 'stir' && <StirStep recipe={stage.recipe} onDone={() => setStage({ kind: 'oven', recipe: stage.recipe })} />}
      {stage.kind === 'oven' && <OvenStep recipe={stage.recipe} onDone={(qty, perfect) => setStage({ kind: 'done', recipe: stage.recipe, qty, perfect })} />}
      {stage.kind === 'done' && <DoneStep {...stage} onAgain={() => setStage({ kind: 'list' })} />}
    </Modal>
  )
}

function unlockText(r: Recipe): string {
  const u = r.unlock
  switch (u.kind) {
    case 'start':
      return ''
    case 'bond':
      return t.kitchen.unlock.bond(u.level)
    case 'discover':
      return t.kitchen.unlock.discover(getItem(u.crop)?.name ?? '')
    case 'fish':
      return t.kitchen.unlock.fish(getItem(u.fish)?.name ?? '')
  }
}

function RecipeList({ onCook }: { onCook: (r: Recipe) => void }) {
  const save = useGameStore((s) => s.save)
  const openPanel = useGameStore((s) => s.openPanel)
  if (!save) return null

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {RECIPES.map((r) => {
        const dish = getItem(r.dish)
        const unlocked = isUnlocked(r, save)
        const missing = missingIngredients(r, save)
        const canCook = unlocked && Object.keys(missing).length === 0
        const cooked = save.journal.cooked[r.dish] ?? 0
        return (
          <li key={r.dish} className={`flex gap-3 rounded-3xl bg-white p-3 shadow-cozy ring-2 ring-beige ${unlocked ? '' : 'opacity-70'}`}>
            <ItemThumb id={r.dish} className="size-16 shrink-0" dim={!unlocked} />
            <div className="min-w-0 flex-1">
              <p className="font-extrabold leading-tight">{unlocked ? dish?.name : '???'}</p>
              {isGoods(dish) && dish.treat && unlocked && <p className="text-[11px] font-extrabold text-pink-deep">{t.kitchen.forCat}</p>}
              {unlocked ? (
                <>
                  <ul className="mt-1 flex flex-wrap gap-1">
                    {Object.entries(r.ingredients).map(([id, need]) => {
                      const have = save.inventory[id] ?? 0
                      return (
                        <li
                          key={id}
                          title={getItem(id)?.name}
                          className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${have >= need ? 'bg-mint/70' : 'bg-pink/40'}`}
                        >
                          <ItemThumb id={id} className="size-5" />
                          {Math.min(have, need)}/{need}
                        </li>
                      )
                    })}
                  </ul>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!canCook}
                      onClick={() => {
                        sfx('click')
                        onCook(r)
                      }}
                      className="cursor-pointer rounded-full bg-pink-deep px-4 py-1 text-sm font-extrabold text-white shadow-cozy disabled:cursor-not-allowed disabled:bg-cocoa/30"
                    >
                      {t.kitchen.cook}
                    </button>
                    {!canCook && (
                      <button
                        type="button"
                        onClick={() => openPanel('shop', { shopTab: 'ingredient' })}
                        className="cursor-pointer text-xs font-extrabold text-cocoa-soft underline decoration-dotted"
                      >
                        {t.kitchen.buyMissing}
                      </button>
                    )}
                    {cooked > 0 && <span className="ml-auto text-[11px] font-bold text-cocoa-soft">{t.kitchen.cooked(cooked)}</span>}
                  </div>
                </>
              ) : (
                <p className="mt-1 text-xs font-bold text-cocoa-soft">🔒 {unlockText(r)}</p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

const STIRS = 10

function StirStep({ recipe, onDone }: { recipe: Recipe; onDone: () => void }) {
  const [count, setCount] = useState(0)
  const [spin, setSpin] = useState(0)
  useEffect(() => {
    if (count >= STIRS) {
      const id = setTimeout(onDone, 400)
      return () => clearTimeout(id)
    }
  }, [count, onDone])

  const stir = () => {
    if (count >= STIRS) return
    sfx('blip')
    setCount((c) => c + 1)
    setSpin((s) => s + 40)
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <p className="font-extrabold">
        {getItem(recipe.dish)?.name} · {t.kitchen.stir}
      </p>
      <button
        type="button"
        onClick={stir}
        aria-label={t.kitchen.stir}
        className="relative grid size-48 cursor-pointer place-items-center rounded-full bg-lavender shadow-cozy ring-8 ring-white transition active:scale-95"
      >
        <span className="absolute inset-6 rounded-full bg-[#fff6e6] ring-4 ring-cocoa/20" />
        <span className="relative text-6xl transition-transform duration-200" style={{ transform: `rotate(${spin}deg)` }} aria-hidden>
          🥄
        </span>
      </button>
      <div className="h-3 w-64 overflow-hidden rounded-full bg-beige">
        <div className="h-full rounded-full bg-pink-deep transition-[width]" style={{ width: `${(count / STIRS) * 100}%` }} />
      </div>
      <p className="text-sm font-bold text-cocoa-soft">{t.kitchen.stirCount(count, STIRS)}</p>
    </div>
  )
}

/** Vùng "hoàn hảo" của kim lò (theo phần trăm). Rộng rãi cho dễ chịu. */
const SWEET = { from: 38, to: 66 }

function OvenStep({ recipe, onDone }: { recipe: Recipe; onDone: (qty: number, perfect: boolean) => void }) {
  const cook = useGameStore((s) => s.cook)
  const [pos, setPos] = useState(0)
  const posRef = useRef(0)
  const doneRef = useRef(false)

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const loop = (now: number) => {
      // Kim chạy qua lại, chậm rãi.
      const p = (Math.sin((now - start) / 700 - Math.PI / 2) + 1) * 50
      posRef.current = p
      setPos(p)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const takeOut = () => {
    if (doneRef.current) return
    doneRef.current = true
    const perfect = posRef.current >= SWEET.from && posRef.current <= SWEET.to
    const qty = cook(recipe.dish, perfect)
    sfx('ding')
    onDone(qty ?? 0, perfect)
  }

  return (
    <div className="flex flex-col items-center gap-5 py-6 text-center">
      <p className="font-extrabold">{t.kitchen.oven}</p>
      <div className="relative h-8 w-full max-w-md rounded-full bg-peach ring-4 ring-white shadow-cozy">
        <div className="absolute inset-y-0 rounded-full bg-pink" style={{ left: `${SWEET.from}%`, width: `${SWEET.to - SWEET.from}%` }} />
        <div className="absolute -top-2 h-12 w-2 -translate-x-1/2 rounded-full bg-cocoa" style={{ left: `${pos}%` }} />
      </div>
      <div className="text-6xl" aria-hidden>
        🔥
      </div>
      <CozyButton onClick={takeOut} autoFocus>
        {t.kitchen.takeOut}
      </CozyButton>
    </div>
  )
}

function DoneStep({ recipe, qty, perfect, onAgain }: { recipe: Recipe; qty: number; perfect: boolean; onAgain: () => void }) {
  const closePanel = useGameStore((s) => s.closePanel)
  const name = getItem(recipe.dish)?.name ?? ''
  return (
    <div className="flex animate-pop-in flex-col items-center gap-3 py-6 text-center">
      <ItemThumb id={recipe.dish} className="size-28 animate-float" />
      <p className="text-xl font-extrabold text-pink-deep">{perfect ? t.kitchen.perfect : t.kitchen.good}</p>
      <p className="font-bold">{t.kitchen.done(qty, name)}</p>
      <div className="mt-2 flex gap-3">
        <CozyButton variant="secondary" onClick={closePanel}>
          {t.close}
        </CozyButton>
        <CozyButton onClick={onAgain}>{t.kitchen.again}</CozyButton>
      </div>
    </div>
  )
}
