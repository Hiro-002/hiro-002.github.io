// Storage adapter. Every UI component talks to this API only, through the
// hooks in useCollection.js. With Supabase configured (src/lib/supabase.js)
// everything is shared; without it, data stays in this browser.
import * as seed from '../data/initialData'
import { supabase } from './supabase'

const PREFIX = 'mirzo-hub:v2:'
const SEEDS = { posts: seed.posts, places: seed.places, links: seed.links }
export const remote = !!supabase

/* ---------- this browser (fallback, and the source for the first upload) ---------- */

function readLocal(collection) {
  try {
    const raw = localStorage.getItem(PREFIX + collection)
    if (raw) return JSON.parse(raw)
  } catch {
    /* fall through to seed */
  }
  return structuredClone(SEEDS[collection] ?? [])
}
function writeLocal(collection, items) {
  localStorage.setItem(PREFIX + collection, JSON.stringify(items))
}
function readLocalSetting(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw) return { ...fallback, ...JSON.parse(raw) }
  } catch {
    /* use fallback */
  }
  return { ...fallback }
}

const newId = (collection) =>
  `${collection.slice(0, 2)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const local = {
  async list(c) {
    return readLocal(c)
  },
  async create(c, data) {
    const item = { id: newId(c), createdAt: new Date().toISOString(), ...data }
    writeLocal(c, [item, ...readLocal(c)])
    return item
  },
  async update(c, id, patch) {
    const items = readLocal(c).map((it) => (it.id === id ? { ...it, ...patch } : it))
    writeLocal(c, items)
    return items.find((it) => it.id === id)
  },
  async remove(c, id) {
    writeLocal(c, readLocal(c).filter((it) => it.id !== id))
  },
  async getSetting(key, fallback) {
    return readLocalSetting(key, fallback)
  },
  async setSetting(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return value
  },
}

/* ---------- Supabase ---------- */

const rowToItem = (r) => ({ ...r.data, id: r.id })
const itemToData = (item) => {
  const { id: _id, ...data } = item
  return data
}
function check({ data, error }) {
  if (error) throw error
  return data
}

const queues = {}

const shared = {
  async list(c) {
    const rows = check(await supabase.from('items').select('id,data').eq('collection', c).order('created_at', { ascending: false }))
    return rows.map(rowToItem)
  },
  async create(c, data) {
    const item = { id: newId(c), createdAt: new Date().toISOString(), ...data }
    check(await supabase.from('items').insert({ collection: c, id: item.id, data: itemToData(item) }))
    return item
  },
  // Read-merge-write, one at a time per item, so two quick updates
  // (e.g. cover photo + translation) can't overwrite each other.
  update(c, id, patch) {
    const key = `${c}/${id}`
    const run = (queues[key] || Promise.resolve()).catch(() => {}).then(async () => {
      const row = check(await supabase.from('items').select('data').eq('collection', c).eq('id', id).single())
      const data = { ...row.data, ...patch }
      check(await supabase.from('items').update({ data }).eq('collection', c).eq('id', id))
      return { ...data, id }
    })
    queues[key] = run
    return run
  },
  async remove(c, id) {
    check(await supabase.from('items').delete().eq('collection', c).eq('id', id))
  },
  async getSetting(key, fallback) {
    const row = check(await supabase.from('items').select('data').eq('collection', 'settings').eq('id', key).maybeSingle())
    return { ...fallback, ...(row?.data || {}) }
  },
  async setSetting(key, value) {
    check(await supabase.from('items').upsert({ collection: 'settings', id: key, data: value }))
    return value
  },
}

const base = remote ? shared : local

export const storage = {
  ...base,

  // Visitor actions on a place. Anyone may do these; on Supabase they go
  // through database functions that touch only rsvps / comments.
  async rsvp(placeId, rsvp) {
    if (!remote) {
      const p = readLocal('places').find((x) => x.id === placeId)
      const rsvps = [...(p?.rsvps || []).filter((r) => r.id !== rsvp.id), rsvp]
      return (await local.update('places', placeId, { rsvps })).rsvps
    }
    return check(await supabase.rpc('place_rsvp', { place_id: placeId, rsvp }))
  },
  async unrsvp(placeId, rsvpId) {
    if (!remote) {
      const p = readLocal('places').find((x) => x.id === placeId)
      return (await local.update('places', placeId, { rsvps: (p?.rsvps || []).filter((r) => r.id !== rsvpId) })).rsvps
    }
    return check(await supabase.rpc('place_unrsvp', { place_id: placeId, rsvp_id: rsvpId }))
  },
  async comment(placeId, comment) {
    if (!remote) {
      const p = readLocal('places').find((x) => x.id === placeId)
      return (await local.update('places', placeId, { comments: [comment, ...(p?.comments || [])] })).comments
    }
    return check(await supabase.rpc('place_comment', { place_id: placeId, comment }))
  },

  /**
   * First sign-in: if the shared database is empty, upload what this browser
   * has (your Owner-mode edits, or the starter content). Returns true if it uploaded.
   */
  async uploadLocalIfEmpty(focusFallback) {
    if (!remote) return false
    const { count, error } = await supabase.from('items').select('id', { count: 'exact', head: true })
    if (error) throw error
    if (count > 0) return false
    const rows = []
    for (const c of Object.keys(SEEDS)) {
      readLocal(c).forEach((item, i) =>
        rows.push({ collection: c, id: item.id, data: itemToData(item), created_at: new Date(Date.now() - i * 1000).toISOString() }),
      )
    }
    rows.push({ collection: 'settings', id: 'focus', data: readLocalSetting('focus', focusFallback) })
    check(await supabase.from('items').insert(rows))
    return true
  },
}
