import { Check, Languages, Loader2, MapPin, Search, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { PLACE_STATUSES } from '../../data/initialData'
import { domainOf, normalizeUrl, uid } from '../../lib/format'
import { cleanUrl, isMapsUrl, langName, parseMapsUrl, placePhoto, searchLocation, toEnglish } from '../../lib/geo'
import { fetchPreview } from '../../lib/preview'
import Field from '../ui/Field'
import Modal from '../ui/Modal'

const EMPTY = { website: '', name: '', country: '', lat: null, lng: null, place: '', status: 'Wish', month: '', note: '', about: '', cover: '' }

export default function PlaceForm({ onSave, onClose }) {
  const [f, setF] = useState(EMPTY)
  const [busy, setBusy] = useState('') // 'fetch' | 'search' | ''
  const [msg, setMsg] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [manual, setManual] = useState(false)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const located = Number.isFinite(f.lat) && Number.isFinite(f.lng)
  const ok = f.name.trim() && located

  // Tries each term in turn until one finds something.
  async function findPlaces(q, fallbacks = []) {
    const term = (q ?? query).trim()
    if (!term) return
    if (isMapsUrl(normalizeUrl(term))) return fromMaps(term)
    setBusy('search')
    try {
      let r = await searchLocation(term)
      for (const alt of fallbacks) {
        if (r.length) break
        setQuery(alt)
        r = await searchLocation(alt)
      }
      setResults(r)
      if (!r.length) setMsg(`No location found for "${term}". Try a city or a shorter name.`)
    } catch {
      setMsg('Location search is busy. Try again in a moment.')
    }
    setBusy('')
  }

  function pick(r) {
    setF((s) => ({ ...s, lat: r.lat, lng: r.lng, country: r.country || s.country, place: r.label, mapsName: r.name, name: s.name || r.name }))
    setResults([])
  }

  // A Google Maps link: take the pin and name from it instead of a website preview.
  async function fromMaps(raw) {
    const url = normalizeUrl(raw.trim())
    setBusy('fetch')
    setMsg('')
    let hit = parseMapsUrl(url)
    let cover = ''
    // Open the link through the preview service: it gives the place photo, and
    // for short links (maps.app.goo.gl) the full address the link points to.
    try {
      const p = await fetchPreview(url)
      cover = p.image || ''
      if (!hit?.lat) hit = parseMapsUrl(p.url) || hit
      if (!hit?.name && p.title) hit = { ...hit, name: p.title.replace(/\s*[-·|]\s*Google Maps\s*$/i, '').trim() }
    } catch {
      /* fall back to whatever the link itself says */
    }
    setBusy('')
    if (!hit) {
      setMsg("Couldn't read that Maps link. Search the location below instead.")
      return
    }
    const name = hit.name ? (await toEnglish(hit.name)).text : ''
    setF((s) => ({
      ...s,
      website: '',
      mapsUrl: url,
      cover: cover || s.cover,
      name: s.name || name,
      ...(hit.lat != null ? { lat: hit.lat, lng: hit.lng, place: name || `${hit.lat.toFixed(4)}, ${hit.lng.toFixed(4)}`, mapsName: hit.name } : {}),
    }))
    if (hit.lat != null) setMsg('Got the location from the Google Maps link.')
    else {
      setMsg('Found the name in the link. Pick the right location below.')
      setQuery(name)
      findPlaces(name)
    }
  }

  async function pull() {
    if (isMapsUrl(normalizeUrl(f.website.trim()))) return fromMaps(f.website)
    const url = cleanUrl(normalizeUrl(f.website))
    if (!url) return
    setBusy('fetch')
    setMsg('')
    try {
      const p = await fetchPreview(url)
      const rawName = p.title.split(/[|–—]| - /)[0].trim()
      const [name, about] = await Promise.all([toEnglish(rawName), toEnglish(p.description)])
      const translated = about.from && about.from !== 'en' && about.from !== 'auto' ? langName(about.from) : null
      setF((s) => ({ ...s, website: url, name: s.name || name.text, about: s.about || about.text, cover: p.image || s.cover }))
      setMsg(translated ? `Pulled the details and translated them from ${translated}.` : 'Pulled title, description and cover photo.')
      // Find the location straight away, using the site's own name.
      const brand = domainOf(url).split('.')[0]
      setQuery(rawName)
      findPlaces(rawName, [`${rawName} ${brand}`, brand].filter((x) => x && x !== rawName))
    } catch {
      setMsg("Couldn't read that site. Fill it in by hand.")
    }
    setBusy('')
  }

  async function translateAbout() {
    setBusy('fetch')
    const r = await toEnglish(f.about)
    setF((s) => ({ ...s, about: r.text }))
    setBusy('')
  }

  async function submit(e) {
    e.preventDefault()
    if (!ok) return
    setBusy('save')
    // No photo from the link? Use the place's Wikipedia photo.
    const cover = f.cover || (await placePhoto(f.name, f.lat, f.lng))
    const website = f.website.trim() ? cleanUrl(normalizeUrl(f.website)) : ''
    const links = [{ id: uid(), title: 'Directions', url: 'directions' }]
    if (website) links.unshift({ id: uid(), title: 'Official website', url: website })
    if (f.mapsUrl) links.unshift({ id: uid(), title: 'Google Maps', url: f.mapsUrl })
    await onSave({
      name: f.name.trim(), mapsName: f.mapsName || '', country: f.country.trim(), lat: f.lat, lng: f.lng, status: f.status, month: f.month,
      note: f.note.trim(), about: f.about.trim(), cover, photoTried: true, website, facts: [], links, rsvps: [], comments: [],
    })
    onClose()
  }

  return (
    <Modal kicker="New place" title="Where to?" onClose={onClose} maxWidth={620}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Website or Google Maps link (fills the rest)" className="sm:col-span-2">
          <div className="flex gap-2">
            <input className="field" value={f.website} onChange={set('website')} placeholder="suntago.com or a Google Maps link" onPaste={(e) => {
              const t = e.clipboardData.getData('text')
              if (isMapsUrl(normalizeUrl(t.trim()))) { e.preventDefault(); setF((s) => ({ ...s, website: t.trim() })); fromMaps(t) }
            }} />
            <button type="button" onClick={pull} disabled={!f.website.trim() || !!busy} className="btn-dark shrink-0 disabled:opacity-40">
              {busy === 'fetch' ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Fetch
            </button>
          </div>
          {msg && <span className="text-[13px] text-slate">{msg}</span>}
        </Field>

        {f.cover && (
          <div className="relative h-36 overflow-hidden rounded-2xl sm:col-span-2">
            <img src={f.cover} alt="" className="h-full w-full object-cover" />
            <span className="lbl absolute left-3 top-3 rounded-md bg-ink/70 px-2 py-1">From {f.website ? domainOf(f.website) : 'Google Maps'}</span>
          </div>
        )}

        <Field label="Name" className="sm:col-span-2">
          <input className="field" value={f.name} onChange={set('name')} placeholder="Suntago Water World" />
        </Field>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <span className="lbl">Location (for the map pin and directions)</span>
          {located ? (
            <div className="well flex items-center gap-3 rounded-xl px-4 py-3">
              <MapPin size={16} className="shrink-0 text-accent" />
              <span className="min-w-0 flex-1 truncate text-[14px]">{f.place || `${f.lat.toFixed(4)}, ${f.lng.toFixed(4)}`}</span>
              <Check size={16} className="shrink-0 text-mist" />
              <button type="button" onClick={() => setF((s) => ({ ...s, lat: null, lng: null, place: '', mapsName: '' }))} className="text-[13px] text-slate hover:text-bone">Change</button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <input
                  className="field"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), findPlaces())}
                  placeholder="Search a place, e.g. Suntago Wodny Świat"
                />
                <button type="button" onClick={() => findPlaces()} disabled={!query.trim() || !!busy} className="btn-dark shrink-0 disabled:opacity-40">
                  {busy === 'search' ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />} Find
                </button>
              </div>
              {results.length > 0 && (
                <ul className="well overflow-hidden rounded-xl">
                  {results.map((r) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => pick(r)} data-ripple className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-white/[.04]">
                        <MapPin size={15} className="mt-0.5 shrink-0 text-slate" />
                        <span className="min-w-0">
                          <span className="block text-[14px]">{r.name}</span>
                          <span className="block truncate text-[12px] text-slate">{r.label}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => setManual((m) => !m)} className="self-start text-[12.5px] text-slate underline-offset-4 hover:text-bone hover:underline">
                {manual ? 'Hide coordinates' : 'Or enter coordinates by hand'}
              </button>
              {manual && (
                <div className="grid grid-cols-2 gap-2">
                  <input className="field font-mono" inputMode="decimal" placeholder="Latitude" onChange={(e) => setF((s) => ({ ...s, lat: parseFloat(e.target.value) }))} />
                  <input className="field font-mono" inputMode="decimal" placeholder="Longitude" onChange={(e) => setF((s) => ({ ...s, lng: parseFloat(e.target.value) }))} />
                </div>
              )}
            </>
          )}
        </div>

        <Field label="Country"><input className="field" value={f.country} onChange={set('country')} placeholder="Poland" /></Field>
        <Field label="Status">
          <select className="field" value={f.status} onChange={set('status')}>{PLACE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label="Month (optional)"><input type="month" className="field" value={f.month} onChange={set('month')} /></Field>
        <Field label="Short note"><input className="field" value={f.note} onChange={set('note')} placeholder="Weekend with friends" /></Field>
        <Field label="About" className="sm:col-span-2">
          <textarea className="field min-h-20 resize-y" value={f.about} onChange={set('about')} />
          {f.about.trim() && (
            <button type="button" onClick={translateAbout} disabled={!!busy} className="inline-flex items-center gap-1.5 self-start text-[12.5px] text-slate hover:text-bone">
              <Languages size={13} /> Translate to English
            </button>
          )}
        </Field>
        <div className="flex items-center justify-end gap-4 sm:col-span-2">
          {!located && f.name.trim() && <span className="text-[13px] text-slate">Pick a location first</span>}
          <button className="btn-primary" disabled={!ok || busy === 'save'}>{busy === 'save' ? 'Saving…' : 'Save place'}</button>
        </div>
      </form>
    </Modal>
  )
}
