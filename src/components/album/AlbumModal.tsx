import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { getPhoto, deletePhoto } from '../../services/photoStore'
import { MAX_NOTE, MAX_STICKERS, STICKERS } from '../../features/journal/photos'
import { RECIPES } from '../../features/kitchen/recipes'
import { FISH } from '../../features/minigames/activities'
import { BUTTERFLIES } from '../../features/garden/butterflies'
import { getItem, itemsOf } from '../../features/catalog/items'
import { newUid } from '../../features/home/placement'
import { butterflySvg } from '../../game/art/itemArt'
import { svgDataUri } from '../../game/art/palette'
import type { PhotoMeta, Sticker } from '../../types/game'
import { Modal } from '../common/Modal'
import { Tabs } from '../common/Tabs'
import { ItemThumb } from '../common/ItemThumb'
import { t } from '../../i18n'

type AlbumTab = 'photos' | 'moments' | 'notebook'

/** Vị trí ngẫu nhiên quanh tâm ảnh cho nhãn dán mới. */
const jitter = () => 50 + (Math.random() - 0.5) * 30

const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' })

/** Sổ kỷ niệm: ảnh chụp, các khoảnh khắc đáng nhớ và sổ tay bộ sưu tập. */
export function AlbumModal() {
  const closePanel = useGameStore((s) => s.closePanel)
  const [tab, setTab] = useState<AlbumTab>('photos')
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <Modal title={`📔 ${t.album.title}`} onClose={closePanel}>
      {openId ? (
        <PhotoDetail id={openId} onBack={() => setOpenId(null)} />
      ) : (
        <>
          <Tabs tabs={(['photos', 'moments', 'notebook'] as const).map((key) => ({ key, label: t.album.tabs[key] }))} active={tab} onChange={setTab} />
          {tab === 'photos' && <PhotoGrid onOpen={setOpenId} />}
          {tab === 'moments' && <Moments />}
          {tab === 'notebook' && <Notebook />}
        </>
      )}
    </Modal>
  )
}

/** Tải ảnh từ IndexedDB thành URL hiển thị được, tự dọn khi không dùng nữa. */
function usePhotoUrl(id: string): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    let created: string | null = null
    getPhoto(id).then((blob) => {
      if (!alive || !blob) return
      created = URL.createObjectURL(blob)
      setUrl(created)
    })
    return () => {
      alive = false
      if (created) URL.revokeObjectURL(created)
    }
  }, [id])
  return url
}

function StickerLayer({ stickers, size = 'text-2xl' }: { stickers: Sticker[]; size?: string }) {
  return (
    <>
      {stickers.map((s) => (
        <span key={s.id} className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 drop-shadow ${size}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-hidden>
          {s.emoji}
        </span>
      ))}
    </>
  )
}

function PhotoGrid({ onOpen }: { onOpen: (id: string) => void }) {
  const photos = useGameStore((s) => s.save?.photos ?? [])
  if (photos.length === 0) return <p className="py-10 text-center font-bold text-cocoa-soft">{t.album.noPhotos}</p>
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {photos.map((p, i) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => onOpen(p.id)}
            className="w-full cursor-pointer rounded-2xl bg-white p-2 pb-3 text-left shadow-cozy ring-2 ring-beige transition hover:-translate-y-1"
            style={{ rotate: `${((i % 3) - 1) * 1.5}deg` }}
          >
            <PhotoImage meta={p} small />
            <p className="mt-1.5 truncate text-xs font-extrabold">{p.note || dateFmt.format(p.createdAt)}</p>
          </button>
        </li>
      ))}
    </ul>
  )
}

function PhotoImage({ meta, small = false }: { meta: PhotoMeta; small?: boolean }) {
  const url = usePhotoUrl(meta.id)
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-blush">
      {url && <img src={url} alt={meta.note || dateFmt.format(meta.createdAt)} className="h-full w-full object-cover" draggable={false} />}
      <StickerLayer stickers={meta.stickers} size={small ? 'text-base' : 'text-3xl'} />
    </div>
  )
}

function PhotoDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const meta = useGameStore((s) => s.save?.photos.find((p) => p.id === id))
  const setNote = useGameStore((s) => s.setPhotoNote)
  const setStickers = useGameStore((s) => s.setPhotoStickers)
  const removePhoto = useGameStore((s) => s.removePhoto)
  const url = usePhotoUrl(id)
  const frameRef = useRef<HTMLDivElement>(null)
  const drag = useRef<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [note, setLocalNote] = useState(meta?.note ?? '')

  // Lưu ghi chú sau khi ngừng gõ một chút.
  useEffect(() => {
    if (!meta || note === meta.note) return
    const h = setTimeout(() => setNote(id, note), 400)
    return () => clearTimeout(h)
  }, [note, meta, id, setNote])

  if (!meta) return null

  const addSticker = (emoji: string) => {
    if (meta.stickers.length >= MAX_STICKERS) return
    setStickers(id, [...meta.stickers, { id: newUid(), emoji, x: jitter(), y: jitter() }])
  }
  const moveTo = (e: ReactPointerEvent) => {
    const r = frameRef.current?.getBoundingClientRect()
    if (!drag.current || !r) return
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    setStickers(id, meta.stickers.map((s) => (s.id === drag.current ? { ...s, x, y } : s)))
  }

  const remove = async () => {
    removePhoto(id)
    await deletePhoto(id)
    onBack()
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={onBack} className="cursor-pointer text-sm font-extrabold text-cocoa-soft">
        ← {t.album.back}
      </button>
      <div
        ref={frameRef}
        className="relative aspect-video touch-none overflow-hidden rounded-2xl bg-blush shadow-cozy ring-4 ring-white"
        onPointerMove={moveTo}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        {url && <img src={url} alt={meta.note || dateFmt.format(meta.createdAt)} className="h-full w-full object-cover" draggable={false} />}
        {meta.stickers.map((s) => (
          <button
            key={s.id}
            type="button"
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab text-4xl drop-shadow active:cursor-grabbing"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = s.id
            }}
            onPointerMove={moveTo}
            onPointerUp={() => (drag.current = null)}
            onDoubleClick={() => setStickers(id, meta.stickers.filter((x) => x.id !== s.id))}
            aria-label={s.emoji}
          >
            {s.emoji}
          </button>
        ))}
        <span className="absolute bottom-2 right-3 rounded-full bg-white/80 px-2 text-xs font-extrabold">
          {dateFmt.format(meta.createdAt)} · {timeFmt.format(meta.createdAt)}
        </span>
      </div>

      <section>
        <h3 className="text-sm font-extrabold">{t.album.stickers}</h3>
        <p className="mb-1 text-xs font-bold text-cocoa-soft">{t.album.stickerHint}</p>
        <div className="flex flex-wrap gap-1.5">
          {STICKERS.map((e) => (
            <button key={e} type="button" onClick={() => addSticker(e)} className="grid size-10 cursor-pointer place-items-center rounded-xl bg-white text-2xl shadow-cozy ring-2 ring-beige hover:bg-blush">
              {e}
            </button>
          ))}
        </div>
      </section>

      <label className="block">
        <span className="text-sm font-extrabold">{t.album.note}</span>
        <textarea
          value={note}
          maxLength={MAX_NOTE}
          onChange={(e) => setLocalNote(e.target.value)}
          placeholder={t.album.notePlaceholder}
          rows={2}
          className="mt-1 w-full resize-none rounded-2xl bg-white p-3 font-bold text-cocoa ring-2 ring-beige outline-none focus:ring-pink"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        {url && (
          <a
            href={url}
            download={`cozy-home-${dateFmt.format(meta.createdAt).replaceAll('/', '-')}.jpg`}
            className="rounded-full bg-mint px-4 py-1.5 text-sm font-extrabold shadow-cozy"
          >
            ⬇ {t.album.download}
          </a>
        )}
        {confirming ? (
          <span className="flex items-center gap-2 text-sm font-bold">
            {t.album.deleteConfirm}
            <button type="button" onClick={remove} className="cursor-pointer rounded-full bg-pink-deep px-3 py-1 font-extrabold text-white">
              {t.album.delete}
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="cursor-pointer rounded-full bg-white px-3 py-1 font-extrabold ring-2 ring-beige">
              {t.back}
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-sm font-extrabold shadow-cozy ring-2 ring-beige">
            🗑 {t.album.delete}
          </button>
        )}
      </div>
    </div>
  )
}

function milestoneText(id: string): string {
  const m = t.album.milestones
  if (id.startsWith('bond-')) return m.bond(Number(id.slice(5)))
  const text = (m as Record<string, unknown>)[id]
  return typeof text === 'string' ? text : id
}

function Moments() {
  const milestones = useGameStore((s) => s.save?.journal.milestones ?? [])
  const sorted = useMemo(() => [...milestones].sort((a, b) => b.at - a.at), [milestones])
  return (
    <ol className="relative ml-3 space-y-3 border-l-4 border-dotted border-pink pl-5">
      {sorted.map((m) => (
        <li key={m.id} className="relative">
          <span className="absolute -left-[1.85rem] top-1 grid size-5 place-items-center rounded-full bg-pink-deep text-[10px] text-white" aria-hidden>
            ♡
          </span>
          <p className="font-extrabold">{milestoneText(m.id)}</p>
          <p className="text-xs font-bold text-cocoa-soft">{dateFmt.format(m.at)}</p>
        </li>
      ))}
    </ol>
  )
}

function Section({ title, done, total, children }: { title: string; done: number; total: number; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 flex justify-between font-extrabold">
        {title}
        <span className="text-sm text-cocoa-soft">
          {done}/{total}
        </span>
      </h3>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">{children}</ul>
    </section>
  )
}

function Cell({ known, label, count, children }: { known: boolean; label: string; count?: number; children: ReactNode }) {
  return (
    <li className="relative flex flex-col items-center rounded-2xl bg-white p-1.5 text-center shadow-cozy ring-2 ring-beige" title={known ? label : '???'}>
      {children}
      <span className="w-full truncate text-[10px] font-extrabold">{known ? label : '???'}</span>
      {known && count !== undefined && count > 0 && <span className="absolute right-1 top-1 rounded-full bg-lavender px-1 text-[10px] font-extrabold">×{count}</span>}
    </li>
  )
}

function Notebook() {
  const save = useGameStore((s) => s.save)
  if (!save) return null
  const j = save.journal
  const crops = itemsOf('crop')
  return (
    <div className="space-y-5">
      <Section title={`🍪 ${t.album.recipes}`} done={RECIPES.filter((r) => j.cooked[r.dish]).length} total={RECIPES.length}>
        {RECIPES.map((r) => (
          <Cell key={r.dish} known={!!j.cooked[r.dish]} label={getItem(r.dish)?.name ?? ''} count={j.cooked[r.dish]}>
            <ItemThumb id={r.dish} className="size-11" dim={!j.cooked[r.dish]} />
          </Cell>
        ))}
      </Section>
      <Section title={`🎣 ${t.album.fish}`} done={FISH.filter((f) => j.fish[f.id]).length} total={FISH.length}>
        {FISH.map((f) => (
          <Cell key={f.id} known={!!j.fish[f.id]} label={f.name} count={j.fish[f.id]}>
            <ItemThumb id={f.id} className="size-11" dim={!j.fish[f.id]} />
          </Cell>
        ))}
      </Section>
      <Section title={`🦋 ${t.album.butterflies}`} done={j.butterflies.length} total={BUTTERFLIES.length}>
        {BUTTERFLIES.map((b) => {
          const known = j.butterflies.includes(b.id)
          return (
            <Cell key={b.id} known={known} label={b.name}>
              <img src={svgDataUri(butterflySvg(b.texture))} alt="" className={`size-11 object-contain ${known ? '' : 'opacity-30 brightness-0'}`} />
            </Cell>
          )
        })}
      </Section>
      <Section title={`🌷 ${t.album.crops}`} done={save.discovered.length} total={crops.length}>
        {crops.map((c) => (
          <Cell key={c.id} known={save.discovered.includes(c.id)} label={c.name}>
            <ItemThumb id={c.id} className="size-11" dim={!save.discovered.includes(c.id)} />
          </Cell>
        ))}
      </Section>
    </div>
  )
}
