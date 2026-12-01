import { useGameStore } from '../../stores/gameStore'
import { getItem, isSeed } from '../../features/catalog/items'
import { Modal } from '../common/Modal'
import { ItemThumb } from '../common/ItemThumb'
import { CozyButton } from '../common/CozyButton'
import { t } from '../../i18n'

/** Chọn hạt giống để gieo vào ô đất vừa bấm. */
export function SeedPicker() {
  const plot = useGameStore((s) => s.seedPlot)
  const inventory = useGameStore((s) => s.save?.inventory ?? {})
  const closePanel = useGameStore((s) => s.closePanel)
  const openPanel = useGameStore((s) => s.openPanel)
  const plant = useGameStore((s) => s.plant)
  const toast = useGameStore((s) => s.toast)
  const seeds = Object.entries(inventory).filter(([id]) => isSeed(getItem(id)))

  const choose = (id: string) => {
    if (plot === null) return
    const seed = getItem(id)
    const crop = isSeed(seed) ? getItem(seed.crop) : undefined
    if (plant(plot, id)) {
      toast(t.toast.planted(crop?.name ?? ''), 'success')
      closePanel()
    }
  }

  return (
    <Modal title={`🌱 ${t.seeds.title}`} onClose={closePanel} size="md">
      {seeds.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <p className="font-bold">{t.seeds.none}</p>
          <CozyButton onClick={() => openPanel('shop', { shopTab: 'seed' })}>🛍️ {t.seeds.goShop}</CozyButton>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-3">
          {seeds.map(([id, count]) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => choose(id)}
                className="relative flex w-full cursor-pointer flex-col items-center rounded-3xl bg-white p-2 text-center shadow-cozy ring-2 ring-beige transition hover:-translate-y-0.5 hover:ring-pink focus-visible:outline-3 focus-visible:outline-lavender-deep"
              >
                <span className="absolute right-2 top-2 rounded-full bg-lavender px-2 text-xs font-extrabold">×{count}</span>
                <ItemThumb id={id} className="size-16" />
                <span className="mt-1 text-xs font-extrabold">{getItem(id)?.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
