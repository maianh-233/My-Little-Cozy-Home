import { useMemo } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { isOnSale, itemsOf } from '../../features/catalog/items'
import { SeasonBadge } from '../common/SeasonBadge'
import { bondItemLevel } from '../../features/cat/bondRewards'
import { catFrame } from '../../game/art/catArt'
import { svgDataUri } from '../../game/art/palette'
import { Modal } from '../common/Modal'
import { CoatPicker } from '../common/CoatPicker'
import { Coins, ItemThumb } from '../common/ItemThumb'
import type { Outfit } from '../../types/game'
import { t } from '../../i18n'

const SLOTS: (keyof Outfit)[] = ['hat', 'neck']

/** Tủ đồ: xem trước và thay trang phục cho mèo. */
export function WardrobeModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const save = useGameStore((s) => s.save)
  const setCoat = useGameStore((s) => s.setCoat)
  const outfit = save?.outfit
  const coat = save?.cat.coat
  const preview = useMemo(() => (outfit ? svgDataUri(catFrame('petted_0', outfit, coat)) : ''), [outfit, coat])
  if (!save || !outfit) return null

  return (
    <Modal title={`🎀 ${t.wardrobe.title}`} onClose={closePanel} aside={<Coins value={save.coins} />}>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="grid shrink-0 place-items-center rounded-[2rem] bg-blush p-4 sm:w-56">
          <img src={preview} alt={save.cat.name} className="w-44 animate-float" draggable={false} />
          <p className="mt-1 font-extrabold text-pink-deep">{save.cat.name}</p>
        </div>
        <div className="flex-1 space-y-4">
          <section>
            <h3 className="mb-2 font-extrabold">🎨 {t.coat.label}</h3>
            <CoatPicker value={save.cat.coat} onChange={setCoat} />
          </section>
          {SLOTS.map((slot) => (
            <SlotRow key={slot} slot={slot} />
          ))}
        </div>
      </div>
    </Modal>
  )
}

function SlotRow({ slot }: { slot: keyof Outfit }) {
  const save = useGameStore((s) => s.save)!
  const equip = useGameStore((s) => s.equip)
  const buy = useGameStore((s) => s.buy)
  const current = save.outfit[slot]
  // Đồ thân thiết chưa nhận vẫn hiện (có khóa) để người chơi biết mà mong chờ.
  const items = itemsOf(slot).filter((i) => save.owned.includes(i.id) || isOnSale(i) || bondItemLevel(i.id) !== null)

  const tile = (active: boolean) =>
    `relative flex w-full cursor-pointer flex-col items-center rounded-3xl bg-white p-2 text-center shadow-cozy transition hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-lavender-deep ${
      active ? 'ring-4 ring-pink-deep' : 'ring-2 ring-beige'
    }`

  return (
    <section>
      <h3 className="mb-2 font-extrabold">{t.wardrobe[slot]}</h3>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        <li>
          <button type="button" className={tile(current === null)} onClick={() => equip(slot, null)} aria-pressed={current === null}>
            <span className="grid size-14 place-items-center text-2xl" aria-hidden>
              ∅
            </span>
            <span className="text-xs font-extrabold">{t.wardrobe.none}</span>
          </button>
        </li>
        {items.map((item) => {
          const owned = save.owned.includes(item.id)
          const active = current === item.id
          const bondLock = owned ? null : bondItemLevel(item.id)
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`${tile(active)} ${owned ? '' : 'opacity-90'}`}
                aria-pressed={active}
                disabled={bondLock !== null || (!owned && save.coins < item.price)}
                title={bondLock !== null ? t.bond.lockedHint(bondLock) : undefined}
                onClick={() => {
                  if (owned || buy(item.id)) equip(slot, item.id)
                }}
              >
                <SeasonBadge item={item} />
                <ItemThumb id={item.id} className={`size-14 ${owned ? '' : 'grayscale-[40%]'}`} />
                <span className="text-xs font-extrabold leading-tight">{item.name}</span>
                {bondLock !== null ? (
                  <span className="mt-0.5 rounded-full bg-lavender px-2 text-[11px] font-extrabold">{t.bond.locked(bondLock)}</span>
                ) : (
                  !owned && <span className="mt-0.5 rounded-full bg-butter px-2 text-[11px] font-extrabold">🌼 {item.price}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
