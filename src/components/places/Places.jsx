import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PLACE_STATUSES } from '../../data/initialData'
import { monthLabel } from '../../lib/format'
import { useOwner } from '../../lib/owner'
import { href } from '../../lib/router'
import PlaceForm from './PlaceForm'
import PlacesMap from './PlacesMap'

export default function Places({ places }) {
  const { isOwner } = useOwner()
  const [filter, setFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [adding, setAdding] = useState(false)

  const shown = useMemo(() => {
    const order = { Planned: 0, Wish: 1, Visited: 2 }
    return places.items
      .filter((p) => filter === 'All' || p.status === filter)
      .sort((a, b) => order[a.status] - order[b.status] || (a.month || '9').localeCompare(b.month || '9'))
  }, [places.items, filter])

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-wrap items-end justify-between gap-6 pt-4">
        <h1 className="display text-[clamp(44px,6vw,80px)] leading-[1]">
          Places<span className="grad-text"> to go.</span>
        </h1>
        {isOwner && (
          <button className="btn-primary" onClick={() => setAdding(true)}>
            <Plus size={16} strokeWidth={2.2} /> Add place
          </button>
        )}
      </section>

      <PlacesMap places={places.items} selectedId={selectedId} onSelect={setSelectedId} />

      <div className="seg well no-scrollbar self-start overflow-x-auto" role="tablist">
        {['All', ...PLACE_STATUSES].map((s) => (
          <button key={s} role="tab" aria-selected={filter === s} onClick={() => setFilter(s)}>
            {s} · {s === 'All' ? places.items.length : places.items.filter((p) => p.status === s).length}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5">
        {shown.map((p) => {
          const going = (p.rsvps || []).filter((r) => r.choice === 'in').length
          return (
            <a
              key={p.id}
              href={href.place(p.id)}
              data-ripple
              onMouseEnter={() => setSelectedId(p.id)}
              className={`card group flex min-h-[230px] flex-col justify-between overflow-hidden p-7 transition-transform duration-300 hover:-translate-y-1 ${p.status === 'Visited' ? 'opacity-70' : ''}`}
            >
              {p.cover && (
                <>
                  <img src={p.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 transition-opacity duration-500 group-hover:opacity-45" />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(11,11,16,.3), #0b0b10 85%)' }} />
                </>
              )}
              <div className="relative flex justify-between gap-3">
                <span className={`lbl ${p.status === 'Planned' ? '!text-bone' : ''}`}>{p.status}</span>
                <span className="lbl">{monthLabel(p.month)}</span>
              </div>
              <div className="relative">
                <p className={`display text-[30px] leading-[1.05] ${p.status === 'Visited' ? 'text-slate' : ''}`}>{p.name}</p>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <p className="text-[14px] text-slate">{p.note}</p>
                  {going > 0 && <span className="lbl shrink-0 !text-mist">{going} in</span>}
                </div>
              </div>
            </a>
          )
        })}
      </section>

      {adding && <PlaceForm onSave={places.create} onClose={() => setAdding(false)} />}
    </div>
  )
}
