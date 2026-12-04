import { useEffect, useState } from 'react'

// Tiny hash router: works on GitHub Pages with no server config.
// Routes: #/  ·  #/places  ·  #/places/:id
function parse() {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'places' && parts[1]) return { name: 'place', id: decodeURIComponent(parts[1]) }
  if (parts[0] === 'places') return { name: 'places' }
  return { name: 'journal' }
}

export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => {
      setRoute(parse())
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const href = {
  journal: '#/',
  places: '#/places',
  place: (id) => `#/places/${encodeURIComponent(id)}`,
}
