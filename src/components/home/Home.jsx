import { ArrowRight, Plus, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { POST_TAGS, profile } from '../../data/initialData'
import { daysUntil, domainOf, monthLabel, normalizeUrl, shortDate, today } from '../../lib/format'
import { useOwner } from '../../lib/owner'
import { href } from '../../lib/router'
import MiniMap from './MiniMap'

function StatusPill() {
  return (
    <span className="glass inline-flex items-center gap-2.5 rounded-full !shadow-none py-[7px] pl-2.5 pr-3.5">
      <span className="relative flex h-2 w-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_#7C5CFF]" />
      </span>
      <span className="lbl !text-mist">
        {profile.city} · {profile.status}
      </span>
    </span>
  )
}

function Ring({ value, size = 150 }) {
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
        <span className="lbl !text-[10px]">{profile.focus.label}</span>
      </div>
    </div>
  )
}

function Composer({ onPublish, onClose }) {
  const [f, setF] = useState({ title: '', body: '', tag: 'Life' })
  const ok = f.title.trim()
  return (
    <form
      className="card animate-pop flex flex-col gap-4 p-6 sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!ok) return
        await onPublish({ ...f, title: f.title.trim(), body: f.body.trim(), date: today() })
        onClose()
      }}
    >
      <div className="flex items-center justify-between">
        <span className="lbl">New entry</span>
        <button type="button" onClick={onClose} aria-label="Close" className="text-slate hover:text-bone"><X size={18} /></button>
      </div>
      <input className="field display !text-[26px]" placeholder="Headline" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} autoFocus />
      <textarea className="field min-h-24 resize-y" placeholder="A few lines (optional)" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="seg well" role="tablist">
          {POST_TAGS.map((t) => (
            <button type="button" key={t} role="tab" aria-selected={f.tag === t} onClick={() => setF({ ...f, tag: t })}>{t}</button>
          ))}
        </div>
        <button className="btn-primary" disabled={!ok}>Publish</button>
      </div>
    </form>
  )
}

function Kept({ links }) {
  const { isOwner } = useOwner()
  const [url, setUrl] = useState('')
  async function add(e) {
    e.preventDefault()
    const u = normalizeUrl(url)
    if (!u) return
    const d = domainOf(u)
    await links.create({ url: u, title: d.split('.')[0].replace(/^./, (c) => c.toUpperCase()) })
    setUrl('')
  }
  return (
    <section className="flex flex-wrap items-center gap-3">
      <span className="lbl mr-3">Kept</span>
      {links.items.map((l) => (
        <span key={l.id} className="group relative">
          <a
            href={l.url}
            target="_blank"
            rel="noreferrer"
            data-ripple
            className="inline-flex items-center gap-2.5 rounded-full border border-line bg-coal py-2 pl-2 pr-4 text-[14px] shadow-[0_8px_20px_-8px_rgba(0,0,0,.8)] transition-colors hover:bg-coal-2"
          >
            <span className="flex h-[26px] w-[26px] items-center justify-center overflow-hidden rounded-full bg-coal-2 text-[12px]">
              <img src={`https://www.google.com/s2/favicons?domain=${domainOf(l.url)}&sz=64`} alt="" className="h-4 w-4" onError={(e) => (e.currentTarget.style.display = 'none')} />
            </span>
            {l.title}
          </a>
          {isOwner && (
            <button onClick={() => links.remove(l.id)} aria-label={`Remove ${l.title}`} className="absolute -right-1.5 -top-1.5 hidden h-6 w-6 items-center justify-center rounded-full bg-coal-2 text-slate group-hover:flex hover:text-bone">
              <X size={12} />
            </button>
          )}
        </span>
      ))}
      {isOwner && (
        <form onSubmit={add} className="flex items-center gap-2">
          <input className="field !w-52 !rounded-full !py-2" placeholder="Paste a link" value={url} onChange={(e) => setUrl(e.target.value)} />
          <button className="btn-dark !h-10 !min-h-0 !w-10 !p-0" aria-label="Add link"><Plus size={16} /></button>
        </form>
      )}
    </section>
  )
}

export default function Home({ posts, places, links }) {
  const { isOwner } = useOwner()
  const [tag, setTag] = useState('All')
  const [composing, setComposing] = useState(false)
  const [glow, setGlow] = useState(false)

  const sorted = useMemo(() => [...posts.items].sort((a, b) => b.date.localeCompare(a.date)), [posts.items])
  const shown = tag === 'All' ? sorted : sorted.filter((p) => p.tag === tag)
  const next = useMemo(
    () =>
      places.items
        .filter((p) => p.status === 'Planned' && p.month)
        .sort((a, b) => a.month.localeCompare(b.month))[0],
    [places.items],
  )
  const countdown = next && daysUntil(next.month)

  function roadmap() {
    document.getElementById('now')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setGlow(true)
    setTimeout(() => setGlow(false), 1600)
  }

  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col items-center gap-7 pb-6 pt-10 text-center sm:pt-16">
        <StatusPill />
        <h1 className="display text-[clamp(44px,7vw,92px)] leading-[1.02]">
          Building, <span className="grad-text">going,</span>
          <br />
          keeping.
        </h1>
        <p className="max-w-md text-[16px] text-slate">Plans, places and the people coming along. Written down as it happens.</p>
        <button className="btn-primary !h-14 !px-7 !text-[15px]" onClick={roadmap}>
          View roadmap <ArrowRight size={16} />
        </button>
      </section>

      <section className="flex flex-wrap gap-5">
        <article
          id="now"
          className={`card flex min-h-[260px] flex-[2_1_520px] flex-wrap items-center justify-between gap-8 p-8 transition-shadow duration-700 sm:p-9 ${
            glow ? '!shadow-[0_0_0_1px_rgba(243,244,246,.5),0_40px_80px_-30px_rgba(0,0,0,.9)]' : ''
          }`}
        >
          <div className="flex max-w-sm flex-col gap-3.5">
            <span className="lbl">Now</span>
            <h2 className="display text-[30px] leading-[1.1] sm:text-[34px]">
              {profile.focus.title}
              <br />
              <span className="grad-text">{profile.focus.sub}</span>
            </h2>
          </div>
          <Ring value={profile.focus.progress} />
        </article>

        {next && (
          <a href={href.place(next.id)} data-ripple className="card flex min-h-[260px] flex-[1_1_300px] flex-col justify-between p-8 transition-transform hover:-translate-y-0.5">
            <span className="lbl">Next trip</span>
            <div>
              <p className="display text-[44px] leading-none sm:text-[52px]">{next.name.split(' ')[0]}</p>
              <p className="mt-2.5 text-[14px] text-slate">{monthLabel(next.month)}</p>
            </div>
            {countdown ? (
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[28px]">{countdown}</span>
                <span className="lbl">days</span>
              </div>
            ) : <span className="lbl">This month</span>}
          </a>
        )}

        <a href={href.places} data-ripple className="card relative min-h-[300px] flex-[1_1_360px] overflow-hidden">
          <MiniMap places={places.items} />
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(70% 75% at 50% 50%, rgba(11,11,16,0), #0b0b10 98%)' }} />
          <div className="absolute inset-x-6 bottom-6 flex items-center justify-between">
            <span className="lbl !text-mist">{places.items.length} places</span>
            <span className="lbl !text-mist">Open map →</span>
          </div>
        </a>

        <article className="card flex min-h-[300px] flex-[2_1_520px] flex-col p-3">
          {sorted.slice(0, 4).map((p, i) => (
            <a key={p.id} href={`#post-${p.id}`} className={`flex items-center justify-between gap-4 rounded-[14px] px-6 py-[22px] transition-colors hover:bg-white/[.03] ${i === 0 ? 'bg-white/[.025]' : ''}`}>
              <span className="text-[17px]">{p.title}</span>
              <span className="lbl shrink-0">{shortDate(p.date)}</span>
            </a>
          ))}
        </article>
      </section>

      <section className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="display text-[44px] leading-none">Journal<span className="grad-text">.</span></h2>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <div className="seg seg-fill well max-sm:[&>*]:!text-[13px] max-sm:[&>*]:!px-1" role="tablist">
              {['All', ...POST_TAGS].map((t) => (
                <button key={t} role="tab" aria-selected={tag === t} onClick={() => setTag(t)}>{t}</button>
              ))}
            </div>
            {isOwner && !composing && (
              <button className="btn-primary" onClick={() => setComposing(true)}><Plus size={16} /> New entry</button>
            )}
          </div>
        </div>

        {isOwner && composing && <Composer onPublish={posts.create} onClose={() => setComposing(false)} />}

        <div className="grid gap-5 md:grid-cols-2">
          {shown.map((p) => (
            <article id={`post-${p.id}`} key={p.id} className="card group flex scroll-mt-24 flex-col gap-4 p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="lbl">{shortDate(p.date)} · {p.tag}</span>
                {isOwner && (
                  <button onClick={() => posts.remove(p.id)} aria-label="Delete entry" className="text-slate opacity-0 transition group-hover:opacity-100 hover:text-bone">
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                )}
              </div>
              <h3 className="display text-[24px] leading-[1.2]">{p.title}</h3>
              {p.body && <p className="text-slate">{p.body}</p>}
            </article>
          ))}
          {shown.length === 0 && <p className="lbl py-10">Nothing here yet</p>}
        </div>
      </section>

      <Kept links={links} />
    </div>
  )
}
