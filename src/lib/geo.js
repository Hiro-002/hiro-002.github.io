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
