import L from 'leaflet'
import { useEffect, useMemo } from 'react'
import { AttributionControl, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { monthLabel } from '../../lib/format'
import { href } from '../../lib/router'

const icon = (cls) => L.divIcon({ className: '', html: `<div class="gold-pin ${cls}"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] })

function Fit({ places, selected }) {
  const map = useMap()
  useEffect(() => {
    if (places.length) map.fitBounds(places.map((p) => [p.lat, p.lng]), { padding: [60, 60], maxZoom: 5 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places.length])
  useEffect(() => {
    if (selected) map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 5), { duration: 1 })
  }, [selected, map])
  return null
}

export default function PlacesMap({ places, selectedId, onSelect }) {
  const selected = useMemo(() => places.find((p) => p.id === selectedId), [places, selectedId])
  return (
    <section className="card relative h-[420px] overflow-hidden sm:h-[520px]">
      <MapContainer center={[30, 20]} zoom={2} minZoom={2} worldCopyJump scrollWheelZoom={false} attributionControl={false} className="absolute inset-0 rounded-[22px]">
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" subdomains="abcd" maxZoom={19}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>' />
        <AttributionControl prefix={false} position="bottomleft" />
        {places.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} zIndexOffset={p.id === selectedId ? 1000 : 0}
            icon={icon(p.id === selectedId ? 'active' : p.status === 'Visited' ? 'dim' : '')}
            eventHandlers={{ click: () => onSelect(p.id) }} />
        ))}
        <Fit places={places} selected={selected} />
      </MapContainer>
      <div className="pointer-events-none absolute inset-0 z-[400] rounded-[22px]" style={{ boxShadow: 'inset 0 0 80px 20px #0b0b10' }} />
      {selected && (
        <a href={href.place(selected.id)} className="glass animate-pop absolute bottom-5 right-5 z-[500] flex w-[min(300px,calc(100%-40px))] flex-col gap-2.5 rounded-[18px] p-5">
          <span className="lbl">{selected.country} · {monthLabel(selected.month)}</span>
          <span className="display text-[28px] leading-none">{selected.name}</span>
          <span className="lbl !text-mist">Open place →</span>
        </a>
      )}
    </section>
  )
}
