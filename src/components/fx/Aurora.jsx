/**
 * Soft violet / magenta / blue glow behind the top of every page.
 * Each blob drifts slowly from side to side while its outline morphs,
 * so the colours read as a slow liquid splash rather than a static gradient.
 */
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="blob b3" />
      <div className="fade" />
    </div>
  )
}
