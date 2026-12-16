import { useState } from 'react'
import { profile } from '../../data/initialData'
import { useOwner } from '../../lib/owner'
import { storage } from '../../lib/storage'
import { supabase } from '../../lib/supabase'
import Modal from '../ui/Modal'

function SignIn({ onDone, onClose }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) {
      setError(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message)
      setBusy(false)
      return
    }
    try {
      // First time only: copy what this browser has into the empty database.
      if (await storage.uploadLocalIfEmpty(profile.focus)) window.dispatchEvent(new Event('mirzo-hub:reload'))
    } catch (x) {
      console.error('First upload failed', x)
    }
    onDone()
  }

  return (
    <Modal kicker="Owner" title="Sign in" onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <label className="flex flex-col gap-1.5">
          <span className="lbl">Email</span>
          <input className="field" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="lbl">Password</span>
          <input className="field" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="text-[13px] text-[#ff8a8a]">{error}</p>}
        <button className="btn-primary mt-1 justify-center" disabled={busy || !email.trim() || !password}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </Modal>
  )
}

export default function OwnerToggle() {
  const { isOwner, setOwner, canOwn, signedIn, remote } = useOwner()
  const [signingIn, setSigningIn] = useState(false)
  if (!canOwn) return null

  function toggle() {
    if (isOwner) return setOwner(false)
    if (remote && !signedIn) return setSigningIn(true)
    setOwner(true)
  }

  return (
    <div className="flex items-center gap-4">
      {remote && signedIn && isOwner && (
        <button onClick={() => { supabase.auth.signOut(); setOwner(false) }} className="text-[13px] text-slate hover:text-bone">
          Sign out
        </button>
      )}
      <button
        role="switch"
        aria-checked={isOwner}
        onClick={toggle}
        className={`flex min-h-11 items-center gap-2.5 text-[13px] transition-colors ${isOwner ? 'text-mist' : 'text-slate hover:text-bone'}`}
        title={remote ? 'Sign in to edit the site' : 'Edits are saved in this browser only until the database is connected'}
      >
        <span
          className={`relative inline-block h-5 w-[34px] rounded-full border transition-colors ${
            isOwner ? 'border-bone bg-bone' : 'border-white/10 bg-coal shadow-[inset_0_2px_4px_rgba(0,0,0,.6)]'
          }`}
        >
          <span
            className={`absolute top-[3px] h-3 w-3 rounded-full transition-all duration-200 ${
              isOwner ? 'left-[17px] bg-ink' : 'left-[3px] bg-slate'
            }`}
          />
        </span>
        Owner
      </button>
      {signingIn && (
        <SignIn
          onClose={() => setSigningIn(false)}
          onDone={() => {
            setSigningIn(false)
            setOwner(true)
          }}
        />
      )}
    </div>
  )
}
