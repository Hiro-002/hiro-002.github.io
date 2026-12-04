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
- `src/lib/storage.js` — the only file that touches storage (localStorage now, Supabase in Step 2)
- `src/lib/useCollection.js` — React hook the UI uses for list/create/update/remove
- `src/lib/owner.jsx` — simulated Owner Mode (becomes Supabase Auth)
- `src/lib/preview.js` — pulls title/description/cover from a URL (Microlink free tier for now)
- `src/components/fx` — water ripple background + button ripples
- `src/components/{layout,home,places,ui}` — UI

Owner Mode is a simulation: anything added saves only in the current browser.
