import L from 'leaflet'
import { useEffect, useRef } from 'react'

/** Small decorative map (not interactive) with glowing dots for each place. */
export default function MiniMap({ places }) {
  const el = useRef(null)
  useEffect(() => {
    const map = L.map(el.current, {
      zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false,
      doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false,
    })
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png', { subdomains: 'abcd' }).addTo(map)
    const pts = places.map((p) => [p.lat, p.lng])
    places.forEach((p) =>
      L.marker([p.lat, p.lng], {
        icon: L.divIcon({ className: '', html: `<div class="gold-pin ${p.status === 'Visited' ? 'dim' : ''}"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] }),
        interactive: false,
      }).addTo(map),
    )
    if (pts.length) map.fitBounds(pts, { padding: [36, 36], maxZoom: 4 })
    else map.setView([30, 20], 1)
    return () => map.remove()
  }, [places])
  return <div ref={el} className="absolute inset-0 opacity-90" />
}
