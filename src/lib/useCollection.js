import { useCallback, useEffect, useState } from 'react'
import { storage } from './storage'

/** Loads a collection and exposes create/update/remove. Backend-agnostic. */
export function useCollection(collection) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let alive = true
    storage
      .list(collection)
      .then((data) => alive && setItems(data))
      .catch((e) => console.error(`Could not load ${collection}`, e))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [collection, version])

  // Reload when you come back to the tab, so other people's changes show up.
  useEffect(() => {
    const onFocus = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onFocus)
    window.addEventListener('mirzo-hub:reload', reload)
    return () => {
      document.removeEventListener('visibilitychange', onFocus)
      window.removeEventListener('mirzo-hub:reload', reload)
    }
  }, [reload])

  const create = useCallback(
    async (data) => {
      const item = await storage.create(collection, data)
      setItems((prev) => [item, ...prev])
      return item
    },
    [collection],
  )

  const update = useCallback(
    async (id, patch) => {
      const item = await storage.update(collection, id, patch)
      setItems((prev) => prev.map((it) => (it.id === id ? item : it)))
      return item
    },
    [collection],
  )

  const remove = useCallback(
    async (id) => {
      await storage.remove(collection, id)
      setItems((prev) => prev.filter((it) => it.id !== id))
    },
    [collection],
  )

  // Place-only visitor actions (join, leave, comment).
  const patchLocal = (id, patch) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  const rsvp = useCallback(async (placeId, r) => patchLocal(placeId, { rsvps: await storage.rsvp(placeId, r) }), [])
  const unrsvp = useCallback(async (placeId, rid) => patchLocal(placeId, { rsvps: await storage.unrsvp(placeId, rid) }), [])
  const comment = useCallback(async (placeId, c) => patchLocal(placeId, { comments: await storage.comment(placeId, c) }), [])

  return { items, loading, create, update, remove, reload, rsvp, unrsvp, comment }
}
