import { useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getItem, itemsOf } from '../../features/catalog/items'
import { LOCATION_CATEGORY } from '../../features/home/placement'
import { placedOf } from '../../features/home/decorLogic'
import { ItemThumb } from '../common/ItemThumb'
import { Tabs } from '../common/Tabs'
import { t } from '../../i18n'

type DecorTab = 'items' | 'wallpaper' | 'floor'

/** Bảng trang trí ở đáy màn hình, thay cho thanh hành động khi đang trang trí. */
export function DecorPanel() {
  const location = useGameStore((s) => s.location)
  const selectedUid = useGameStore((s) => s.selectedUid)
  const setDecorMode = useGameStore((s) => s.setDecorMode)
  const [tab, setTab] = useState<DecorTab>('items')

  const tabs: { key: DecorTab; label: string }[] = [{ key: 'items', label: t.decor.yourItems }]
  if (location === 'home') tabs.push({ key: 'wallpaper', label: t.decor.wallpaper }, { key: 'floor', label: t.decor.floor })

  return (
    // Màn hình rộng hoặc thấp: cột bên phải để không che sàn. Màn hình hẹp dọc: dải gọn ở đáy.
    <div
      className="pointer-events-auto absolute inset-x-2 bottom-2 flex max-h-[42%] animate-pop-in flex-col rounded-[2rem] bg-cream/95 p-3 shadow-cozy ring-4 ring-white backdrop-blur
        lg:inset-x-auto lg:bottom-3 lg:right-3 lg:top-36 lg:max-h-none lg:w-80
        short:inset-x-auto short:bottom-2 short:right-2 short:top-[4.5rem] short:max-h-none short:w-64 short:p-2"
    >
      <div className="mb-2 flex items-center gap-2">
        <h2 className="text-lg font-extrabold text-pink-deep">🛋️ {t.decor.title}</h2>
        <p className="hidden flex-1 truncate text-xs font-bold text-cocoa-soft sm:block lg:hidden short:hidden">{t.decor.hint}</p>
        <button
          type="button"
          onClick={() => setDecorMode(false)}
          className="ml-auto cursor-pointer rounded-full bg-pink-deep px-5 py-1.5 font-extrabold text-white shadow-cozy active:translate-y-0.5"
        >
          ✓ {t.decor.done}
        </button>
      </div>
      {selectedUid && <SelectedToolbar uid={selectedUid} />}
      <Tabs tabs={tabs} active={tabs.some((x) => x.key === tab) ? tab : 'items'} onChange={setTab} />
      <p className="-mt-2 mb-2 hidden text-xs font-bold text-cocoa-soft lg:block">{t.decor.hint}</p>
      <div className="-mt-1 flex min-h-0 gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-3 lg:content-start lg:overflow-y-auto lg:overflow-x-hidden short:grid short:grid-cols-2 short:content-start short:overflow-y-auto short:overflow-x-hidden">
        {tab === 'items' || location !== 'home' ? <InventoryStrip /> : <SurfaceStrip kind={tab === 'wallpaper' ? 'wallpaper' : 'floor'} />}
      </div>
    </div>
  )
}

function SelectedToolbar({ uid }: { uid: string }) {
  const location = useGameStore((s) => s.location)
  const placed = useGameStore((s) => (s.save ? placedOf(s.save, location) : undefined))
  const flipItem = useGameStore((s) => s.flipItem)
  const storeItem = useGameStore((s) => s.storeItem)
  const select = useGameStore((s) => s.select)
  const entry = placed?.find((p) => p.uid === uid)
  if (!entry) return null
  const btn = 'cursor-pointer rounded-full bg-white px-3 py-1 text-sm font-extrabold shadow-cozy ring-2 ring-beige hover:bg-blush'
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2 rounded-2xl bg-lavender/60 px-3 py-2">
      <ItemThumb id={entry.itemId} className="size-9" />
      <span className="mr-auto font-extrabold">{getItem(entry.itemId)?.name}</span>
      <button type="button" className={btn} onClick={() => flipItem(uid)}>
        ↔ {t.decor.flip}
      </button>
      <button type="button" className={btn} onClick={() => storeItem(uid)}>
        🎒 {t.decor.store}
      </button>
      <button type="button" className={btn} onClick={() => select(null)} aria-label={t.close}>
        ✕
      </button>
    </div>
  )
}

function InventoryStrip() {
  const location = useGameStore((s) => s.location)
  const inventory = useGameStore((s) => s.save?.inventory ?? {})
  const placeItem = useGameStore((s) => s.placeItem)
  const openPanel = useGameStore((s) => s.openPanel)
  const category = LOCATION_CATEGORY[location]
  const entries = Object.entries(inventory).filter(([id]) => getItem(id)?.category === category)

  if (entries.length === 0) {
    return (
      <p className="flex items-center gap-3 py-2 text-sm font-bold text-cocoa-soft lg:col-span-3 lg:flex-col lg:items-start short:col-span-2 short:flex-col short:items-start">
        {t.decor.noItems}
        <button
          type="button"
          onClick={() => openPanel('shop', { shopTab: category })}
          className="cursor-pointer rounded-full bg-pink-deep px-3 py-1 text-xs font-extrabold text-white shadow-cozy"
        >
          🛍️ {t.menu.shop}
        </button>
      </p>
    )
  }
  return (
    <>
      {entries.map(([id, count]) => (
        <button
          key={id}
          type="button"
          onClick={() => placeItem(id)}
          title={getItem(id)?.name}
          className="relative flex w-24 shrink-0 cursor-pointer flex-col items-center rounded-2xl lg:w-auto short:w-auto bg-white p-1.5 shadow-cozy ring-2 ring-beige transition hover:-translate-y-0.5 hover:ring-pink"
        >
          <span className="absolute right-1 top-1 rounded-full bg-lavender px-1.5 text-[11px] font-extrabold">×{count}</span>
          <ItemThumb id={id} className="h-12 max-w-full" />
          <span className="mt-0.5 w-full truncate text-[11px] font-extrabold">{getItem(id)?.name}</span>
        </button>
      ))}
    </>
  )
}

function SurfaceStrip({ kind }: { kind: 'wallpaper' | 'floor' }) {
  const owned = useGameStore((s) => s.save?.owned ?? [])
  const current = useGameStore((s) => (kind === 'wallpaper' ? s.save?.home.wallpaper : s.save?.home.floor))
  const setSurface = useGameStore((s) => s.setSurface)
  const openPanel = useGameStore((s) => s.openPanel)
  return (
    <>
      {itemsOf(kind).map((item) => {
        const has = owned.includes(item.id)
        const active = current === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => (has ? setSurface(item.id) : openPanel('shop', { shopTab: 'surface' }))}
            aria-pressed={active}
            className={`flex w-28 shrink-0 cursor-pointer flex-col items-center rounded-2xl lg:w-auto short:w-auto bg-white p-1.5 shadow-cozy transition hover:-translate-y-0.5 ${
              active ? 'ring-4 ring-pink-deep' : 'ring-2 ring-beige'
            }`}
          >
            <ItemThumb id={item.id} className={`h-14 w-full rounded-xl ${has ? '' : 'opacity-50'}`} />
            <span className="mt-0.5 w-full truncate text-[11px] font-extrabold">{item.name}</span>
            {!has && <span className="text-[10px] font-extrabold text-pink-deep">🌼 {item.price}</span>}
          </button>
        )
      })}
    </>
  )
}
