import { href } from '../../lib/router'

export default function MobileNav({ route }) {
  const onPlaces = route.name !== 'journal'
  return (
    <nav
      aria-label="Sections"
      className="seg glass fixed inset-x-4 z-[1000] flex md:hidden"
      style={{ bottom: 'calc(16px + env(safe-area-inset-bottom))' }}
    >
      <a href={href.journal} aria-current={!onPlaces ? 'page' : undefined} className="flex-1 text-center !py-3">Journal</a>
      <a href={href.places} aria-current={onPlaces ? 'page' : undefined} className="flex-1 text-center !py-3">Places</a>
    </nav>
  )
}
