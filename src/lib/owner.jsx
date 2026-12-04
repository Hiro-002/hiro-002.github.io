import { createContext, useContext, useEffect, useState } from 'react'

// Simulated admin session. In Step 2 this becomes Supabase Auth:
// isOwner = !!session && session.user.id === OWNER_ID.
const OwnerContext = createContext({ isOwner: false, setOwner: () => {} })
const KEY = 'mirzo-hub:owner-mode'

export function OwnerProvider({ children }) {
  const [isOwner, setOwner] = useState(() => localStorage.getItem(KEY) === '1')
  useEffect(() => localStorage.setItem(KEY, isOwner ? '1' : '0'), [isOwner])
  return <OwnerContext.Provider value={{ isOwner, setOwner }}>{children}</OwnerContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useOwner = () => useContext(OwnerContext)
