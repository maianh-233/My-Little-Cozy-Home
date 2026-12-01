import type { ItemDef } from '../../features/catalog/items'
import { FESTIVAL_ICON } from '../../features/seasons/seasons'
import { t } from '../../i18n'

/** Nhãn nhỏ ở góc thẻ cho đồ theo mùa lễ. */
export function SeasonBadge({ item }: { item: ItemDef }) {
  if (!('season' in item) || !item.season) return null
  return (
    <span
      className="absolute -right-1 -top-1 z-10 rounded-full bg-[#e8576f] px-2 py-0.5 text-[10px] font-extrabold whitespace-nowrap text-white shadow-cozy"
      title={t.seasons.festival[item.season]}
    >
      {FESTIVAL_ICON[item.season]} {t.seasons.badge}
    </span>
  )
}
