import { useGameStore, type Panel } from '../../stores/gameStore'
import { t } from '../../i18n'

/** Hàng nút ở góc trên bên phải: chuyển nơi, cửa hàng, túi đồ, tủ đồ, trang trí, thoát. */
export function MenuBar({ onExit }: { onExit: () => void }) {
  const location = useGameStore((s) => s.location)
  const decorMode = useGameStore((s) => s.decorMode)
  const setLocation = useGameStore((s) => s.setLocation)
  const setDecorMode = useGameStore((s) => s.setDecorMode)
  const openPanel = useGameStore((s) => s.openPanel)

  const open = (p: Panel) => () => openPanel(p)

  return (
    <nav className="pointer-events-auto flex gap-1.5 rounded-full bg-cream/90 p-1.5 shadow-cozy ring-2 ring-white backdrop-blur">
      <MenuButton
        icon={location === 'home' ? '🌷' : '🏡'}
        label={location === 'home' ? t.menu.garden : t.menu.house}
        onClick={() => setLocation(location === 'home' ? 'garden' : 'home')}
        color="bg-mint"
      />
      <MenuButton icon="🛍️" label={t.menu.shop} onClick={open('shop')} color="bg-butter" />
      <MenuButton icon="🎒" label={t.menu.bag} onClick={open('bag')} color="bg-peach" />
      <MenuButton icon="🎀" label={t.menu.wardrobe} onClick={open('wardrobe')} color="bg-pink" />
      <MenuButton icon="🛋️" label={t.menu.decor} onClick={() => setDecorMode(!decorMode)} color="bg-lavender" pressed={decorMode} />
      <MenuButton icon="🚪" label={t.menu.home} onClick={onExit} color="bg-white" />
    </nav>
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
      className="group flex w-12 cursor-pointer flex-col items-center transition hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-lavender-deep sm:w-14"
    >
      <span
        className={`grid size-10 place-items-center rounded-full text-xl shadow-cozy ring-2 transition sm:size-11 ${color} ${
          pressed ? 'ring-pink-deep' : 'ring-white'
        }`}
        aria-hidden
      >
        {icon}
      </span>
      <span className="mt-0.5 hidden text-[11px] font-extrabold lg:block">{label}</span>
    </button>
  )
}
