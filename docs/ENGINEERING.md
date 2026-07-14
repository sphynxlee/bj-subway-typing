# BEIJING METRO TYPING — Engineering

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
| Hosting | Vercel (static `dist/`) |
| SCM | GitHub `sphynxlee/bj-subway-typing` |

## Repository layout

```
docs/                 PRODUCT DESIGN DATA ENGINEERING
data/                 raw amap snapshot (optional cache)
scripts/              build-metro-from-amap.mjs, outline helpers
public/data/          metro.json, beijing-outline.geojson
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

## GitHub → Vercel CD

1. Push `main` to `https://github.com/sphynxlee/bj-subway-typing`.
2. In [sphynxlees-projects](https://vercel.com/sphynxlees-projects) → Add New Project → Import repo.
3. Settings:
   - Framework Preset: **Vite**
   - Install Command: `pnpm install`
   - Build Command: `pnpm build`
   - Output Directory: `dist`
   - Node: 20.x
4. Every push to `main` deploys production; PRs get preview URLs.

Optional `vercel.json`:

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

## CI hygiene

- Keep `metro.json` committed so Vercel does not need network fetch to Amap at build time.
- Re-run `pnpm data:amap` locally when network updates; commit the regenerated file.

## Non-goals in infrastructure

- No serverless functions in v1
- No env secrets required
