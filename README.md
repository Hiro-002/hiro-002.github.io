# Mirzo — Life Hub

Personal site and life hub in style "Obsidian Atelier". Vite + React + Tailwind v4 + Lucide + Leaflet (CARTO dark tiles, no API key).

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure
- `src/data/initialData.js` — profile, seed posts, places, links, presets
- `src/lib/storage.js` — the only file that touches storage (Supabase when configured, else localStorage)
- `src/lib/useCollection.js` — React hook the UI uses for list/create/update/remove
- `src/lib/owner.jsx` — Owner Mode (Supabase sign-in when configured)
- `src/lib/supabase.js` — Supabase URL + anon key
- `supabase/setup.sql` — database table, rules and visitor functions
- `src/lib/preview.js` — pulls title/description/cover from a URL (Microlink free tier for now)
- `src/components/fx` — water ripple background + button ripples
- `src/components/{layout,home,places,ui}` — UI

## Shared database (Supabase)
Until `src/lib/supabase.js` has a URL and anon key, edits save only in the current browser.

One-time setup:
1. Create a project at supabase.com.
2. SQL Editor → New query → paste `supabase/setup.sql` → Run.
3. Authentication → Users → Add user → Create new user (your email + a password, Auto Confirm on).
4. Authentication → Sign In / Providers → turn off "Allow new users to sign up".
5. Project Settings → API: put the Project URL and the anon public key into `src/lib/supabase.js`.

Then open the developer link (`/?dev`), flip **Owner**, and sign in. On the first sign-in the
database is empty, so whatever this browser has (your earlier Owner edits or the starter content)
is uploaded. After that every device sees the same content, and visitors' join dates and
messages are shared too.

## Links
- Public: `https://hiro-002.github.io/` (no Owner switch)
- Developer: `https://hiro-002.github.io/?dev` (shows the switch in this browser; `?dev=off` hides it)
