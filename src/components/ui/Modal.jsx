import { X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function Modal({ title, kicker, onClose, children, maxWidth = 460 }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  // Portal to <body>: a transformed ancestor would otherwise break position: fixed.
  return createPortal(
    <div
      className="fixed inset-0 z-[2000] flex items-end justify-center bg-[rgba(4,5,7,.72)] p-3 backdrop-blur-[6px] sm:items-center sm:p-5"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : kicker}
        className="animate-pop flex max-h-[92vh] w-full flex-col gap-5 overflow-y-auto rounded-[26px] border border-white/10 p-6 sm:p-7"
        style={{
          maxWidth,
          background: 'linear-gradient(180deg,#171A22,#0E1015)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,.08), 0 60px 120px -30px rgba(0,0,0,1), 0 0 0 1px rgba(0,0,0,.5)',
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {kicker && <p className="lbl">{kicker}</p>}
            <h2 className="display mt-2 text-[26px] leading-tight">{title}</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="btn-dark !h-11 !w-11 !min-h-0 shrink-0 !p-0">
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
