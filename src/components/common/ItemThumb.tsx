import { memo } from 'react'
import { itemThumbSvg } from '../../game/art/itemArt'
import { svgDataUri } from '../../game/art/palette'

const uriCache = new Map<string, string>()
const uriOf = (id: string) => {
  let uri = uriCache.get(id)
  if (!uri) uriCache.set(id, (uri = svgDataUri(itemThumbSvg(id))))
  return uri
}

/** Ảnh thu nhỏ của vật phẩm, vẽ từ cùng hình SVG dùng trong game. */
export const ItemThumb = memo(function ItemThumb({
  id,
  className = 'size-16',
  dim = false,
}: {
  id: string
  className?: string
  /** Làm mờ thành bóng (món chưa khám phá). */
  dim?: boolean
}) {
  return (
    <img
      src={uriOf(id)}
      alt=""
      draggable={false}
      className={`object-contain ${dim ? 'opacity-30 brightness-0' : ''} ${className}`}
    />
  )
})

export function Coins({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-butter px-3 py-1 text-sm font-extrabold shadow-cozy ${className}`}>
      <span aria-hidden>🌼</span>
      {value}
    </span>
  )
}
