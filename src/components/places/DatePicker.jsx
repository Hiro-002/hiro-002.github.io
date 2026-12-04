import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { monthLong, parseISO, toISO } from '../../lib/format'

const WD = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** Month calendar, multi-select. Dots show how many others picked a day. */
export default function DatePicker({ startMonth, value, onChange, others = {} }) {
  const [cursor, setCursor] = useState(() => {
    const d = startMonth ? parseISO(startMonth) : new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1, 12)
  })
  const todayIso = toISO(new Date())

  const cells = useMemo(() => {
    const first = new Date(cursor)
    const lead = (first.getDay() + 6) % 7
    const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    const out = Array.from({ length: lead }, () => null)
    for (let n = 1; n <= days; n++) out.push(toISO(new Date(cursor.getFullYear(), cursor.getMonth(), n, 12)))
    return out
  }, [cursor])

  const move = (k) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + k, 1, 12))
  const toggle = (iso) => onChange(value.includes(iso) ? value.filter((d) => d !== iso) : [...value, iso].sort())

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => move(-1)} className="btn-dark !h-10 !min-h-0 !w-10 !p-0" aria-label="Previous month"><ChevronLeft size={16} /></button>
        <span className="text-[15px] font-medium">{monthLong(cursor)}</span>
        <button type="button" onClick={() => move(1)} className="btn-dark !h-10 !min-h-0 !w-10 !p-0" aria-label="Next month"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WD.map((d) => <span key={d} className="lbl !text-[10px] py-1">{d}</span>)}
        {cells.map((iso, i) => {
          if (!iso) return <span key={`b${i}`} />
          const on = value.includes(iso)
          const past = iso < todayIso
          const n = others[iso] || 0
          return (
            <button
              type="button"
              key={iso}
              disabled={past}
              onClick={() => toggle(iso)}
              aria-pressed={on}
              aria-label={`${iso}${n ? `, ${n} others picked this` : ''}`}
              data-ripple
              className={`relative flex h-11 flex-col items-center justify-center gap-[3px] overflow-hidden rounded-xl text-[14px] transition-all duration-150 disabled:opacity-25 ${
                on
                  ? 'bg-accent font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.45),0_8px_18px_-8px_rgba(124,92,255,.7)]'
                  : 'border border-white/5 bg-[#0b0b10] text-[#E5E7EB] hover:border-white/15'
              }`}
            >
              {parseISO(iso).getDate()}
              <span className="flex h-1 gap-[2px]">
                {Array.from({ length: Math.min(n, 4) }).map((_, k) => (
                  <span key={k} className={`h-1 w-1 rounded-full ${on ? 'bg-white/70' : 'bg-accent'}`} />
                ))}
              </span>
            </button>
          )
        })}
      </div>
      <p className="lbl !text-[10px]">Dots = days others picked</p>
    </div>
  )
}
