import { useEffect, useRef } from 'react'

/**
 * Barely-visible water surface behind the whole site.
 * A low-resolution height-field simulation drawn to a small canvas that the
 * browser scales up (the blur reads as liquid). Touch, click and drag make
 * ripples; a soft drop falls now and then so the surface feels alive.
 * Sleeps when calm, pauses in background tabs, off for reduced motion.
 */
const CELL = 12 // css px per simulation cell
const DAMPING = 0.975
const STRENGTH = 0.04 // max alpha of highlights: keep it subtle

export default function WaterBackground() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d', { alpha: true })
    let w, h, a, b, img, raf = 0, running = false, calmFrames = 0, ambientTimer

    function alloc() {
      w = Math.max(16, Math.ceil(window.innerWidth / CELL))
      h = Math.max(16, Math.ceil(window.innerHeight / CELL))
      canvas.width = w
      canvas.height = h
      a = new Float32Array(w * h)
      b = new Float32Array(w * h)
      img = ctx.createImageData(w, h)
    }

    function drop(cssX, cssY, amp = 260, r = 2) {
      const cx = Math.floor(cssX / CELL)
      const cy = Math.floor(cssY / CELL)
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++) {
          const px = cx + x, py = cy + y
          if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue
          const d = Math.sqrt(x * x + y * y)
          if (d <= r) a[py * w + px] -= amp * (1 - d / (r + 1))
        }
      wake()
    }

    function step() {
      let energy = 0
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          const v = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 2 - b[i]) * DAMPING
          b[i] = v
          energy += v < 0 ? -v : v
        }
      }
      const t = a; a = b; b = t
      return energy / (w * h)
    }

    function draw() {
      const d = img.data
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x
          const s = (a[i - 1] - a[i + 1]) * 0.6 + (a[i - w] - a[i + w]) * 0.8
          const o = i * 4
          if (s > 0) {
            d[o] = 214; d[o + 1] = 204; d[o + 2] = 255 // lavender highlight
            d[o + 3] = Math.min(255 * STRENGTH, s * 0.9)
          } else {
            d[o] = 0; d[o + 1] = 0; d[o + 2] = 0
            d[o + 3] = Math.min(255 * STRENGTH * 0.35, -s * 0.25)
          }
        }
      }
      ctx.putImageData(img, 0, 0)
    }

    let frame = 0
    function loop() {
      // Advance the water only every 3rd frame (~20 steps/s): slow, lazy waves.
      if (frame++ % 3 !== 0) {
        raf = requestAnimationFrame(loop)
        return
      }
      const e = step()
      draw()
      calmFrames = e < 0.02 ? calmFrames + 1 : 0
      if (calmFrames > 20) {
        running = false
        ctx.clearRect(0, 0, w, h)
        a.fill(0); b.fill(0)
        return
      }
      raf = requestAnimationFrame(loop)
    }

    function wake() {
      if (running || document.hidden) return
      running = true
      calmFrames = 0
      raf = requestAnimationFrame(loop)
    }

    let lastMove = 0
    const onDown = (e) => drop(e.clientX, e.clientY, 260, 4)
    const onMove = (e) => {
      const now = performance.now()
      if (now - lastMove < 24) return
      lastMove = now
      // touch drags draw stronger trails than a hovering mouse
      drop(e.clientX, e.clientY, e.pointerType === 'mouse' ? 50 : 120, 3)
    }

    function ambient() {
      ambientTimer = setTimeout(() => {
        if (!document.hidden) drop(Math.random() * window.innerWidth, Math.random() * window.innerHeight, 120, 3)
        ambient()
      }, 4500 + Math.random() * 5000)
    }

    alloc()
    ambient()
    const onResize = () => alloc()
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(ambientTimer)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ filter: 'blur(10px)' }}
    />
  )
}
