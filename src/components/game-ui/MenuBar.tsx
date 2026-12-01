import { useEffect, useRef, useState } from 'react'
import { useGameStore, type Panel } from '../../stores/gameStore'
import type { Location } from '../../types/game'
import { useMediaQuery, WIDE_HUD } from '../../hooks/useMediaQuery'
import { t } from '../../i18n'

const PLACES: { loc: Location; icon: string; label: string }[] = [
  { loc: 'home', icon: '🏡', label: t.menu.house },
  { loc: 'garden', icon: '🌷', label: t.menu.garden },
  { loc: 'kitchen', icon: '🍰', label: t.menu.kitchen },
]

interface Tool {
  icon: string
  label: string
  color: string
  onClick: () => void
  pressed?: boolean
}

/**
 * Góc trên bên phải: chọn nơi (Nhà / Vườn / Bếp) và các nút chức năng.
 * Màn hình nhỏ: các nút chức năng được gom vào nút "Thêm" để không tràn màn hình.
 */
export function MenuBar() {
  const location = useGameStore((s) => s.location)
  const decorMode = useGameStore((s) => s.decorMode)
  const setLocation = useGameStore((s) => s.setLocation)
  const setDecorMode = useGameStore((s) => s.setDecorMode)
  const setPhotoMode = useGameStore((s) => s.setPhotoMode)
  const openPanel = useGameStore((s) => s.openPanel)
  const wide = useMediaQuery(WIDE_HUD)
  const [open, setOpen] = useState(false)

  const panel = (p: Panel) => () => openPanel(p)
  const tools: Tool[] = [
    { icon: '🛍️', label: t.menu.shop, color: 'bg-butter', onClick: panel('shop') },
    { icon: '🎒', label: t.menu.bag, color: 'bg-peach', onClick: panel('bag') },
    { icon: '🎀', label: t.menu.wardrobe, color: 'bg-pink', onClick: panel('wardrobe') },
    { icon: '🛋️', label: t.menu.decor, color: 'bg-lavender', onClick: () => setDecorMode(!decorMode), pressed: decorMode },
    { icon: '🎮', label: t.menu.games, color: 'bg-mint', onClick: panel('games') },
    { icon: '📷', label: t.menu.photo, color: 'bg-white', onClick: () => setPhotoMode(true) },
    { icon: '📔', label: t.menu.album, color: 'bg-butter', onClick: panel('album') },
    { icon: '⚙️', label: t.menu.settings, color: 'bg-white', onClick: panel('settings') },
  ]

  return (
    <div className="pointer-events-auto relative z-20 flex flex-wrap items-start justify-end gap-2">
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
        {!wide && (
          <MenuButton icon={open ? '✕' : '☰'} label={t.menu.more} onClick={() => setOpen(!open)} color="bg-lavender" expanded={open} />
        )}
      </nav>
      {wide ? (
        <nav aria-label="Chức năng" className="flex gap-1 rounded-full bg-cream/90 p-1.5 shadow-cozy ring-2 ring-white backdrop-blur">
          {tools.map((tool) => (
            <MenuButton key={tool.label} {...tool} />
          ))}
        </nav>
      ) : (
        open && <ToolGrid tools={tools} onClose={() => setOpen(false)} />
      )}
    </div>
  )
}

/** Lưới nút chức năng (có nhãn) cho màn hình nhỏ. */
function ToolGrid({ tools, onClose }: { tools: Tool[]; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (ref.current?.contains(target) || target?.closest('[aria-label="Nơi"]')) return
      onClose()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [onClose])

  return (
    <nav
      ref={ref}
      aria-label="Chức năng"
      className="grid w-full max-w-[18rem] origin-top-right animate-pop-in grid-cols-4 gap-x-1 gap-y-2 rounded-3xl bg-cream/95 p-2.5 shadow-cozy ring-2 ring-white backdrop-blur"
    >
      {tools.map((tool) => (
        <MenuButton
          key={tool.label}
          {...tool}
          showLabel
          onClick={() => {
            tool.onClick()
            onClose()
          }}
        />
      ))}
    </nav>
  )
}

function MenuButton({
  icon,
  label,
  onClick,
  color,
  pressed,
  expanded,
  showLabel,
}: {
  icon: string
  label: string
  onClick: () => void
  color: string
  pressed?: boolean
  expanded?: boolean
  showLabel?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      className={`group flex ${showLabel ? 'w-full' : 'w-11 sm:w-12 xl:w-14'} cursor-pointer flex-col items-center transition hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-lavender-deep`}
    >
      <span
        className={`grid size-9 place-items-center rounded-full text-lg shadow-cozy ring-2 transition sm:size-10 ${color} ${
          pressed ? 'ring-pink-deep' : 'ring-white'
        }`}
        aria-hidden
      >
        {icon}
      </span>
      <span className={`mt-0.5 text-[10px] leading-tight font-extrabold whitespace-nowrap ${showLabel ? 'block' : 'hidden xl:block'}`}>{label}</span>
    </button>
  )
}
