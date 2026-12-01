import { useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getItem, isCrop, itemsOf } from '../../features/catalog/items'
import { BOUQUET_SIZE, VASES, type Vase } from '../../features/minigames/activities'
import { Modal } from '../common/Modal'
import { ItemThumb } from '../common/ItemThumb'
import { CozyButton } from '../common/CozyButton'
import { sfx } from '../../services/audio'
import { t } from '../../i18n'

const FLOWERS = itemsOf('crop').filter((c) => isCrop(c) && c.kind === 'flower')

/** Cắm hoa: chọn bình, cắm 3 bông từ vườn, được một bình hoa đặt trong nhà. */
export function FlowerGame() {
  const closePanel = useGameStore((s) => s.closePanel)
  const inventory = useGameStore((s) => s.save?.inventory ?? {})
  const arrange = useGameStore((s) => s.arrangeFlowers)
  const toast = useGameStore((s) => s.toast)
  const [vase, setVase] = useState<Vase>('pink')
  const [picked, setPicked] = useState<string[]>([])

  const left = (id: string) => (inventory[id] ?? 0) - picked.filter((p) => p === id).length
  const hasAny = FLOWERS.some((f) => (inventory[f.id] ?? 0) > 0)

  const add = (id: string) => {
    if (picked.length >= BOUQUET_SIZE || left(id) <= 0) return
    sfx('pop')
    setPicked([...picked, id])
  }

  const finish = () => {
    const itemId = arrange(vase, picked)
    if (!itemId) return
    sfx('harvest')
    toast(t.flowers.done(getItem(itemId)?.name ?? ''), 'success')
    setPicked([])
  }

  return (
    <Modal title={`💐 ${t.flowers.title}`} onClose={closePanel}>
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex flex-col items-center rounded-[2rem] bg-blush p-4 md:w-60">
          <div className="relative h-48 w-40">
            <ItemThumb id={`bouquet_${vase}`} className={`absolute inset-0 h-full w-full transition ${picked.length === BOUQUET_SIZE ? 'animate-pop-in' : 'opacity-25'}`} />
          </div>
          <div className="mt-2 flex justify-center gap-1.5">
            {Array.from({ length: BOUQUET_SIZE }, (_, i) => (
              <span key={i} className="grid size-12 place-items-center rounded-full border-2 border-dashed border-pink bg-white/70">
                {picked[i] && <ItemThumb id={picked[i]} className="size-10 animate-pop-in" />}
              </span>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <CozyButton variant="secondary" className="px-4 py-2 text-sm" onClick={() => setPicked([])} disabled={picked.length === 0}>
              {t.flowers.reset}
            </CozyButton>
            <CozyButton className="px-4 py-2 text-sm" onClick={finish} disabled={picked.length !== BOUQUET_SIZE}>
              {t.flowers.finish}
            </CozyButton>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <section>
            <h3 className="mb-2 font-extrabold">{t.flowers.pickVase}</h3>
            <div className="flex gap-2">
              {VASES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVase(v)}
                  aria-pressed={vase === v}
                  className={`flex cursor-pointer flex-col items-center rounded-2xl bg-white p-2 shadow-cozy transition hover:-translate-y-0.5 ${vase === v ? 'ring-4 ring-pink-deep' : 'ring-2 ring-beige'}`}
                >
                  <ItemThumb id={`bouquet_${v}`} className="h-16 w-12" />
                  <span className="text-[11px] font-extrabold">{t.flowers.vase[v]}</span>
                </button>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-2 font-extrabold">{t.flowers.pickFlowers}</h3>
            {!hasAny ? (
              <p className="font-bold text-cocoa-soft">{t.flowers.noFlowers}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {FLOWERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => add(f.id)}
                    disabled={left(f.id) <= 0 || picked.length >= BOUQUET_SIZE}
                    className="relative flex w-24 cursor-pointer flex-col items-center rounded-2xl bg-white p-2 shadow-cozy ring-2 ring-beige transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="absolute right-1 top-1 rounded-full bg-lavender px-1.5 text-[11px] font-extrabold">×{Math.max(0, left(f.id))}</span>
                    <ItemThumb id={f.id} className="size-12" />
                    <span className="text-[11px] font-extrabold">{f.name}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </Modal>
  )
}
