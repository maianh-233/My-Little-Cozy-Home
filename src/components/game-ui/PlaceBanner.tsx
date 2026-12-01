import { useEffect, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import type { Location } from '../../types/game'
import { t } from '../../i18n'

const SHOW_MS = 1900

/** Biển tên nơi chốn hiện lên một lúc mỗi khi chuyển sang Nhà / Vườn / Bếp. */
export function PlaceBanner() {
  const location = useGameStore((s) => s.location)
  const [hiddenFor, setHiddenFor] = useState<Location | null>(null)

  useEffect(() => {
    const id = setTimeout(() => setHiddenFor(location), SHOW_MS)
    return () => clearTimeout(id)
  }, [location])

  if (hiddenFor === location) return null
  const place = t.places[location]
  return (
    <div key={location} aria-live="polite" className="pointer-events-none flex animate-banner flex-col items-center text-center">
      <p className="rounded-full bg-cream/90 px-6 py-2 text-2xl font-extrabold whitespace-nowrap text-pink-deep shadow-cozy ring-2 ring-white backdrop-blur short:text-lg phone:text-xl">
        <span aria-hidden>{place.icon}</span> {place.name}
      </p>
      <p className="mt-1 rounded-full whitespace-nowrap bg-white/70 px-3 py-0.5 text-xs font-bold text-cocoa-soft">{place.sub}</p>
    </div>
  )
}
