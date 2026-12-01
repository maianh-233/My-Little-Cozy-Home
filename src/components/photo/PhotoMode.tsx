import { useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { gameBus } from '../../utils/eventBus'
import { putPhoto } from '../../services/photoStore'
import { newUid } from '../../features/home/placement'
import { sfx } from '../../services/audio'
import { t } from '../../i18n'

/** Chế độ chụp ảnh: giao diện ẩn đi, chỉ còn khung ngắm và nút chụp. */
export function PhotoMode() {
  const setPhotoMode = useGameStore((s) => s.setPhotoMode)
  const addPhoto = useGameStore((s) => s.addPhoto)
  const toast = useGameStore((s) => s.toast)
  const [flash, setFlash] = useState(false)
  const [busy, setBusy] = useState(false)

  const shoot = () => {
    if (busy) return
    setBusy(true)
    sfx('shutter')
    gameBus.emit('snapshot', async (blob) => {
      setFlash(true)
      setTimeout(() => setFlash(false), 260)
      const id = newUid()
      if (blob && (await putPhoto(id, blob))) {
        addPhoto(id)
        toast(t.photo.saved, 'success')
        setTimeout(() => setPhotoMode(false), 500)
      } else {
        toast(t.photo.failed, 'warn')
        setBusy(false)
      }
    })
  }

  const corner = 'absolute size-12 border-white drop-shadow'
  return (
    <div className="pointer-events-none absolute inset-0">
      <span className={`${corner} left-6 top-6 rounded-tl-2xl border-l-4 border-t-4`} />
      <span className={`${corner} right-6 top-6 rounded-tr-2xl border-r-4 border-t-4`} />
      <span className={`${corner} bottom-6 left-6 rounded-bl-2xl border-b-4 border-l-4`} />
      <span className={`${corner} bottom-6 right-6 rounded-br-2xl border-b-4 border-r-4`} />
      <p className="absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-white/80 px-4 py-1 text-sm font-extrabold shadow-cozy">
        📷 {t.photo.hint}
      </p>
      <div className="pointer-events-auto absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-6">
        <button
          type="button"
          onClick={() => setPhotoMode(false)}
          className="cursor-pointer rounded-full bg-white/90 px-5 py-2 font-extrabold shadow-cozy"
        >
          {t.photo.cancel}
        </button>
        <button
          type="button"
          onClick={shoot}
          disabled={busy}
          aria-label={t.photo.shoot}
          autoFocus
          className="grid size-20 cursor-pointer place-items-center rounded-full bg-white shadow-cozy ring-8 ring-pink transition active:scale-90 disabled:opacity-60"
        >
          <span className="size-14 rounded-full bg-pink-deep" />
        </button>
      </div>
      {flash && <div className="absolute inset-0 bg-white/90" />}
    </div>
  )
}
