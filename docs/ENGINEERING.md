# BEIJING SUBWAY TYPING — Engineering

## Stack

| Layer | Choice |
| --- | --- |
| Runtime | Vite 5 + React 18 + TypeScript |
| Package manager | pnpm 9 |
| Map | `d3-geo` (+ optional `topojson-client`) |
| Icons | `lucide-react` |
| Routing | In-app screen state machine (no react-router in v1) |
| Styles | Single `src/styles.css` + CSS variables |
| Tests | `node --test` on `src/**/*.test.ts` |
| Output | Static site (`dist/`) |

## Repository layout

```
docs/                 PRODUCT DESIGN DATA ENGINEERING
data/                 raw amap snapshot (optional cache)
scripts/              build-metro-from-amap.mjs, build-china-outline.mjs
public/data/          metro.json, china-focus.geojson
src/
  App.tsx
  main.tsx
  styles.css
  components/         HomeScreen, GameScreen, ResultScreen, BeijingMap…
  hooks/              useMapData
  lib/                map.ts, typing.ts
  game/               (stats helpers if extracted)
```

## Local development

```bash
pnpm install
pnpm data:amap        # once / when refresh needed
pnpm data:outline
pnpm dev              # http://127.0.0.1:5173
pnpm test
pnpm build
pnpm preview
```

## Screen state machine

```ts
type Screen = "home" | "game" | "result";
// LineSetup = home + selectedLineId !== null
```

ESC:

- `game` → clear game, keep `selectedLineId` → LineSetup
- LineSetup → clear `selectedLineId` → Home

## Data hygiene

- Keep `public/data/metro.json` in the working tree so builds do not need a live Amap fetch.
- Re-run `pnpm data:amap` locally when network data updates.

## Non-goals in infrastructure (v1)

- No serverless functions
- No env secrets required
