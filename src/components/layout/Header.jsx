import { href } from '../../lib/router'
import OwnerToggle from './OwnerToggle'

export function Monogram({ size = 40 }) {
  return (
    <span
      aria-hidden="true"
      className="display flex items-center justify-center rounded-xl text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.46,
        background: 'linear-gradient(140deg,#8b6dff 0%,#c04bff 55%,#3b6bff 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 8px 24px -6px rgba(124,92,255,.7)',
      }}
    >
      M
    </span>
  )
}

export function NavLinks({ route, className = '' }) {
  const onPlaces = route.name !== 'journal'
  return (
    <nav className={`seg glass ${className}`} aria-label="Sections">
      <a href={href.journal} aria-current={!onPlaces ? 'page' : undefined}>Journal</a>
      <a href={href.places} aria-current={onPlaces ? 'page' : undefined}>Places</a>
    </nav>
  )
}

export default function Header({ route }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <a href={href.journal} className="flex items-center gap-3">
        <Monogram />
        <span className="text-[15px] font-medium">Mirzo</span>
      </a>
      <NavLinks route={route} className="hidden md:inline-flex" />
      <OwnerToggle />
    </header>
  )
}
