import { useEffect, useRef } from 'react'

interface Flake {
  x: number
  y: number
  r: number
  vy: number
  drift: number
  phase: number
  alpha: number
}

/**
 * 全屏 Canvas 飘雪。轻量实现：单 canvas、按屏幕面积控制雪片数量、
 * 页面切后台时暂停动画帧。不响应指针事件，不影响可访问性树。
 */
export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let raf = 0
    let last = performance.now()

    const makeFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: 1 + Math.random() * 2.4,
      vy: 20 + Math.random() * 40,
      drift: 10 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // 按屏幕面积给雪花数量，手机约 40 片，大屏上限 120 片
      const count = Math.min(120, Math.max(30, Math.round((width * height) / 14000)))
      flakes = Array.from({ length: count }, () => makeFlake(true))
    }

    const tick = (now: number) => {
      if (now - last < 33) {
        raf = requestAnimationFrame(tick)
        return
      }
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, width, height)
      for (const f of flakes) {
        f.phase += dt
        f.y += f.vy * dt
        f.x += Math.sin(f.phase) * f.drift * dt
        if (f.y > height + 10) Object.assign(f, makeFlake(false))
        if (f.x < -10) f.x = width + 10
        if (f.x > width + 10) f.x = -10
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(230, 244, 255, ${f.alpha})`
        ctx.fill()
        ctx.strokeStyle = `rgba(26, 47, 160, ${f.alpha * 0.35})`
        ctx.stroke()
      }
      raf = requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    resize()
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="xmas-snow"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  )
}
