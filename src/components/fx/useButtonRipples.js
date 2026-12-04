import { useEffect } from 'react'

const SELECTOR = '.btn-primary, .btn-dark, .seg > *, [data-ripple]'

/** Adds a soft light ripple inside any button the user taps. */
export function useButtonRipples() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onDown = (e) => {
      const el = e.target.closest?.(SELECTOR)
      if (!el) return
      const r = el.getBoundingClientRect()
      const size = Math.max(r.width, r.height) * 2.2
      const s = document.createElement('span')
      s.className = 'fx-ripple'
      s.style.width = s.style.height = `${size}px`
      s.style.left = `${e.clientX - r.left}px`
      s.style.top = `${e.clientY - r.top}px`
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
      el.style.overflow = 'hidden'
      el.appendChild(s)
      s.addEventListener('animationend', () => s.remove())
    }
    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])
}
