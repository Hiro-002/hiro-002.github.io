import { createContext, useContext, useEffect, useState } from 'react'

// Simulated admin session. In Step 2 this becomes Supabase Auth:
// isOwner = !!session && session.user.id === OWNER_ID.
//
// Two links:
//   public    https://hiro-002.github.io/          no Owner switch, visitors can only browse and join
//   developer https://hiro-002.github.io/?dev      shows the Owner switch and remembers this browser
//   forget    https://hiro-002.github.io/?dev=off  hides the switch again in this browser
// This only hides the switch. It is not security: real protection comes with Supabase Auth.
const OwnerContext = createContext({ isOwner: false, setOwner: () => {}, canOwn: false })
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
  const isOwner = canOwn && stored
  useEffect(() => localStorage.setItem(KEY, stored ? '1' : '0'), [stored])
  return <OwnerContext.Provider value={{ isOwner, setOwner, canOwn }}>{children}</OwnerContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useOwner = () => useContext(OwnerContext)
