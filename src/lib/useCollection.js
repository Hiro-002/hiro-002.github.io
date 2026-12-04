import { useCallback, useEffect, useState } from 'react'
import { storage } from './storage'

/** Loads a collection and exposes create/update/remove. Backend-agnostic. */
export function useCollection(collection) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    storage.list(collection).then((data) => {
      if (alive) {
        setItems(data)
        setLoading(false)
      }
    })
    return () => {
      alive = false
    }
  }, [collection])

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

  return { items, loading, create, update, remove }
}
