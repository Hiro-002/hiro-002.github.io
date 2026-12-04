/**
 * Soft violet / magenta / blue glow behind the top of every page.
 * Each blob drifts slowly from side to side while its outline morphs,
 * so the colours read as a slow liquid splash rather than a static gradient.
 */
import { useEffect, useRef, useState } from 'react'

export default function Aurora() {
  const ref = useRef(null)
  const [paused, setPaused] = useState(false)
  // Stop animating once it's scrolled out of view: saves battery.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting))
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`aurora ${paused ? 'paused' : ''}`} aria-hidden="true">
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="blob b3" />
    </div>
  )
}
