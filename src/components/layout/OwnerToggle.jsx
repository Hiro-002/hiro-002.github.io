import { useOwner } from '../../lib/owner'

export default function OwnerToggle() {
  const { isOwner, setOwner, canOwn } = useOwner()
  if (!canOwn) return null
  return (
    <button
      role="switch"
      aria-checked={isOwner}
      onClick={() => setOwner(!isOwner)}
      className={`flex min-h-11 items-center gap-2.5 text-[13px] transition-colors ${isOwner ? 'text-mist' : 'text-slate hover:text-bone'}`}
      title="Simulated login. Real sign-in comes with Supabase."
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
  )
}
