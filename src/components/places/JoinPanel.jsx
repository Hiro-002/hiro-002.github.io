import { Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { dayLabel, tallyDates, uid } from '../../lib/format'
import { useOwner } from '../../lib/owner'
import Modal from '../ui/Modal'
import DatePicker from './DatePicker'

const meKey = (placeId) => `mirzo-hub:me:${placeId}`

function JoinModal({ place, choice, mine, onSave, onLeave, onClose }) {
  const [name, setName] = useState(mine?.name || localStorage.getItem('mirzo-hub:name') || '')
  const [dates, setDates] = useState(mine?.dates || [])
  const others = useMemo(() => {
    const t = {}
    ;(place.rsvps || []).filter((r) => r.id !== mine?.id).forEach((r) => r.dates.forEach((d) => (t[d] = (t[d] || 0) + 1)))
    return t
  }, [place.rsvps, mine])
  const isIn = choice === 'in'
  return (
    <Modal
      kicker={isIn ? "You're in" : 'Maybe'}
      title={<>Which days<span className="grad-text"> suit you?</span></>}
      onClose={onClose}
    >
      <label className="flex flex-col gap-2">
        <span className="lbl">Your name</span>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kasia" autoFocus={!mine} />
      </label>
      <DatePicker startMonth={place.month} value={dates} onChange={setDates} others={others} />
      <div className="flex items-center justify-between gap-3 pt-1">
        {mine ? (
          <button type="button" onClick={onLeave} className="text-[13px] text-slate underline-offset-4 hover:text-bone hover:underline">Remove me</button>
        ) : (
          <span className="lbl">{dates.length ? `${dates.length} day${dates.length > 1 ? 's' : ''} picked` : isIn ? 'Tap any days' : 'Dates optional'}</span>
        )}
        <button
          className="btn-primary"
          disabled={!name.trim() || (isIn && !dates.length)}
          onClick={() => {
            localStorage.setItem('mirzo-hub:name', name.trim())
            onSave({ name: name.trim(), dates, choice })
          }}
        >
          Save my dates
        </button>
      </div>
    </Modal>
  )
}

export default function JoinPanel({ place, update }) {
  const { isOwner } = useOwner()
  const [modal, setModal] = useState(null) // 'in' | 'maybe' | null
  const [myId, setMyId] = useState(() => localStorage.getItem(meKey(place.id)))
  const [text, setText] = useState('')
  const [cname, setCname] = useState(() => localStorage.getItem('mirzo-hub:name') || '')

  const rsvps = place.rsvps || []
  const comments = place.comments || []
  const mine = rsvps.find((r) => r.id === myId)
  const inCount = rsvps.filter((r) => r.choice === 'in').length
  const maybeCount = rsvps.filter((r) => r.choice === 'maybe').length
  const best = tallyDates(rsvps).slice(0, 3)
  const top = best[0]?.votes || 1

  async function save({ name, dates, choice }) {
    let next
    if (mine) next = rsvps.map((r) => (r.id === mine.id ? { ...r, name, dates, choice } : r))
    else {
      const id = uid()
      next = [...rsvps, { id, name, dates, choice }]
      localStorage.setItem(meKey(place.id), id)
      setMyId(id)
    }
    await update(place.id, { rsvps: next })
    setModal(null)
  }
  async function leave() {
    await update(place.id, { rsvps: rsvps.filter((r) => r.id !== myId) })
    localStorage.removeItem(meKey(place.id))
    setMyId(null)
    setModal(null)
  }
  async function post(e) {
    e.preventDefault()
    if (!cname.trim() || !text.trim()) return
    localStorage.setItem('mirzo-hub:name', cname.trim())
    const tag = mine ? (mine.choice === 'in' ? 'In' : 'Maybe') : 'Comment'
    await update(place.id, { comments: [{ id: uid(), name: cname.trim(), tag, text: text.trim() }, ...comments] })
    setText('')
  }

  const whoFor = (date) => rsvps.filter((r) => r.dates.includes(date)).map((r) => r.name).join(', ')

  return (
    <aside className="card flex min-w-0 flex-[2_1_340px] flex-col gap-6 p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="display text-[26px] leading-none">Coming along?</h2>
        <span className="lbl shrink-0">{inCount} in · {maybeCount} maybe</span>
      </div>

      <div className="flex gap-2.5">
        <button
          onClick={() => setModal('in')}
          className={`flex-1 ${mine?.choice === 'in' ? 'btn-primary' : 'btn-dark !border-accent/50 !bg-transparent'} !min-h-12`}
        >
          {mine?.choice === 'in' ? '✓ ' : ''}I'm in
        </button>
        <button
          onClick={() => setModal('maybe')}
          className={`btn-dark flex-1 !min-h-12 ${mine?.choice === 'maybe' ? '!border-bone !bg-bone !text-ink' : ''}`}
        >
          {mine?.choice === 'maybe' ? '✓ ' : ''}Maybe
        </button>
      </div>

      {best.length > 0 && (
        <div className="well flex flex-col gap-3 rounded-2xl p-5">
          <span className="lbl">Best dates so far</span>
          {best.map((b) => (
            <div key={b.date} className="grid grid-cols-[96px_1fr_20px] items-center gap-3" title={whoFor(b.date)}>
              <span className="text-[14px]">{dayLabel(b.date)}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#1E2330]">
                <div className="h-full rounded-full bg-bone transition-all duration-500" style={{ width: `${(b.votes / top) * 100}%` }} />
              </div>
              <span className="text-right font-mono text-[12px] text-mist">{b.votes}</span>
            </div>
          ))}
          <p className="text-[12.5px] text-slate">{whoFor(best[0].date)}</p>
        </div>
      )}

      <form onSubmit={post} className="flex flex-col gap-2.5">
        <label className="lbl" htmlFor="c-name">Your name</label>
        <input id="c-name" className="field" value={cname} onChange={(e) => setCname(e.target.value)} placeholder="e.g. Kasia" />
        <label className="lbl mt-1.5" htmlFor="c-text">Message</label>
        <textarea id="c-text" className="field resize-none" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Count me in for the weekend" />
        <button className="btn-dark self-end" disabled={!cname.trim() || !text.trim()}>Post</button>
      </form>

      <div className="flex flex-col border-t border-line">
        {comments.map((c) => (
          <div key={c.id} className="group flex gap-3.5 border-b border-line py-4">
            <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#1E2330] text-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,.08)]">
              {c.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px]"><span className="font-semibold">{c.name}</span> <span className="lbl ml-1.5 !text-[10px]">{c.tag}</span></p>
              <p className="mt-1 text-[14px] text-slate">{c.text}</p>
            </div>
            {isOwner && (
              <button onClick={() => update(place.id, { comments: comments.filter((x) => x.id !== c.id) })} aria-label="Delete comment" className="self-start text-slate opacity-0 group-hover:opacity-100 hover:text-bone">
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            )}
          </div>
        ))}
        {comments.length === 0 && <p className="lbl py-5">No messages yet</p>}
      </div>

      {modal && (
        <JoinModal place={place} choice={modal} mine={mine} onSave={save} onLeave={leave} onClose={() => setModal(null)} />
      )}
    </aside>
  )
}
