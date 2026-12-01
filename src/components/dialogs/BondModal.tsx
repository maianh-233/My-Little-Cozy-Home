import { useGameStore } from '../../stores/gameStore'
import { bondLevel, BOND_LEVELS } from '../../features/cat/catLogic'
import { MAX_BOND_LEVEL, rewardsAt, type BondReward } from '../../features/cat/bondRewards'
import { describeReward } from '../../features/cat/bondRewardText'
import { LEVEL_UP_COINS_PER_LEVEL } from '../../features/shop/economy'
import { Modal } from '../common/Modal'
import { ItemThumb } from '../common/ItemThumb'
import { t } from '../../i18n'

const ICON: Record<BondReward['kind'], string> = { trick: '🎪', item: '🎀', recipe: '🧁', lines: '💬', gift: '🎁' }

/** Bảng phần thưởng thân thiết: mỗi cấp mở ra điều gì. */
export function BondModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const cat = useGameStore((s) => s.save?.cat)
  if (!cat) return null
  const bond = bondLevel(cat.bondPoints)
  const levels = Array.from({ length: MAX_BOND_LEVEL - 1 }, (_, i) => i + 2)

  return (
    <Modal title={`💗 ${t.bond.title}`} onClose={closePanel} size="md">
      <p className="text-sm font-bold text-cocoa-soft">{t.bond.intro(cat.name)}</p>
      <p className="mt-2 rounded-full bg-blush px-4 py-1.5 text-center text-sm font-extrabold text-pink-deep">
        {t.bond.level(bond.level)} · {bond.next === null ? t.bond.maxed : t.bond.pointsToNext(bond.next - cat.bondPoints)}
      </p>

      <ol className="mt-4 space-y-2">
        {levels.map((level) => {
          const reached = bond.level >= level
          const isNext = bond.level + 1 === level
          const rewards = rewardsAt(level)
          return (
            <li
              key={level}
              className={`flex gap-3 rounded-2xl p-2.5 ring-2 ${reached ? 'bg-white ring-mint' : isNext ? 'bg-white ring-pink' : 'bg-white/50 ring-beige'}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold ${reached ? 'bg-mint' : 'bg-beige text-cocoa-soft'}`}
                aria-label={reached ? `${t.bond.level(level)} – ${t.bond.reached}` : t.bond.level(level)}
              >
                {reached ? '✓' : level}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-cocoa-soft">
                  {t.bond.level(level)} · {BOND_LEVELS[level - 1]} 💗{isNext && <span className="ml-1 text-pink-deep">← {t.bond.current}</span>}
                </p>
                <ul className={`mt-0.5 space-y-0.5 text-sm font-bold ${reached ? '' : 'opacity-70'}`}>
                  {rewards.map((r, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      {r.kind === 'item' || r.kind === 'recipe' ? (
                        <ItemThumb id={r.kind === 'item' ? r.item : r.dish} className="size-7 shrink-0" />
                      ) : (
                        <span aria-hidden>{ICON[r.kind]}</span>
                      )}
                      <span className="min-w-0">{describeReward(r)}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-1.5 text-cocoa-soft">
                    <span aria-hidden>🌼</span>
                    <span>{t.bond.coins(level * LEVEL_UP_COINS_PER_LEVEL)}</span>
                  </li>
                </ul>
              </div>
            </li>
          )
        })}
      </ol>
    </Modal>
  )
}
