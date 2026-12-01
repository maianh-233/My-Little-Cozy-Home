import { useEffect, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { WEATHER_ICON, weatherAt } from '../../features/weather/weather'
import { dayPhaseAt, PHASE_ICON } from '../../features/seasons/seasons'
import { bondLevel } from '../../features/cat/catLogic'
import { t } from '../../i18n'

const BARS = [
  { key: 'fullness', icon: '🍙', color: 'bg-butter' },
  { key: 'mood', icon: '🌸', color: 'bg-pink' },
  { key: 'energy', icon: '⚡', color: 'bg-mint-deep' },
] as const

/** Bảng thông tin mèo: tên, mức thân thiết và 3 chỉ số. */
export function StatusPanel() {
  const cat = useGameStore((s) => s.save?.cat)
  const coins = useGameStore((s) => s.save?.coins ?? 0)
  const openPanel = useGameStore((s) => s.openPanel)
  if (!cat) return null
  const bond = bondLevel(cat.bondPoints)

  return (
    <section className="pointer-events-auto w-48 origin-top-left short:scale-75 rounded-3xl bg-cream/90 p-3 sm:p-3.5 shadow-cozy ring-2 ring-white backdrop-blur sm:w-64">
      <header className="flex items-baseline justify-between gap-2">
        <h2 className="min-w-0 truncate text-lg font-extrabold text-pink-deep sm:text-xl">🐱 {cat.name}</h2>
        <span className="shrink-0 rounded-full bg-lavender px-2 py-0.5 text-xs font-extrabold whitespace-nowrap sm:px-2.5">
          {t.stats.level(bond.level)}
        </span>
      </header>

      {/* Bấm vào thanh thân thiết để xem phần thưởng từng cấp. */}
      <button
        type="button"
        onClick={() => openPanel('bond')}
        aria-label={t.bond.open}
        className="mt-2 block w-full cursor-pointer rounded-xl text-left transition hover:bg-white/60 focus-visible:outline-3 focus-visible:outline-lavender-deep"
        title={`${t.stats.bond}: ${cat.bondPoints} · ${t.bond.open}`}
      >
        <div className="mb-1 flex items-center justify-between text-xs font-bold">
          <span>💗 {t.stats.bond} <span aria-hidden>›</span></span>
          <span className="text-cocoa-soft">
            {bond.next === null ? '♡ MAX' : `${cat.bondPoints - bond.current}/${bond.next - bond.current}`}
          </span>
        </div>
        <Bar value={bond.progress * 100} color="bg-pink-deep" label={t.stats.bond} />
      </button>

      <ul className="mt-2.5 space-y-1.5">
        {BARS.map((b) => (
          <li key={b.key} className="flex items-center gap-2 text-xs font-bold">
            <span className="w-5 text-center text-base" aria-hidden>
              {b.icon}
            </span>
            <span className="w-[4.5rem] shrink-0 phone:sr-only">{t.stats[b.key]}</span>
            <Bar value={cat.stats[b.key]} color={b.color} label={t.stats[b.key]} />
          </li>
        ))}
      </ul>

      <div className="mt-2.5 flex gap-1.5">
        <p className="flex flex-1 items-center justify-between rounded-full bg-butter/70 px-3 py-1 text-sm font-extrabold" title={t.coins}>
          <span>🌼</span>
          <span>{coins}</span>
        </p>
        <WeatherBadge />
      </div>
    </section>
  )
}

/** Thời tiết hiện tại, tự cập nhật. */
function WeatherBadge() {
  const [weather, setWeather] = useState(() => weatherAt(Date.now()))
  const [phase, setPhase] = useState(() => dayPhaseAt(new Date()))
  // Ban đêm trời nắng thì gọi là "trời quang" (không có mặt trời).
  const clearNight = weather === 'sunny' && phase === 'night'
  useEffect(() => {
    const id = setInterval(() => {
      setWeather(weatherAt(Date.now()))
      setPhase(dayPhaseAt(new Date()))
    }, 10_000)
    return () => clearInterval(id)
  }, [])
  return (
    <p
      className="flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-sm font-extrabold"
      title={`${t.seasons.phase[phase]} · ${weather === 'rain' ? t.weather.rainHint : t.weather[weather]}`}
    >
      {phase !== 'day' && <span aria-hidden>{PHASE_ICON[phase]}</span>}
      {!clearNight && <span aria-hidden>{WEATHER_ICON[weather]}</span>}
      <span className="hidden text-xs whitespace-nowrap sm:inline">{clearNight ? t.weather.clearNight : t.weather[weather]}</span>
    </p>
  )
}

function Bar({ value, color, label }: { value: number; color: string; label: string }) {
  const v = Math.round(Math.max(0, Math.min(100, value)))
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className="h-3 w-full overflow-hidden rounded-full bg-beige ring-1 ring-cocoa/10"
    >
      <div className={`h-full rounded-full ${color} transition-[width] duration-700 ease-out`} style={{ width: `${v}%` }} />
    </div>
  )
}
