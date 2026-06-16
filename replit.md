# SafeEats

A mobile-first web app that helps people with food allergies find safe restaurants in Richmond, VA — tap any marker to see allergen details.

## Run & Operate

- `pnpm --filter @workspace/safeeats run dev` — run the SafeEats frontend (port assigned by workflow)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind v4, Leaflet.js + OpenStreetMap
- API: Express 5 (stub — no DB needed for v1)
- Build: Vite (static)

## Where things live

- `artifacts/safeeats/src/data/restaurants.json` — 8 mock Richmond restaurants (source of truth for v1)
- `artifacts/safeeats/src/lib/restaurants.ts` — typed loader (swap for real API later)
- `artifacts/safeeats/src/components/safeeats/` — MapView, DetailsSheet, AllergenRow, Header
- `artifacts/safeeats/src/index.css` — SafeEats sage/sky theme tokens

## Architecture decisions

- Uses Leaflet.js + OpenStreetMap instead of Google Maps (no API key required, fully free)
- Restaurant data lives in a static JSON file with a typed loader — swap the loader for a real API without touching components
- Allergen "safe" = `true` means the restaurant is **free of** that allergen
- Bottom sheet uses CSS transform animation + touch-swipe-to-dismiss (no external library needed)
- Markers use custom SVG `divIcon` so they can be styled with the sage palette

## Product

- Full-screen Richmond, VA map centered at `(37.5407, -77.4360)`
- 8 mock restaurants with sage-green custom markers
- Tap a marker → bottom sheet slides up with restaurant name, address, blurb, and 5 allergen icons
- Allergen icons: green = safe/free of allergen, greyed + strikethrough = unsafe or unknown
- "Locate me" button re-centers map on user's geolocation (falls back to Richmond center if denied)
- Swipe down or tap overlay to dismiss the details sheet

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Leaflet CSS must be imported in `index.css` (via `@import "leaflet/dist/leaflet.css"`) — importing in a component causes map tile flickering on re-render
- Leaflet map instance must be created only once; store in `useRef` and guard against double-init
- Do NOT add `mapId` or use `AdvancedMarkerElement` — those require a Google Maps billing account

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
