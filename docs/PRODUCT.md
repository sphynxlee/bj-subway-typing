# BEIJING METRO TYPING — Product Spec

## Brand

| Field | Value |
| --- | --- |
| English name | BEIJING METRO TYPING |
| Chinese name | 北京站名打字练习 |
| Tagline (eyebrow) | REAL ROUTES · REAL STATIONS |
| Hero | 一站一站，越打越顺。 |
| Lead | 在真实北京地图上选择线路，沿着精确站点位置完成英文或中文站名。每打对一个字，列车就会往下一站前进一段。 |
| Disclaimer | 本项目不是北京地铁官方服务，仅供打字练习使用。 |

Reference UX: [Taiwan Metro Typing](https://tw-metro-typing.yencheng.dev/).

## User stories

1. As a typist, I want to pick any Beijing metro line from a city map so I practice with real routes.
2. As a typist, I want English letter-by-letter and Chinese IME station-name modes.
3. As a typist, I want a 30-second sprint or a full-line run.
4. As a typist, I want live countdown / stations cleared / speed / accuracy, and a result screen.

## Information architecture (4 page types)

```
Home ──► LineSetup ──► Typing ──► Complete
  ▲          │            │           │
  │          │ ESC        │ ESC       │ 再跑一次 → Typing
  └──────────┴────────────┴───────────┴── 重新选线 → Home
```

In implementation these map to a single-page state machine:

| Page type | Screen state | Trigger |
| --- | --- | --- |
| Home | `screen=home`, no `selectedLineId` | Initial load / 重新选线 |
| LineSetup | `screen=home`, `selectedLineId` set | Click map path or line chip |
| Typing | `screen=game` | Click 「开始这条线路」 |
| Complete | `screen=result` | Timer ends / last station of full-line mode |

### 1. Home

- Full Beijing outline behind a faint street/district mesh feel (GeoJSON landmass + grid CSS).
- All lines drawn in official colors; clickable.
- Left copy: eyebrow, hero, lead, step `01`, data counts.
- Bottom horizontal line carousel (code badge + name + station count).

### 2. LineSetup

- Zoom / pad viewBox to selected line; dim other lines.
- Floating `SELECTED ROUTE` card (code, Chinese name, operator · N 站).
- Back control: `返回北京全图 ESC`.
- Bottom panel:
  - Interval (runs) if line has branches / fork patterns
  - Direction (A→B / B→A)
  - 站名: 英文 / 中文
  - 玩法: 30 秒 / 全线
  - Primary CTA: 开始这条线路

### 3. Typing

- Map focused on active run; train marker between stations progresses with typed chars.
- Stats chips: 倒数 (or 用时 in full-line) · 击站 · 速度 · 打字准度.
- Panel: NOW ARRIVING · current station · next station · typed target with caret.
- Accent bar uses line color.
- Hidden/focusable input supports Chinese IME (`composition*`).

### 4. Complete

- Modal: `JOURNEY COMPLETE` · headline · summary sentence · 总途经数 / 平均 WPM|CPM / 正确率.
- Actions: 重新选线 · 再跑一次.

## Game rules

### Languages

- **English**: target is lowercase `target` (pinyin-ish official English, spaces kept). Match case-insensitively; one correct char advances caret; wrong char = error + shake.
- **Chinese**: strip non-letter/number chars after NFKC; support IME composition; commit on `compositionend`; map variant 台↔臺 not needed for Beijing; still normalize NFKC.

### Modes

| Mode id | Behavior |
| --- | --- |
| `timed` | 30 000 ms countdown; when time hits 0 → Complete. Station list loops if exhausted early. |
| `line` | No countdown; finish when last station of the chosen run+direction is completed. |

### Scoring

- `correct` / `errors` count per character attempt.
- Speed: English = `round(correct / 5 / minutes)`, Chinese = `round(correct / minutes)` (CPM). Minutes clamped with min elapsed 2 s for display stability.
- Accuracy: `round(correct / (correct+errors) * 100)` or 100 if no attempts.
- Completed stations: incremented when a full station target is finished.

### Keyboard

| Key | Behavior |
| --- | --- |
| ESC on Typing | → LineSetup (keep line selection) — *Beijing product rule*: prefer LineSetup; if implementation reunifies with home reset, document in ENGINEERING |
| ESC on LineSetup | → Home (clear selection) |
| Printable keys | Type into engine when game active |

Product decision: Typing ESC returns to **LineSetup** (not full Home), matching screenshot copy 「返回路线」.

## Coverage

All currently operating Beijing urban rail lines listed in [DATA.md](./DATA.md) (~30 lines). Branches (e.g. Capital Airport dual terminals) exposed as separate **runs** on LineSetup.

## Out of scope (v1)

- Accounts, leaderboards, server APIs
- PWA / offline package
- Full UI i18n (Chinese UI only; bilingual *station targets* yes)

## MVP acceptance (vs Taiwan screenshots)

| # | Criterion | Pass |
| --- | --- | --- |
| 1 | Home shows city map + all lines + bottom carousel | |
| 2 | Selecting a line focuses map + shows setup panel | |
| 3 | Direction / language / mode change before start | |
| 4 | Typing advances train and updates stats | |
| 5 | EN char mode + ZH IME mode both work | |
| 6 | Timed and full-line both reach Complete | |
| 7 | Complete offers 再跑一次 / 重新选线 | |
| 8 | Dark mode toggle on chrome | |
| 9 | Deployed on Vercel from GitHub `main` | |
