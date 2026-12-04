// Storage adapter. Every UI component talks to this API only, through the
// hooks in useCollection.js. To move to Supabase, replace the four functions
// below with Supabase queries; the signatures (all async) stay the same.
import * as seed from '../data/initialData'

const PREFIX = 'mirzo-hub:v2:'
const SEEDS = { posts: seed.posts, places: seed.places, links: seed.links }

function read(collection) {
  try {
    const raw = localStorage.getItem(PREFIX + collection)
    if (raw) return JSON.parse(raw)
  } catch {
    /* fall through to seed */
  }
  return structuredClone(SEEDS[collection] ?? [])
}

function write(collection, items) {
  localStorage.setItem(PREFIX + collection, JSON.stringify(items))
}

const newId = (collection) =>
  `${collection.slice(0, 2)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const storage = {
  async list(collection) {
    return read(collection)
  },
  async create(collection, data) {
    const item = { id: newId(collection), createdAt: new Date().toISOString(), ...data }
    write(collection, [item, ...read(collection)])
    return item
  },
  async update(collection, id, patch) {
    const items = read(collection).map((it) => (it.id === id ? { ...it, ...patch } : it))
    write(collection, items)
    return items.find((it) => it.id === id)
  },
  async remove(collection, id) {
    write(collection, read(collection).filter((it) => it.id !== id))
  },
  /** Dev helper: restore seed data. */
  async reset() {
    Object.keys(SEEDS).forEach((c) => localStorage.removeItem(PREFIX + c))
  },
}
