import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { profile } from '../../data/initialData'
import { useOwner } from '../../lib/owner'
import { storage } from '../../lib/storage'
import Modal from '../ui/Modal'

function Ring({ value, label, size = 150 }) {
  const inner = size - 18
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full shadow-[0_20px_40px_-12px_rgba(0,0,0,.9)]"
      style={{ width: size, height: size, background: `conic-gradient(#8b6dff 0%, #c04bff ${value}%, #1d1d26 ${value}% 100%)` }}
    >
      <div
        className="flex flex-col items-center justify-center rounded-full shadow-[inset_0_2px_8px_rgba(0,0,0,.8)]"
        style={{ width: inner, height: inner, background: 'linear-gradient(180deg,#16161d,#0b0b10)' }}
      >
        <span className="display leading-none" style={{ fontSize: size * 0.29 }}>{value}%</span>
        {label && <span className="lbl !text-[10px]">{label}</span>}
      </div>
    </div>
  )
}

function EditFocus({ focus, onSave, onClose }) {
  const [f, setF] = useState(focus)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <Modal kicker="Now" title="Edit your focus" onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (!f.title.trim()) return
          onSave({ ...f, title: f.title.trim(), sub: f.sub.trim(), label: f.label.trim(), progress: Number(f.progress) })
        }}
      >
        <label className="flex flex-col gap-1.5">
          <span className="lbl">Main goal</span>
          <input className="field" value={f.title} onChange={set('title')} placeholder="Ship the hub." autoFocus />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="lbl">Second line (optional)</span>
          <input className="field" value={f.sub} onChange={set('sub')} placeholder="Save for a trip." />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="lbl flex justify-between"><span>Progress</span><span className="!text-bone">{f.progress}%</span></span>
          <input type="range" min="0" max="100" step="5" value={f.progress} onChange={set('progress')} className="accent-[#8b6dff]" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="lbl">Deadline label (optional)</span>
          <input className="field" value={f.label} onChange={set('label')} placeholder="Q1 2027" />
        </label>
        <button className="btn-primary mt-2 justify-center" disabled={!f.title.trim()}>Save</button>
      </form>
    </Modal>
  )
}

export default function NowCard({ glow }) {
  const { isOwner } = useOwner()
  const [loaded, setLoaded] = useState(null)
  const focus = loaded || profile.focus
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const load = () => storage.getSetting('focus', profile.focus).then(setLoaded).catch(() => setLoaded(profile.focus))
    load()
    window.addEventListener('mirzo-hub:reload', load)
    return () => window.removeEventListener('mirzo-hub:reload', load)
  }, [])

  async function save(next) {
    await storage.setSetting('focus', next)
    setLoaded(next)
    setEditing(false)
  }

  return (
    <article
      id="now"
      className={`card relative flex min-h-[260px] flex-[2_1_520px] flex-wrap items-center justify-between gap-8 p-8 transition-shadow duration-700 sm:p-9 ${
        glow ? '!shadow-[0_0_0_1px_rgba(243,244,246,.5),0_40px_80px_-30px_rgba(0,0,0,.9)]' : ''
      }`}
    >
      {isOwner && (
        <button
          onClick={() => setEditing(true)}
          className="btn-dark absolute right-4 top-4 !h-9 !gap-1.5 !px-3 !text-[13px]"
          aria-label="Edit focus"
        >
          <Pencil size={14} /> Edit
        </button>
      )}
      <div className="flex max-w-sm flex-col gap-3.5 transition-opacity" style={{ opacity: loaded ? 1 : 0 }}>
        <span className="lbl">Now</span>
        <h2 className="display text-[30px] leading-[1.1] sm:text-[34px]">
          {focus.title}
          {focus.sub && (
            <>
              <br />
              <span className="grad-text">{focus.sub}</span>
            </>
          )}
        </h2>
      </div>
      <div className="transition-opacity" style={{ opacity: loaded ? 1 : 0 }}>
        <Ring value={focus.progress} label={focus.label} />
      </div>
      {editing && <EditFocus focus={focus} onSave={save} onClose={() => setEditing(false)} />}
    </article>
  )
}
