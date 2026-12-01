import { useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getItem, isOnSale, itemsOf, sellPrice, type Category, type ItemDef } from '../../features/catalog/items'
import { SeasonBadge } from '../common/SeasonBadge'
import { Modal } from '../common/Modal'
import { Tabs } from '../common/Tabs'
import { Coins, ItemThumb } from '../common/ItemThumb'
import { t } from '../../i18n'

type ShopTab = 'seed' | 'ingredient' | 'furniture' | 'surface' | 'garden' | 'outfit' | 'sell'

const TAB_CATEGORIES: Record<Exclude<ShopTab, 'sell'>, Category[]> = {
  seed: ['seed'],
  ingredient: ['ingredient'],
  furniture: ['furniture'],
  surface: ['wallpaper', 'floor'],
  garden: ['garden'],
  outfit: ['hat', 'neck'],
}

const TABS: ShopTab[] = ['seed', 'ingredient', 'furniture', 'surface', 'garden', 'outfit', 'sell']

const isShopTab = (v: string | null): v is ShopTab => !!v && (TABS as string[]).includes(v)

export function ShopModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const initialTab = useGameStore((s) => s.shopTab)
  const coins = useGameStore((s) => s.save?.coins ?? 0)
  const owned = useGameStore((s) => s.save?.owned)
  const [tab, setTab] = useState<ShopTab>(isShopTab(initialTab) ? initialTab : 'seed')

  return (
    <Modal title={`🛍️ ${t.shop.title}`} onClose={closePanel} aside={<Coins value={coins} />}>
      <Tabs tabs={TABS.map((key) => ({ key, label: t.shop.tabs[key] }))} active={tab} onChange={setTab} />
      {tab === 'sell' ? (
        <SellList />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {TAB_CATEGORIES[tab]
            .flatMap(itemsOf)
            // Đồ theo mùa chỉ bày khi đang đúng mùa lễ, trừ khi đã mua.
            .filter((i) => isOnSale(i) || isOwnedDefault(i) || !!owned?.includes(i.id))
            .map((item) => (
            <ShopCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </Modal>
  )
}

/** Giấy dán tường và sàn mặc định (giá 0) vẫn hiện để chọn lại. */
const isOwnedDefault = (i: ItemDef) => (i.category === 'wallpaper' || i.category === 'floor') && i.price === 0

function ShopCard({ item }: { item: ItemDef }) {
  const save = useGameStore((s) => s.save)
  const buy = useGameStore((s) => s.buy)
  const toast = useGameStore((s) => s.toast)
  const setSurface = useGameStore((s) => s.setSurface)
  const equip = useGameStore((s) => s.equip)
  if (!save) return null

  const unique = item.category === 'wallpaper' || item.category === 'floor' || item.category === 'hat' || item.category === 'neck'
  const owned = unique && save.owned.includes(item.id)
  const count = save.inventory[item.id] ?? 0
  const inUse =
    (item.category === 'wallpaper' && save.home.wallpaper === item.id) ||
    (item.category === 'floor' && save.home.floor === item.id) ||
    (item.category === 'hat' && save.outfit.hat === item.id) ||
    (item.category === 'neck' && save.outfit.neck === item.id)

  const doBuy = (qty = 1) => {
    if (buy(item.id, qty)) toast(t.toast.bought(qty > 1 ? `${qty} ${item.name}` : item.name), 'success')
  }
  const use = () => {
    if (item.category === 'wallpaper' || item.category === 'floor') setSurface(item.id)
    else if (item.category === 'hat' || item.category === 'neck') equip(item.category, item.id)
  }

  return (
    <li className="relative flex flex-col items-center rounded-3xl bg-white p-3 text-center shadow-cozy ring-2 ring-beige">
      <SeasonBadge item={item} />
      <div className="grid h-20 w-full place-items-center">
        <ItemThumb id={item.id} className="max-h-20 max-w-full" />
      </div>
      <p className="mt-1 min-h-10 text-sm font-extrabold leading-tight">{item.name}</p>
      {!unique && count > 0 && <p className="text-xs font-bold text-cocoa-soft">{t.bag.title}: {count}</p>}
      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {owned ? (
          <button
            type="button"
            disabled={inUse}
            onClick={use}
            className="cursor-pointer rounded-full bg-mint px-3 py-1 text-xs font-extrabold shadow-cozy disabled:cursor-default disabled:opacity-70"
          >
            {inUse ? `✓ ${t.using}` : t.use}
          </button>
        ) : (
          <>
            <BuyButton price={item.price} affordable={save.coins >= item.price} onClick={() => doBuy(1)} />
            {(item.category === 'seed' || item.category === 'ingredient') && (
              <BuyButton price={item.price * 5} affordable={save.coins >= item.price * 5} onClick={() => doBuy(5)} label="×5" />
            )}
          </>
        )}
      </div>
    </li>
  )
}

function BuyButton({ price, affordable, onClick, label }: { price: number; affordable: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!affordable}
      className="cursor-pointer rounded-full bg-pink-deep px-3 py-1 text-xs font-extrabold text-white shadow-cozy transition hover:bg-[#d96a8b] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-cocoa/30"
    >
      {label ? `${label} ` : ''}🌼 {price}
    </button>
  )
}

function SellList() {
  const inventory = useGameStore((s) => s.save?.inventory ?? {})
  const sell = useGameStore((s) => s.sell)
  const crops = Object.entries(inventory).filter(([id]) => sellPrice(getItem(id)) > 0)

  return (
    <div>
      <p className="mb-3 text-sm font-bold text-cocoa-soft">{t.shop.sellHint}</p>
      {crops.length === 0 ? (
        <p className="py-8 text-center font-bold text-cocoa-soft">{t.empty}</p>
      ) : (
        <ul className="space-y-2">
          {crops.map(([id, count]) => {
            const item = getItem(id)
            const price = sellPrice(item)
            if (!item || price <= 0) return null
            return (
              <li key={id} className="flex items-center gap-3 rounded-3xl bg-white p-2 pr-3 shadow-cozy ring-2 ring-beige">
                <ItemThumb id={id} className="size-12" />
                <div className="flex-1">
                  <p className="font-extrabold">{item.name}</p>
                  <p className="text-xs font-bold text-cocoa-soft">
                    ×{count} · 🌼 {price}
                  </p>
                </div>
                <button type="button" onClick={() => sell(id, 1)} className="cursor-pointer rounded-full bg-butter px-3 py-1 text-xs font-extrabold shadow-cozy">
                  {t.sell} 1
                </button>
                <button type="button" onClick={() => sell(id, count)} className="cursor-pointer rounded-full bg-mint px-3 py-1 text-xs font-extrabold shadow-cozy">
                  {t.sellAll} (+{price * count})
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
