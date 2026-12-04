export default function Field({ label, children, className = '' }) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="lbl">{label}</span>
      {children}
    </label>
  )
}
