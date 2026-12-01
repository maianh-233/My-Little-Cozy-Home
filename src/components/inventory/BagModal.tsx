import { useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getItem, isCrop, itemsOf, type Category } from '../../features/catalog/items'
import { Modal } from '../common/Modal'
import { Tabs } from '../common/Tabs'
import { Coins, ItemThumb } from '../common/ItemThumb'
import type { Location } from '../../types/game'
import { t } from '../../i18n'

type BagTab = 'seed' | 'crop' | 'furniture' | 'garden' | 'collection'
const TABS: BagTab[] = ['seed', 'crop', 'furniture', 'garden', 'collection']

/** Đồ đặt được thuộc về nơi nào. */
const PLACE_AT: Partial<Record<Category, Location>> = { furniture: 'home', garden: 'garden' }

export function BagModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const coins = useGameStore((s) => s.save?.coins ?? 0)
  const [tab, setTab] = useState<BagTab>('seed')

  return (
    <Modal title={`🎒 ${t.bag.title}`} onClose={closePanel} aside={<Coins value={coins} />}>
      <Tabs tabs={TABS.map((key) => ({ key, label: t.bag.tabs[key] }))} active={tab} onChange={setTab} />
      {tab === 'collection' ? <Collection /> : <ItemList category={tab} />}
    </Modal>
  )
}

function ItemList({ category }: { category: Exclude<BagTab, 'collection'> }) {
  const inventory = useGameStore((s) => s.save?.inventory ?? {})
  const setLocation = useGameStore((s) => s.setLocation)
  const placeItem = useGameStore((s) => s.placeItem)
  const entries = Object.entries(inventory).filter(([id]) => getItem(id)?.category === category)
  const placeAt = PLACE_AT[category]

  if (entries.length === 0) return <p className="py-10 text-center font-bold text-cocoa-soft">{t.empty}</p>

  const place = (id: string) => {
    if (!placeAt) return
    setLocation(placeAt)
    placeItem(id)
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {entries.map(([id, count]) => {
        const item = getItem(id)!
        return (
          <li key={id} className="relative flex flex-col items-center rounded-3xl bg-white p-3 text-center shadow-cozy ring-2 ring-beige">
            <span className="absolute right-2 top-2 rounded-full bg-lavender px-2 text-xs font-extrabold">×{count}</span>
            <div className="grid h-20 w-full place-items-center">
              <ItemThumb id={id} className="max-h-20 max-w-full" />
            </div>
            <p className="mt-1 text-sm font-extrabold leading-tight">{item.name}</p>
            {isCrop(item) && <p className="text-xs font-bold text-cocoa-soft">🌼 {item.sell}</p>}
            {placeAt && (
              <button
                type="button"
                onClick={() => place(id)}
                className="mt-2 cursor-pointer rounded-full bg-mint px-3 py-1 text-xs font-extrabold shadow-cozy"
              >
                {t.place}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Collection() {
  const discovered = useGameStore((s) => s.save?.discovered ?? [])
  const crops = itemsOf('crop')
  return (
    <div>
      <p className="mb-3 text-sm font-bold text-cocoa-soft">{t.bag.collectionHint(discovered.length, crops.length)}</p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {crops.map((c) => {
          const known = discovered.includes(c.id)
          return (
            <li key={c.id} className="flex flex-col items-center rounded-3xl bg-white p-2 text-center shadow-cozy ring-2 ring-beige">
              <ItemThumb id={c.id} className="size-14" dim={!known} />
              <p className="mt-1 text-xs font-extrabold">{known ? c.name : t.bag.unknown}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
