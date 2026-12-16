import { createContext, useContext, useEffect, useState } from 'react'
import { remote } from './storage'
import { supabase } from './supabase'

// Owner mode.
//
// Two links:
//   public    https://hiro-002.github.io/          no Owner switch, visitors can only browse and join
//   developer https://hiro-002.github.io/?dev      shows the Owner switch and remembers this browser
//   forget    https://hiro-002.github.io/?dev=off  hides the switch again in this browser
//
// With Supabase configured, turning the switch on asks you to sign in, and the
// database only accepts changes from a signed-in user. Without it, edits stay
// in this browser only.
const OwnerContext = createContext({ isOwner: false, setOwner: () => {}, canOwn: false, signedIn: false, remote: false })
const KEY = 'mirzo-hub:owner-mode'
const DEV_KEY = 'mirzo-hub:dev'

function readDevFlag() {
  const params = new URLSearchParams(window.location.search)
  if (params.has('dev')) {
    const off = ['off', '0', 'false'].includes((params.get('dev') || '').toLowerCase())
    if (off) localStorage.removeItem(DEV_KEY)
    else localStorage.setItem(DEV_KEY, '1')
    // Drop ?dev from the address bar so the link you copy from here is the public one.
    params.delete('dev')
    const qs = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
  }
  return localStorage.getItem(DEV_KEY) === '1'
}

export function OwnerProvider({ children }) {
  const [canOwn] = useState(readDevFlag)
  const [stored, setOwner] = useState(() => localStorage.getItem(KEY) === '1')
  const [session, setSession] = useState(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const signedIn = !!session
  const isOwner = canOwn && stored && (!remote || signedIn)
  useEffect(() => localStorage.setItem(KEY, stored ? '1' : '0'), [stored])

  return (
    <OwnerContext.Provider value={{ isOwner, setOwner, canOwn, signedIn, remote }}>{children}</OwnerContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useOwner = () => useContext(OwnerContext)
