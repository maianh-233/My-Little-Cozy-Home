import { getItem } from '../catalog/items'
import { rewardsAt, type BondReward } from './bondRewards'
import { t } from '../../i18n'

/** Mô tả một phần thưởng thân thiết cho người chơi đọc. */
export function describeReward(r: BondReward): string {
  switch (r.kind) {
    case 'trick':
      return t.bond.reward.trick(t.bond.tricks[r.trick])
    case 'item':
      return t.bond.reward.item(getItem(r.item)?.name ?? r.item)
    case 'recipe':
      return t.bond.reward.recipe(getItem(r.dish)?.name ?? r.dish)
    case 'lines':
      return t.bond.reward.lines
    case 'gift':
      return t.bond.reward.gift
  }
}

/** Các phần thưởng vừa mở khi lên từ cấp `from` đến cấp `to`. */
export const newlyUnlocked = (from: number, to: number): BondReward[] =>
  Array.from({ length: Math.max(0, to - from) }, (_, i) => rewardsAt(from + 1 + i)).flat()
