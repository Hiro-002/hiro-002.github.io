const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d || 1, 12)
}
export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const shortDate = (iso) => {
  const d = parseISO(iso)
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]}`
}
export const dayLabel = (iso) => {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
}
export const monthLabel = (ym) => {
  if (!ym) return 'Someday'
  const d = parseISO(ym)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
export const monthLong = (d) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

export function daysUntil(ym) {
  if (!ym) return null
  const diff = Math.ceil((parseISO(ym) - new Date()) / 86400000)
  return diff > 0 ? diff : null
}

export function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
export const normalizeUrl = (u) => {
  const t = (u || '').trim()
  return !t || /^https?:\/\//i.test(t) ? t : `https://${t}`
}
export const today = () => toISO(new Date())
export const uid = () => Math.random().toString(36).slice(2, 10)

/** Count date picks across RSVPs, most popular first. */
export function tallyDates(rsvps = []) {
  const t = {}
  rsvps.forEach((r) => (r.dates || []).forEach((d) => (t[d] = (t[d] || 0) + 1)))
  return Object.entries(t)
    .map(([date, votes]) => ({ date, votes }))
    .sort((a, b) => b.votes - a.votes || a.date.localeCompare(b.date))
}
