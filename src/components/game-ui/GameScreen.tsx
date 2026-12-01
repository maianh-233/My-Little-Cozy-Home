import { lazy, Suspense, useEffect, useState } from 'react'
import { PhaserGame } from './PhaserGame'
import { StatusPanel } from './StatusPanel'
import { ActionBar, ActivityPill } from './ActionBar'
import { MenuBar } from './MenuBar'
import { DecorPanel } from './DecorPanel'
import { Toasts } from './Toasts'
import { PlaceBanner } from './PlaceBanner'
import { Tour } from './Tour'
import { useGameStore } from '../../stores/gameStore'
import { saveNow } from '../../services/autosave'
import { gameBus } from '../../utils/eventBus'
import { PHONE_PORTRAIT, TOUCH, useMediaQuery } from '../../hooks/useMediaQuery'
import { festivalAt, FESTIVAL_ICON, type FestivalId } from '../../features/seasons/seasons'
import { t } from '../../i18n'

// Các hộp thoại chỉ được tải khi mở lần đầu, để vào game nhanh hơn.
const ShopModal = lazy(() => import('../shop/ShopModal').then((m) => ({ default: m.ShopModal })))
const BagModal = lazy(() => import('../inventory/BagModal').then((m) => ({ default: m.BagModal })))
const SeedPicker = lazy(() => import('../inventory/SeedPicker').then((m) => ({ default: m.SeedPicker })))
const WardrobeModal = lazy(() => import('../dialogs/WardrobeModal').then((m) => ({ default: m.WardrobeModal })))
const SettingsModal = lazy(() => import('../dialogs/SettingsModal').then((m) => ({ default: m.SettingsModal })))
const KitchenModal = lazy(() => import('../kitchen/KitchenModal').then((m) => ({ default: m.KitchenModal })))
const GamesModal = lazy(() => import('../games/GamesModal').then((m) => ({ default: m.GamesModal })))
const FishingGame = lazy(() => import('../games/FishingGame').then((m) => ({ default: m.FishingGame })))
const YarnGame = lazy(() => import('../games/YarnGame').then((m) => ({ default: m.YarnGame })))
const FlowerGame = lazy(() => import('../games/FlowerGame').then((m) => ({ default: m.FlowerGame })))
const AlbumModal = lazy(() => import('../album/AlbumModal').then((m) => ({ default: m.AlbumModal })))
const BondModal = lazy(() => import('../dialogs/BondModal').then((m) => ({ default: m.BondModal })))
const PhotoMode = lazy(() => import('../photo/PhotoMode').then((m) => ({ default: m.PhotoMode })))

const HINT_MS = 9000

/** Mùa lễ đã chào trong phiên chơi này (chỉ chào một lần). */
let greetedFestival: FestivalId | null = null

export function GameScreen() {
  const [ready, setReady] = useState(false)
  const [showHints, setShowHints] = useState(true)
  const backToTitle = useGameStore((s) => s.backToTitle)
  const decorMode = useGameStore((s) => s.decorMode)
  const panel = useGameStore((s) => s.panel)
  const photoMode = useGameStore((s) => s.photoMode)
  const tour = useGameStore((s) => s.tour)
  const saved = useSavedFlash()
  const portrait = useMediaQuery(PHONE_PORTRAIT)
  const touch = useMediaQuery(TOUCH)

  useEffect(() => gameBus.on('ready', () => setReady(true)), [])

  useEffect(() => {
    if (!ready) return
    const id = setTimeout(() => setShowHints(false), HINT_MS)
    return () => clearTimeout(id)
  }, [ready])

  // Quà mèo tha về mỗi ngày (thân thiết cấp 8).
  useEffect(() => {
    if (!ready) return
    const id = setTimeout(() => useGameStore.getState().claimDailyGift(), 3200)
    return () => clearTimeout(id)
  }, [ready])

  // Chào mùa lễ (Noel, Tết, Trung thu) khi vào game.
  useEffect(() => {
    const festival = festivalAt(new Date())
    if (!ready || !festival || greetedFestival === festival) return
    const id = setTimeout(() => {
      greetedFestival = festival
      useGameStore.getState().toast(`${FESTIVAL_ICON[festival]} ${t.seasons.arrived(t.seasons.festival[festival])}`, 'success')
    }, 2200)
    return () => clearTimeout(id)
  }, [ready])

  const exit = async () => {
    await saveNow()
    backToTitle()
  }

  return (
    <main className="relative h-full w-full overflow-hidden bg-blush">
      <PhaserGame />

      {!ready && (
        <div className="absolute inset-0 grid place-items-center bg-blush text-lg font-bold text-cocoa-soft">
          <p className="animate-float">{t.loading}</p>
        </div>
      )}

      {ready && tour && !photoMode && <Tour />}

      {ready && photoMode && (
        <Suspense fallback={null}>
          <PhotoMode />
        </Suspense>
      )}

      {ready && !photoMode && (
        <div className="safe-pad pointer-events-none absolute inset-0 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <StatusPanel />
            <div className="flex flex-col items-end gap-2">
              <MenuBar />
              <span
                className={`rounded-full bg-mint px-3 py-1 text-xs font-extrabold shadow-cozy transition-opacity duration-500 ${saved ? 'opacity-100' : 'opacity-0'}`}
                aria-live="polite"
              >
                {saved ? t.menu.saved : ''}
              </span>
            </div>
          </div>

          {/* Giữa phía trên: trạng thái mèo, gợi ý và thông báo, để không che sàn nhà. */}
          <div className="absolute left-1/2 top-24 flex -translate-x-1/2 flex-col items-center gap-1.5 xl:top-28 short:top-20 phone:top-[17rem]">
            <PlaceBanner />
            <div className="hidden md:block short:hidden">
              <ActivityPill />
            </div>
            {showHints && !decorMode && !tour && (
              <ul className="hidden animate-pop-in space-y-1 text-center text-sm font-bold text-cocoa md:block">
                <li className="rounded-full bg-white/80 px-4 py-1 shadow-cozy">✨ {touch ? t.hints.petTouch : t.hints.pet}</li>
                <li className="rounded-full bg-white/80 px-4 py-1 shadow-cozy">🧶 {t.hints.yarn}</li>
              </ul>
            )}
            <Toasts />
          </div>

          <div
            className={`flex flex-col items-center gap-2 ${decorMode ? '' : 'short:absolute short:right-2 short:top-1/2 short:-translate-y-1/2'}`}
          >
            {decorMode ? (
              <DecorPanel />
            ) : (
              <>
                {portrait && showHints && !tour && (
                  <p className="animate-pop-in rounded-full bg-white/85 px-4 py-1 text-center text-xs font-bold shadow-cozy">
                    📱↻ {t.menu.rotate}
                  </p>
                )}
                <div className="md:hidden short:hidden">
                  <ActivityPill />
                </div>
                <ActionBar />
              </>
            )}
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {panel === 'shop' && <ShopModal />}
        {panel === 'bag' && <BagModal />}
        {panel === 'wardrobe' && <WardrobeModal />}
        {panel === 'seeds' && <SeedPicker />}
        {panel === 'kitchen' && <KitchenModal />}
        {panel === 'games' && <GamesModal />}
        {panel === 'fishing' && <FishingGame />}
        {panel === 'yarn' && <YarnGame />}
        {panel === 'flowers' && <FlowerGame />}
        {panel === 'album' && <AlbumModal />}
        {panel === 'settings' && <SettingsModal onExit={exit} />}
        {panel === 'bond' && <BondModal />}
      </Suspense>
    </main>
  )
}

/** Hiện "Đã lưu ♡" trong chốc lát mỗi khi game vừa được lưu. */
function useSavedFlash(): boolean {
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    let id: ReturnType<typeof setTimeout> | undefined
    const unsub = useGameStore.subscribe((s, prev) => {
      if (s.save && prev.save && s.save.lastPlayedAt !== prev.save.lastPlayedAt) {
        setFlash(true)
        clearTimeout(id)
        id = setTimeout(() => setFlash(false), 1600)
      }
    })
    return () => {
      unsub()
      clearTimeout(id)
    }
  }, [])
  return flash
}
