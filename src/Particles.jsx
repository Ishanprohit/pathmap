import { useEffect, useRef } from 'react'

export default function Particles() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const x = c.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0, raf = 0, frame = 0, color = '#B04569'
    let ps = []
    const m = { x: -999, y: -999 }
    const readColor = () => { color = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#B04569' }
    const init = () => {
      w = c.clientWidth; h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      x.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(110, (w * h) / 14000))
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        bx: (Math.random() - 0.5) * 0.3, by: (Math.random() - 0.5) * 0.3,
        vx: 0, vy: 0, r: Math.random() * 2 + 0.8
      }))
    }
    const draw = () => {
      if (frame++ % 30 === 0) readColor()
      x.clearRect(0, 0, w, h)
      x.fillStyle = color
      x.strokeStyle = color
      for (const p of ps) {
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy)
        if (d < 150 && d > 0) { const f = (150 - d) / 150; p.vx += (dx / d) * f * 0.7; p.vy += (dy / d) * f * 0.7 }
        p.vx *= 0.94; p.vy *= 0.94
        p.x += p.bx + p.vx; p.y += p.by + p.vy
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10
        x.globalAlpha = 0.55
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill()
      }
      x.lineWidth = 0.7
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], b = ps[j], d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < 95) { x.globalAlpha = (1 - d / 95) * 0.28; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke() }
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }
    const move = e => { m.x = e.clientX; m.y = e.clientY }
    const leave = () => { m.x = -999; m.y = -999 }
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) raf = requestAnimationFrame(draw) }
    init(); readColor(); draw()
    window.addEventListener('resize', init)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', init)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])
  return <canvas ref={ref} className="pc" aria-hidden="true" />
}
