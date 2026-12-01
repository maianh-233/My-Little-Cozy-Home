import { useMemo } from 'react'
import { catPortrait, COAT_IDS } from '../../game/art/catArt'
import { svgDataUri } from '../../game/art/palette'
import type { CoatId } from '../../types/game'
import { t } from '../../i18n'

/** Hàng chân dung mèo theo từng màu lông để chọn. */
export function CoatPicker({ value, onChange }: { value: CoatId; onChange: (coat: CoatId) => void }) {
  const portraits = useMemo(() => Object.fromEntries(COAT_IDS.map((c) => [c, svgDataUri(catPortrait(undefined, 110, c))])), [])
  return (
    <div role="radiogroup" aria-label={t.coat.label} className="flex flex-wrap justify-center gap-2">
      {COAT_IDS.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          title={t.coat.names[c]}
          onClick={() => onChange(c)}
          className={`flex w-14 cursor-pointer flex-col items-center rounded-2xl p-1 transition hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-lavender-deep ${
            value === c ? 'bg-white shadow-cozy ring-3 ring-pink-deep' : 'bg-white/60 ring-2 ring-beige'
          }`}
        >
          <img src={portraits[c]} alt="" className="size-11" draggable={false} />
          <span className="text-[10px] leading-tight font-extrabold whitespace-nowrap">{t.coat.names[c]}</span>
        </button>
      ))}
    </div>
  )
}
