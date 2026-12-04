import { Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { CITY_PRESETS, PLACE_STATUSES } from '../../data/initialData'
import { domainOf, normalizeUrl, uid } from '../../lib/format'
import { fetchPreview } from '../../lib/preview'
import Field from '../ui/Field'
import Modal from '../ui/Modal'

const EMPTY = { website: '', name: '', country: '', lat: '', lng: '', status: 'Wish', month: '', note: '', about: '', cover: '' }

export default function PlaceForm({ onSave, onClose }) {
  const [f, setF] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const lat = parseFloat(f.lat)
  const lng = parseFloat(f.lng)
  const ok = f.name.trim() && !isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180

  async function pull() {
    const url = normalizeUrl(f.website)
    if (!url) return
    setBusy(true)
    setMsg('')
    try {
      const p = await fetchPreview(url)
      setF((s) => ({ ...s, website: url, name: s.name || p.title.split(/[|–—-]/)[0].trim(), about: s.about || p.description, cover: p.image || s.cover }))
      setMsg(p.image ? 'Pulled title, description and cover photo.' : 'Pulled title and description.')
    } catch {
      setMsg("Couldn't read that site. Fill it in by hand.")
    }
    setBusy(false)
  }

  function preset(e) {
    const p = CITY_PRESETS.find((c) => c.name === e.target.value)
    if (p) setF((s) => ({ ...s, name: s.name || p.name, country: p.country, lat: String(p.lat), lng: String(p.lng) }))
  }

  async function submit(e) {
    e.preventDefault()
    if (!ok) return
    const website = normalizeUrl(f.website)
    const links = [{ id: uid(), title: 'Directions', url: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` }]
    if (website) links.unshift({ id: uid(), title: 'Official website', url: website })
    await onSave({
      name: f.name.trim(), country: f.country.trim(), lat, lng, status: f.status, month: f.month,
      note: f.note.trim(), about: f.about.trim(), cover: f.cover, website, facts: [], links, rsvps: [], comments: [],
    })
    onClose()
  }

  return (
    <Modal kicker="New place" title="Where to?" onClose={onClose} maxWidth={620}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Website (fills the rest)" className="sm:col-span-2">
          <div className="flex gap-2">
            <input className="field" value={f.website} onChange={set('website')} placeholder="wieliczka-saltmine.com" />
            <button type="button" onClick={pull} disabled={!f.website.trim() || busy} className="btn-dark shrink-0 disabled:opacity-40">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Fetch
            </button>
          </div>
          {msg && <span className="text-[13px] text-slate">{msg}</span>}
        </Field>
        {f.cover && (
          <div className="relative h-36 overflow-hidden rounded-2xl sm:col-span-2">
            <img src={f.cover} alt="" className="h-full w-full object-cover" />
            <span className="lbl absolute left-3 top-3 rounded-md bg-ink/70 px-2 py-1">From {domainOf(f.website)}</span>
          </div>
        )}
        <Field label="Name"><input className="field" value={f.name} onChange={set('name')} placeholder="Wieliczka Salt Mine" /></Field>
        <Field label="Quick location">
          <select className="field" defaultValue="" onChange={preset}>
            <option value="" disabled>Pick a city…</option>
            {CITY_PRESETS.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Latitude"><input className="field font-mono" inputMode="decimal" value={f.lat} onChange={set('lat')} placeholder="49.98" /></Field>
        <Field label="Longitude"><input className="field font-mono" inputMode="decimal" value={f.lng} onChange={set('lng')} placeholder="20.05" /></Field>
        <Field label="Country"><input className="field" value={f.country} onChange={set('country')} placeholder="Poland" /></Field>
        <Field label="Status">
          <select className="field" value={f.status} onChange={set('status')}>{PLACE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label="Month (optional)"><input type="month" className="field" value={f.month} onChange={set('month')} /></Field>
        <Field label="Short note"><input className="field" value={f.note} onChange={set('note')} placeholder="Day trip from Kraków." /></Field>
        <Field label="About" className="sm:col-span-2"><textarea className="field min-h-20 resize-y" value={f.about} onChange={set('about')} /></Field>
        <div className="flex justify-end sm:col-span-2">
          <button className="btn-primary" disabled={!ok}>Save place</button>
        </div>
      </form>
    </Modal>
  )
}
