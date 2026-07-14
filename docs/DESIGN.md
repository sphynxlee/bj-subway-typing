# BEIJING SUBWAY TYPING — Design Spec

## Direction

Calm metro-ops look inspired by Beijing Subway branding: brand blue `#004B87`, white surfaces, soft blue-mist map backdrop. Line identity colours use official Pantone mappings (see `src/data/lineColors.ts`). Avoid purple AI gradients and warm cream tropes.

## Color tokens

```css
:root {
  --bg: #f3efe6;
  --bg-elevated: #fffdf8;
  --ink: #1c1b19;
  --ink-muted: #6b655c;
  --stroke: rgba(28, 27, 25, 0.12);
  --grid: rgba(28, 27, 25, 0.06);
  --shadow: 0 18px 40px rgba(28, 27, 25, 0.08);
  --focus: var(--line-color, #c23a2b);
}

body.dark {
  --bg: #141311;
  --bg-elevated: #1e1c19;
  --ink: #f4efe6;
  --ink-muted: #a59c8f;
  --stroke: rgba(244, 239, 230, 0.14);
  --grid: rgba(244, 239, 230, 0.05);
  --shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
}
```

Line colors come from data (`line.color`) and set `--route` / `--focus-color` on local nodes. Official palette: see [DATA.md](./DATA.md).

## Typography

- UI / display: `"DIN Alternate", "IBM Plex Sans", "Noto Sans SC", "PingFang SC", sans-serif`
- Station names: bold SC with generous tracking on English targets mono-ish: `"IBM Plex Mono", ui-monospace, monospace`
- Hero ~ clamp(2.6rem, 5vw, 4.4rem); body ~1rem; eyebrow uppercase 0.72rem letter-spacing 0.14em

## Layout principles

1. **One composition** on Home first viewport: brand + hero + map + carousel — no stat strips or promo chips on the map.
2. **No cards in the hero map plane**; cards only for interactive control deck and result modal.
3. **Line color** drives selected chip border, start button, typing accent bar, active path stroke.
4. **Full-bleed map** behind UI; overlays are floating, not inset media.

## Components

| Component | Used on | Notes |
| --- | --- | --- |
| `SiteChrome` | Home, LineSetup, Complete | Brand left; theme toggle right |
| `BeijingMap` | Home, LineSetup, Typing | SVG paths from projected lon/lat |
| `RouteCarousel` | Home / LineSetup | Horizontal scroll chips |
| `RouteFocusCard` | LineSetup | 已选线路 |
| `FocusActions` | LineSetup | runs, direction, language, mode, CTA |
| `StatsRow` | Typing | 4 chips |
| `TypingPanel` | Typing | station + target + next |
| `TrainMarker` | Typing | interpolates along segment by char progress |
| `ResultModal` | Complete | stats + dual CTAs |

## Motion (2–3 intentional)

1. **Line focus**: viewBox animates 420ms ease-out when selecting a line.
2. **Train step**: position lerps along polyline when caret advances / station completes (~180ms).
3. **Error shake**: 170ms horizontal shake on TypingPanel when wrong char.
4. Optional: carousel chip selected scale 1.02 (no bounce spam).

## Page wireframes (logical)

### Home

```
[ BRAND ......................... ☾ ]
[ copy left ]          [ city map ]
[ carousel: line chips ................ ]
```

### LineSetup

```
[ ← 返回北京全图 ESC ]
[ 已选线路 card ]
[ focused line map ]
[ runs | direction | 英文/中文 | 30秒/全线 | 开始 ]
```

### Typing

```
[ ← 返回路线 ESC ]     [ 线路 · 方向 ]
[ dim map + train ]
[ 倒数 | 击站 | 速度 | 准度 ]
[ 正在到达 / next / target ]
```

### Complete

```
[ dimmed map ]
[ JOURNEY COMPLETE modal ]
[ 重新选线 | 再跑一次 ]
```

## Accessibility

- Visible focus rings on keyboard navigation.
- `aria-live="polite"` on route focus card and completed station count.
- Color never sole status cue (selected also gets bold border / check treatment).
- Typing input remains programmatically focusable for mobile IME.
