import { useGameStore } from '../../stores/gameStore'
import { YARN_GAME_ID } from '../../features/minigames/activities'
import { Modal } from '../common/Modal'
import { t } from '../../i18n'

/** Danh sách hoạt động nhỏ. Không có gì bắt buộc, chơi lúc nào cũng được. */
export function GamesModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const openPanel = useGameStore((s) => s.openPanel)
  const setLocation = useGameStore((s) => s.setLocation)
  const setPhotoMode = useGameStore((s) => s.setPhotoMode)
  const toast = useGameStore((s) => s.toast)
  const best = useGameStore((s) => s.save?.journal.bestScores[YARN_GAME_ID] ?? 0)

  const cards = [
    { key: 'fishing', icon: '🎣', color: 'bg-sky-100', ...t.games.fishing, run: () => openPanel('fishing') },
    { key: 'yarn', icon: '🧶', color: 'bg-pink/50', ...t.games.yarn, extra: best > 0 ? t.games.best(best) : '', run: () => openPanel('yarn') },
    { key: 'flowers', icon: '💐', color: 'bg-lavender/70', ...t.games.flowers, run: () => openPanel('flowers') },
    {
      key: 'baking',
      icon: '🧁',
      color: 'bg-butter/70',
      ...t.games.baking,
      run: () => {
        setLocation('kitchen')
        openPanel('kitchen')
      },
    },
    {
      key: 'butterflies',
      icon: '🦋',
      color: 'bg-mint/70',
      ...t.games.butterflies,
      run: () => {
        setLocation('garden')
        toast(t.games.butterflies.desc)
      },
    },
    { key: 'photo', icon: '📷', color: 'bg-peach', ...t.games.photo, run: () => setPhotoMode(true) },
  ]

  return (
    <Modal title={`🎮 ${t.games.title}`} onClose={closePanel}>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map((c) => (
          <li key={c.key}>
            <button
              type="button"
              onClick={c.run}
              className={`flex h-full w-full cursor-pointer flex-col items-center gap-1 rounded-3xl p-4 text-center shadow-cozy ring-2 ring-white transition hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-lavender-deep ${c.color}`}
            >
              <span className="text-4xl" aria-hidden>
                {c.icon}
              </span>
              <span className="font-extrabold">{c.name}</span>
              <span className="text-xs font-bold text-cocoa-soft">{c.desc}</span>
              {'extra' in c && c.extra && <span className="mt-1 rounded-full bg-white px-2 text-[11px] font-extrabold">{c.extra}</span>}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
