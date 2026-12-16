import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { dayLabel, monthLong, parseISO, toISO } from '../../lib/format'
import Modal from '../ui/Modal'

const WD = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const monthKey = (iso) => iso.slice(0, 7)

/** Everyone's picked days at a glance: a heat calendar, a ranking and a per-person list. */
export default function DatesOverview({ place, onClose }) {
  const rsvps = useMemo(() => place.rsvps || [], [place.rsvps])

  // date -> { in: [names], maybe: [names] }
  const byDate = useMemo(() => {
    const m = {}
    rsvps.forEach((r) =>
      (r.dates || []).forEach((d) => {
        m[d] ||= { in: [], maybe: [] }
        m[d][r.choice === 'in' ? 'in' : 'maybe'].push(r.name)
      }),
    )
    return m
  }, [rsvps])
  const ranked = useMemo(
    () =>
      Object.entries(byDate)
        .map(([date, v]) => ({ date, ...v, total: v.in.length + v.maybe.length }))
        .sort((a, b) => b.total - a.total || b.in.length - a.in.length || a.date.localeCompare(b.date)),
    [byDate],
  )
  const max = ranked[0]?.total || 1
  const months = useMemo(() => [...new Set(Object.keys(byDate).map(monthKey))].sort(), [byDate])

  const [month, setMonth] = useState(() => (ranked[0] ? monthKey(ranked[0].date) : place.month || toISO(new Date()).slice(0, 7)))
  const [picked, setPicked] = useState(() => ranked[0]?.date || null)

  const cursor = parseISO(`${month}-01`)
  const cells = useMemo(() => {
    const lead = (cursor.getDay() + 6) % 7
    const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    const out = Array.from({ length: lead }, () => null)
    for (let n = 1; n <= days; n++) out.push(toISO(new Date(cursor.getFullYear(), cursor.getMonth(), n, 12)))
    return out
  }, [month]) // eslint-disable-line react-hooks/exhaustive-deps

  const move = (k) => {
    const d = new Date(cursor.getFullYear(), cursor.getMonth() + k, 1, 12)
    setMonth(toISO(d).slice(0, 7))
  }
  const sel = picked && byDate[picked]

  return (
    <Modal kicker="Best dates" title={<>Who's free<span className="grad-text"> when?</span></>} onClose={onClose} maxWidth={560}>
      <p className="text-[14px] text-slate">
        {rsvps.length} {rsvps.length === 1 ? 'person' : 'people'} · {ranked.length} day{ranked.length === 1 ? '' : 's'} picked
        {months.length > 1 && <> · {months.length} months</>}
      </p>

      {/* Heat calendar */}
      <div className="well flex flex-col gap-3 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} className="btn-dark !h-9 !min-h-0 !w-9 !p-0" aria-label="Previous month"><ChevronLeft size={15} /></button>
          <span className="text-[15px] font-medium">{monthLong(cursor)}</span>
          <button type="button" onClick={() => move(1)} className="btn-dark !h-9 !min-h-0 !w-9 !p-0" aria-label="Next month"><ChevronRight size={15} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {WD.map((d) => <span key={d} className="lbl !text-[10px] py-1">{d}</span>)}
          {cells.map((iso, i) => {
            if (!iso) return <span key={`b${i}`} />
            const v = byDate[iso]
            const n = v ? v.in.length + v.maybe.length : 0
            const heat = n / max
            return (
              <button
                type="button"
                key={iso}
                disabled={!n}
                onClick={() => setPicked(iso)}
                aria-pressed={picked === iso}
                aria-label={`${dayLabel(iso)}: ${n} picked`}
                className={`flex h-11 flex-col items-center justify-center rounded-xl text-[14px] transition-all ${
                  picked === iso ? 'ring-2 ring-bone' : ''
                } ${n ? 'text-white' : 'text-[#E5E7EB]/30'}`}
                style={{ background: n ? `rgba(139,109,255,${0.18 + heat * 0.72})` : '#0b0b10' }}
              >
                {parseISO(iso).getDate()}
                {n > 0 && <span className="font-mono text-[10px] leading-none opacity-80">{n}</span>}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          <span className="lbl !text-[10px]">Fewer</span>
          {[0.25, 0.5, 0.75, 1].map((h) => <span key={h} className="h-2.5 w-5 rounded" style={{ background: `rgba(139,109,255,${0.18 + h * 0.72})` }} />)}
          <span className="lbl !text-[10px]">More</span>
        </div>
      </div>

      {/* Selected day */}
      {sel && (
        <div className="flex flex-col gap-2">
          <span className="lbl">{dayLabel(picked)}</span>
          <div className="flex flex-wrap gap-2">
            {sel.in.map((n, i) => <span key={`i${i}`} className="rounded-full bg-accent/25 px-3 py-1 text-[13px]">{n} · in</span>)}
            {sel.maybe.map((n, i) => <span key={`m${i}`} className="rounded-full border border-white/10 px-3 py-1 text-[13px] text-slate">{n} · maybe</span>)}
          </div>
        </div>
      )}

      {/* Ranking */}
      {ranked.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <span className="lbl">Most picked</span>
          {ranked.slice(0, 8).map((d) => (
            <button key={d.date} type="button" onClick={() => { setPicked(d.date); setMonth(monthKey(d.date)) }} className="grid grid-cols-[92px_1fr_24px] items-center gap-3 text-left">
              <span className="text-[14px]">{dayLabel(d.date)}</span>
              <span className="flex h-2 overflow-hidden rounded-full bg-[#1E2330]">
                <span className="h-full bg-bone" style={{ width: `${(d.in.length / max) * 100}%` }} />
                <span className="h-full bg-slate/60" style={{ width: `${(d.maybe.length / max) * 100}%` }} />
              </span>
              <span className="text-right font-mono text-[12px] text-mist">{d.total}</span>
            </button>
          ))}
          <div className="flex gap-4">
            <span className="lbl flex items-center gap-1.5 !text-[10px]"><span className="h-2 w-3 rounded bg-bone" /> In</span>
            <span className="lbl flex items-center gap-1.5 !text-[10px]"><span className="h-2 w-3 rounded bg-slate/60" /> Maybe</span>
          </div>
        </div>
      )}

      {/* Per person */}
      {rsvps.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="lbl">Everyone's picks</span>
          {rsvps.map((r) => (
            <div key={r.id} className="flex flex-col gap-1.5 border-b border-line py-2.5 last:border-0">
              <span className="text-[14px]"><span className="font-semibold">{r.name}</span> <span className="lbl ml-1 !text-[10px]">{r.choice === 'in' ? 'In' : 'Maybe'}</span></span>
              <div className="flex flex-wrap gap-1.5">
                {(r.dates || []).length ? (
                  [...r.dates].sort().map((d) => (
                    <button key={d} type="button" onClick={() => { setPicked(d); setMonth(monthKey(d)) }} className="rounded-lg bg-[#1E2330] px-2 py-0.5 text-[12px] text-mist hover:text-bone">{dayLabel(d)}</button>
                  ))
                ) : (
                  <span className="text-[12px] text-slate">No days picked</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  )
}
