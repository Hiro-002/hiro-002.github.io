import { ArrowUpRight, Loader2, MapPin, Plus, Search, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { PLACE_STATUSES } from '../../data/initialData'
import { domainOf, monthLabel, normalizeUrl, uid } from '../../lib/format'
import { useOwner } from '../../lib/owner'
import { fetchPreview } from '../../lib/preview'
import { directionsUrl, langName, placePhoto, searchLocation, toEnglish } from '../../lib/geo'
import { href } from '../../lib/router'
import JoinPanel from './JoinPanel'

function LinkRow({ link, place, onRemove }) {
  const isMaps = link.title === 'Directions' || link.url === 'directions' || /maps\.google|google\.[a-z.]+\/maps/.test(link.url)
  const url = isMaps ? directionsUrl(place) : link.url
  return (
    <div className="group relative">
      <a href={url} target="_blank" rel="noreferrer" data-ripple className="flex items-center gap-4 rounded-[14px] px-[18px] py-4 transition-colors hover:bg-white/[.03]">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#1E2330]">
          {isMaps ? (
            <MapPin size={16} strokeWidth={1.8} />
          ) : (
            <img src={`https://www.google.com/s2/favicons?domain=${domainOf(link.url)}&sz=64`} alt="" className="h-4 w-4" onError={(e) => (e.currentTarget.outerHTML = `<span class="display text-[18px]">${link.title.charAt(0)}</span>`)} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px]">{link.title}</span>
          <span className="lbl block truncate !text-[10px]">{isMaps ? 'Google Maps' : domainOf(link.url)}</span>
        </span>
        <ArrowUpRight size={17} className="text-slate transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bone" />
      </a>
      {onRemove && (
        <button onClick={onRemove} aria-label={`Remove ${link.title}`} className="absolute right-12 top-1/2 -translate-y-1/2 text-slate opacity-0 group-hover:opacity-100 hover:text-bone">
          <Trash2 size={15} strokeWidth={1.5} />
        </button>
      )}
    </div>
  )
}

function MovePin({ place, update }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState(place.name)
  const [res, setRes] = useState([])
  const [busy, setBusy] = useState(false)
  async function find() {
    setBusy(true)
    try { setRes(await searchLocation(q)) } catch { setRes([]) }
    setBusy(false)
  }
  if (!open) return <button onClick={() => setOpen(true)} className="btn-dark !min-h-10"><MapPin size={14} /> Move pin</button>
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex gap-2">
        <input className="field !rounded-full !py-2" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && find()} autoFocus />
        <button onClick={find} className="btn-dark !min-h-10 shrink-0">{busy ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />} Find</button>
        <button onClick={() => setOpen(false)} className="btn-dark !min-h-10 shrink-0" aria-label="Cancel"><X size={14} /></button>
      </div>
      {res.map((r) => (
        <button key={r.id} onClick={() => { update(place.id, { lat: r.lat, lng: r.lng, mapsName: r.name, country: place.country || r.country }); setOpen(false); setRes([]) }}
          className="rounded-xl px-3 py-2 text-left text-[13px] text-mist hover:bg-white/[.04]">{r.label}</button>
      ))}
    </div>
  )
}

export default function PlaceDetail({ id, places }) {
  const { isOwner } = useOwner()
  const place = places.items.find((p) => p.id === id)
  const [adding, setAdding] = useState(false)
  const [nl, setNl] = useState({ title: '', url: '' })
  const tried = useRef(false)

  // Auto-fill a cover photo once: from the place's website if it has one,
  // otherwise from its Wikipedia article (free, no daily limit).
  // Only the owner saves it; visitors can't write to the shared database.
  useEffect(() => {
    if (!isOwner || !place || tried.current || place.cover || place.photoTried) return
    tried.current = true
    ;(async () => {
      const patch = { coverTried: true, photoTried: true }
      if (place.website && !place.coverTried) {
        try {
          const p = await fetchPreview(place.website)
          if (p.image) patch.cover = p.image
          if (!place.about && p.description) patch.about = p.description
        } catch {
          /* fall through to Wikipedia */
        }
      }
      if (!patch.cover) patch.cover = await placePhoto(place.name, place.lat, place.lng)
      places.update(place.id, patch)
    })()
  }, [isOwner, place, places])

  // Show the About text in English: translate once, keep the original.
  const translatedFor = useRef(null)
  useEffect(() => {
    if (!isOwner || !place || !place.about || place.aboutChecked || translatedFor.current === place.id) return
    translatedFor.current = place.id
    toEnglish(place.about).then((r) => {
      const changed = r.from && r.from !== 'en' && r.text && r.text !== place.about
      places.update(place.id, changed ? { about: r.text, aboutOriginal: place.about, aboutFrom: r.from, aboutChecked: true } : { aboutChecked: true })
    })
  }, [isOwner, place, places])

  if (places.loading) return null
  if (!place)
    return (
      <div className="flex flex-col items-start gap-6 py-20">
        <h1 className="display text-[52px] leading-none">Not found.</h1>
        <a href={href.places} className="btn-dark">All places</a>
      </div>
    )

  const links = place.links || []
  async function addLink(e) {
    e.preventDefault()
    const url = normalizeUrl(nl.url)
    if (!url) return
    await places.update(place.id, { links: [...links, { id: uid(), title: nl.title.trim() || domainOf(url), url }] })
    setNl({ title: '', url: '' })
    setAdding(false)
  }
  async function del() {
    await places.remove(place.id)
    window.location.hash = href.places
  }

  const [first, ...rest] = place.name.split(' ')

  return (
    <div className="flex flex-col gap-8">
      <a href={href.places} className="lbl inline-flex min-h-11 items-center self-start !text-mist hover:!text-bone">← All places</a>

      <section className="card relative h-[380px] overflow-hidden sm:h-[460px]">
        {place.cover ? (
          <img src={place.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0" style={{ background: 'radial-gradient(35% 55% at 35% 30%, rgba(124,92,255,.55) 0%, rgba(124,92,255,0) 70%), radial-gradient(35% 55% at 65% 35%, rgba(192,75,255,.4) 0%, rgba(192,75,255,0) 70%), #0b0b10' }} />
        )}
        <div className="absolute inset-x-0 bottom-0 h-[75%]" style={{ background: 'linear-gradient(180deg, rgba(11,11,16,0), rgba(11,11,16,.85) 60%, #0b0b10)' }} />
        <div className="absolute inset-x-6 bottom-6 flex flex-wrap items-end justify-between gap-5 sm:inset-x-9 sm:bottom-8">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap gap-2">
              <span className="lbl rounded-full bg-bone/10 px-3 py-1.5 !text-bone backdrop-blur">{place.status} · {monthLabel(place.month)}</span>
              {place.country && <span className="lbl rounded-full bg-bone/5 px-3 py-1.5 backdrop-blur">{place.country}</span>}
            </div>
            <h1 className="display text-[clamp(38px,5.5vw,72px)] leading-[1.02]">
              {first} {rest.length > 0 && <span className="grad-text">{rest.join(' ')}</span>}
            </h1>
          </div>
          {place.website && (
            <a href={place.website} target="_blank" rel="noreferrer" className="btn-primary">Official site ↗</a>
          )}
        </div>
      </section>

      {isOwner && (
        <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-3">
          <span className="lbl px-2">Owner</span>
          <div className="seg well" role="tablist">
            {PLACE_STATUSES.map((s) => (
              <button key={s} role="tab" aria-selected={place.status === s} onClick={() => places.update(place.id, { status: s })}>{s}</button>
            ))}
          </div>
          <input type="month" aria-label="Target month" className="field !w-auto !rounded-full !py-2" value={place.month || ''} onChange={(e) => places.update(place.id, { month: e.target.value })} />
          <MovePin place={place} update={places.update} />
          <button onClick={del} className="btn-dark ml-auto !min-h-10 text-slate"><Trash2 size={14} /> Delete place</button>
        </div>
      )}

      <section className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[3_1_520px] flex-col gap-5">
          {(place.about || place.facts?.length > 0) && (
            <article className="card flex flex-col gap-5 p-8">
              <span className="lbl">About</span>
              {place.about && <p className="text-[18px] leading-relaxed text-mist">{place.about}</p>}
              {place.aboutFrom && <p className="lbl !text-[10px]">Translated from {langName(place.aboutFrom)}</p>}
              {place.facts?.length > 0 && (
                <div className="mt-1 grid grid-cols-3 gap-3">
                  {place.facts.map((f) => (
                    <div key={f.label} className="well rounded-[14px] p-4 sm:p-5">
                      <p className="display text-[24px] leading-none sm:text-[28px]">{f.value}</p>
                      <p className="lbl mt-1.5">{f.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          )}

          <article className="card p-3">
            {links.map((l) => (
              <LinkRow key={l.id} link={l} place={place} onRemove={isOwner ? () => places.update(place.id, { links: links.filter((x) => x.id !== l.id) }) : null} />
            ))}
            {isOwner &&
              (adding ? (
                <form onSubmit={addLink} className="flex flex-col gap-2 p-3 sm:flex-row">
                  <input className="field" placeholder="Title (e.g. Tickets)" value={nl.title} onChange={(e) => setNl({ ...nl, title: e.target.value })} />
                  <input className="field" placeholder="https://…" value={nl.url} onChange={(e) => setNl({ ...nl, url: e.target.value })} autoFocus />
                  <button className="btn-primary shrink-0">Add</button>
                  <button type="button" onClick={() => setAdding(false)} className="btn-dark shrink-0" aria-label="Cancel"><X size={15} /></button>
                </form>
              ) : (
                <button onClick={() => setAdding(true)} className="flex w-full items-center gap-3 rounded-[14px] px-[18px] py-4 text-left text-slate hover:bg-white/[.03] hover:text-bone">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-dashed border-white/15"><Plus size={16} /></span>
                  Add a link
                </button>
              ))}
          </article>
        </div>

        <JoinPanel place={place} update={places.update} rsvp={places.rsvp} unrsvp={places.unrsvp} comment={places.comment} />
      </section>
    </div>
  )
}
