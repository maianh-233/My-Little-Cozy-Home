import { useGameStore, type Panel } from '../../stores/gameStore'
import type { Location } from '../../types/game'
import { t } from '../../i18n'

const PLACES: { loc: Location; icon: string; label: string }[] = [
  { loc: 'home', icon: '🏡', label: t.menu.house },
  { loc: 'garden', icon: '🌷', label: t.menu.garden },
  { loc: 'kitchen', icon: '🍰', label: t.menu.kitchen },
]

/** Góc trên bên phải: chọn nơi (Nhà / Vườn / Bếp) và các nút chức năng. */
export function MenuBar() {
  const location = useGameStore((s) => s.location)
  const decorMode = useGameStore((s) => s.decorMode)
  const setLocation = useGameStore((s) => s.setLocation)
  const setDecorMode = useGameStore((s) => s.setDecorMode)
  const setPhotoMode = useGameStore((s) => s.setPhotoMode)
  const openPanel = useGameStore((s) => s.openPanel)

  const open = (p: Panel) => () => openPanel(p)

  return (
    <div className="pointer-events-auto flex flex-wrap items-start justify-end gap-2">
      <nav aria-label="Nơi" className="flex gap-1 rounded-full bg-cream/90 p-1.5 shadow-cozy ring-2 ring-white backdrop-blur">
        {PLACES.map((p) => (
          <MenuButton
            key={p.loc}
            icon={p.icon}
            label={p.label}
            onClick={() => setLocation(p.loc)}
            color={location === p.loc ? 'bg-pink' : 'bg-white'}
            pressed={location === p.loc}
          />
        ))}
      </nav>
      <nav aria-label="Chức năng" className="flex gap-1 rounded-full bg-cream/90 p-1.5 shadow-cozy ring-2 ring-white backdrop-blur">
        <MenuButton icon="🛍️" label={t.menu.shop} onClick={open('shop')} color="bg-butter" />
        <MenuButton icon="🎒" label={t.menu.bag} onClick={open('bag')} color="bg-peach" />
        <MenuButton icon="🎀" label={t.menu.wardrobe} onClick={open('wardrobe')} color="bg-pink" />
        <MenuButton icon="🛋️" label={t.menu.decor} onClick={() => setDecorMode(!decorMode)} color="bg-lavender" pressed={decorMode} />
        <MenuButton icon="🎮" label={t.menu.games} onClick={open('games')} color="bg-mint" />
        <MenuButton icon="📷" label={t.menu.photo} onClick={() => setPhotoMode(true)} color="bg-white" />
        <MenuButton icon="📔" label={t.menu.album} onClick={open('album')} color="bg-butter" />
        <MenuButton icon="⚙️" label={t.menu.settings} onClick={open('settings')} color="bg-white" />
      </nav>
    </div>
  )
}

function MenuButton({
  icon,
  label,
  onClick,
  color,
  pressed,
}: {
  icon: string
  label: string
  onClick: () => void
  color: string
  pressed?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className="group flex w-11 cursor-pointer flex-col items-center transition hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-lavender-deep sm:w-12 xl:w-14"
    >
      <span
        className={`grid size-9 place-items-center rounded-full text-lg shadow-cozy ring-2 transition sm:size-10 ${color} ${
          pressed ? 'ring-pink-deep' : 'ring-white'
        }`}
        aria-hidden
      >
        {icon}
      </span>
      <span className="mt-0.5 hidden text-[10px] font-extrabold xl:block">{label}</span>
    </button>
  )
}
