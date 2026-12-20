import { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Snowfall } from './Snowfall'
import { XMAS_STORAGE_KEY, isChristmasSeason } from './season'

/**
 * 圣诞季氛围层：顶部彩灯 + 飘雪 + 左下角开关。
 * 只在 12 月 1 日 – 1 月 6 日自动出现（见 season.ts），过季不渲染任何东西。
 * 用户可关闭飘雪（记在 localStorage）；系统开启「减少动态效果」时默认不下雪，
 * 彩灯动画也会通过 CSS 的 prefers-reduced-motion 媒体查询停掉。
 */

const BULB_COLORS = ['#E53935', '#FBC02D', '#43A047', '#1FA9E8']

function LightString() {
  const bulbs = 28
  return (
    <div
      aria-hidden="true"
      data-testid="xmas-lights"
      className="xmas-lights pointer-events-none fixed inset-x-0 top-0 z-[61] flex h-2 justify-between px-2"
    >
      {Array.from({ length: bulbs }, (_, i) => (
        <span
          key={i}
          className="xmas-bulb"
          style={{
            backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
            color: BULB_COLORS[i % BULB_COLORS.length],
            animationDelay: `${(i % 4) * 0.4}s`,
          }}
        />
      ))}
    </div>
  )
}

export function ChristmasAmbience() {
  const { language } = useLanguage()
  const [inSeason] = useState(() => isChristmasSeason())
  const [reducedMotion] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  )
  const [snowOn, setSnowOn] = useState(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    try {
      const setting = localStorage.getItem(XMAS_STORAGE_KEY)
      if (setting !== null) return setting === 'on'
    } catch { /* Storage may be disabled in a WebView. */ }
    return !connection?.saveData
  })

  function toggleSnow() {
    setSnowOn(!snowOn)
    try {
      localStorage.setItem(XMAS_STORAGE_KEY, snowOn ? 'off' : 'on')
    } catch { /* Keep the preference in memory only. */ }
  }

  if (!inSeason) return null

  const zh = language === 'zh'
  const label = snowOn
    ? zh
      ? '圣诞快乐 · 关闭飘雪'
      : 'Merry Christmas · Stop snow'
    : zh
      ? '圣诞快乐 · 开启飘雪'
      : 'Merry Christmas · Let it snow'

  return (
    <>
      <LightString />
      {snowOn && !reducedMotion && <Snowfall />}
      <button
        type="button"
        onClick={toggleSnow}
        aria-pressed={snowOn}
        title={label}
        data-testid="xmas-toggle"
        className="fixed bottom-6 left-6 z-[62] flex items-center gap-2 rounded-full border border-white/20 bg-[#B71C1C] px-3 py-2 text-sm font-medium text-white shadow-lg shadow-red-900/30 transition hover:bg-[#C62828] focus:outline-none focus-visible:ring-2 focus-visible:ring-nec-cyan"
      >
        <span aria-hidden="true" className="text-base leading-none">
          {snowOn ? '❄️' : '🎄'}
        </span>
        <span className="hidden sm:inline">{label}</span>
        <span className="sr-only sm:hidden">{label}</span>
      </button>
    </>
  )
}

export default ChristmasAmbience
