// Free, keyless helpers used by the "Add place" form.

/** Search places by name with OpenStreetMap Nominatim (English names). */
export async function searchLocation(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&accept-language=en&q=${encodeURIComponent(query)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Location search failed')
  const rows = await res.json()
  return rows.map((r) => ({
    id: r.place_id,
    name: r.name || r.display_name.split(',')[0],
    label: r.display_name,
    country: r.address?.country || '',
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
  }))
}

/**
 * Translate text into English. Uses Google's public translate endpoint,
 * falling back to MyMemory. Returns { text, from } or the original text.
 */
export async function toEnglish(text) {
  const t = (text || '').trim()
  if (!t) return { text: t, from: 'en' }
  try {
    const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(t)}`)
    const j = await r.json()
    const out = (j[0] || []).map((s) => s[0]).join('')
    if (out) return { text: out, from: j[2] || 'auto' }
  } catch {
    /* try fallback */
  }
  try {
    const r = await fetch(`https://api.mymemory.translated.net/get?langpair=autodetect|en&q=${encodeURIComponent(t.slice(0, 480))}`)
    const j = await r.json()
    const out = j?.responseData?.translatedText
    if (out && !/INVALID|LIMIT/i.test(out)) return { text: out, from: 'auto' }
  } catch {
    /* keep original */
  }
  return { text: t, from: 'en' }
}

const LANGS = { pl: 'Polish', de: 'German', fr: 'French', es: 'Spanish', it: 'Italian', ru: 'Russian', uz: 'Uzbek', tr: 'Turkish', ja: 'Japanese', pt: 'Portuguese', uk: 'Ukrainian', cs: 'Czech' }
export const langName = (code) => LANGS[code] || code

/** Strip tracking parameters (utm_*, gclid, fbclid…) from a URL. */
export function cleanUrl(url) {
  try {
    const u = new URL(url)
    ;[...u.searchParams.keys()].forEach((k) => /^(utm_|gclid|fbclid|msclkid|mc_)/i.test(k) && u.searchParams.delete(k))
    u.hash = ''
    return u.toString().replace(/\?$/, '')
  } catch {
    return url
  }
}

/**
 * Google Maps link that searches the place's name around its own coordinates,
 * so a common name can't jump to a random town elsewhere.
 */
export function directionsUrl(place) {
  const hasCoords = Number.isFinite(place.lat) && Number.isFinite(place.lng)
  const name = place.mapsName || place.name
  if (name && hasCoords) return `https://www.google.com/maps/search/${encodeURIComponent(name)}/@${place.lat},${place.lng},14z`
  if (hasCoords) return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([place.name, place.country].filter(Boolean).join(', '))}`
}

/* ---------- Google Maps links ---------- */

const MAPS_HOST = /(^|\.)google\.[a-z.]+$|^maps\.app\.goo\.gl$|^goo\.gl$|^g\.co$/i

/** True for google.com/maps/…, maps.google.…, maps.app.goo.gl/…, goo.gl/maps/… links. */
export function isMapsUrl(url) {
  try {
    const u = new URL(url)
    if (!MAPS_HOST.test(u.hostname)) return false
    return u.hostname.startsWith('maps.') || u.pathname.startsWith('/maps') || /goo\.gl$/i.test(u.hostname) || u.hostname === 'g.co'
  } catch {
    return false
  }
}

const num = (s) => (s == null ? NaN : parseFloat(s))
const okCoords = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180

/**
 * Read a place name and coordinates out of a full Google Maps URL.
 * Returns { name, lat, lng } with whatever it found, or null.
 */
export function parseMapsUrl(url) {
  let u
  try {
    u = new URL(url)
  } catch {
    return null
  }
  // EU cookie wall: consent.google.com/?continue=<the real maps url>
  if (/^consent\./.test(u.hostname) && u.searchParams.get('continue')) return parseMapsUrl(u.searchParams.get('continue'))
  const path = decodeURIComponent(u.pathname.replace(/\+/g, ' '))
  let name = path.match(/\/maps\/place\/([^/]+)/)?.[1] || ''
  // The pin itself: !3d<lat>!4d<lng> (more exact than the camera @lat,lng).
  let m = url.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
  let lat = num(m?.[1])
  let lng = num(m?.[2])
  if (!okCoords(lat, lng)) {
    m = path.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
    lat = num(m?.[1])
    lng = num(m?.[2])
  }
  const q = u.searchParams.get('q') || u.searchParams.get('query') || u.searchParams.get('destination') || u.searchParams.get('ll')
  if (q) {
    const c = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/)
    if (c && !okCoords(lat, lng)) {
      lat = num(c[1])
      lng = num(c[2])
    } else if (!c && !name) name = q
  }
  if (!name && /\/maps\/search\/([^/@]+)/.test(path)) name = path.match(/\/maps\/search\/([^/@]+)/)[1]
  name = name.trim()
  const coords = okCoords(lat, lng)
  if (!name && !coords) return null
  return { name, lat: coords ? lat : null, lng: coords ? lng : null }
}

/* ---------- Free place photo (Wikipedia / Wikimedia Commons) ---------- */

async function wikiQuery(params) {
  const qs = new URLSearchParams({ action: 'query', format: 'json', origin: '*', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '1600', ...params })
  const r = await fetch(`https://en.wikipedia.org/w/api.php?${qs}`)
  const j = await r.json()
  return Object.values(j.query?.pages || {})
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => p.thumbnail?.source)
    .filter((src) => src && !/\.svg/i.test(src)) // skip logos, flags and maps
}

/**
 * A photo for a place, from its Wikipedia article: by name first, then the
 * nearest article to its coordinates. Returns '' when nothing fits.
 * Works without a key and has no daily limit, unlike the link preview.
 */
export async function placePhoto(name, lat, lng) {
  const clean = (name || '').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim()
  try {
    if (clean) {
      const [hit] = await wikiQuery({ generator: 'search', gsrsearch: clean, gsrlimit: '3' })
      if (hit) return hit
    }
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      const [hit] = await wikiQuery({ generator: 'geosearch', ggscoord: `${lat}|${lng}`, ggsradius: '10000', ggslimit: '10' })
      if (hit) return hit
    }
  } catch {
    /* no photo */
  }
  return ''
}
