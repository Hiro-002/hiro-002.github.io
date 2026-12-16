// Pulls title, description and cover image from a URL.
// Browsers can't read other sites directly (CORS), so this uses Microlink's
// free tier (no key, ~50 lookups a day). In Step 2 this moves to a
// Supabase Edge Function so there's no third-party limit.
export async function fetchPreview(url) {
  const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`)
  if (!res.ok) throw new Error('Preview failed')
  const { status, data } = await res.json()
  if (status !== 'success') throw new Error('Preview failed')
  return {
    url: data.url || url,
    title: data.title || '',
    description: data.description || '',
    image: data.image?.url || '',
    logo: data.logo?.url || '',
  }
}
