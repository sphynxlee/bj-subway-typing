# BEIJING SUBWAY TYPING — Data Spec

## Sources

| Asset | Source | License / notes |
| --- | --- | --- |
| City / province backdrop | DataV China nation + nearby provinces (`china-focus.geojson`) | National silhouette + 京津冀周边; viewport fits Beijing |
| Line order, Chinese names, coordinates | Amap subway draw API `1100_drw_beijing.json` | Kept in same GCJ-02 frame as province data |
| English / official romanization | Amap `sp` / `en` fields + manual fixes | Prefer Title Case official English |
| Line brand colors | Official Beijing Metro diagram + Amap `cl` | Hex `#RRGGBB` |

Import scripts live in `scripts/`. Output: `public/data/metro.json` + `public/data/china-focus.geojson`.

## File: `public/data/metro.json`

```jsonc
{
  "source": "Amap subway (beijing) + curated colors",
  "sourceUrl": "https://map.amap.com/subway/index.html?uid=1100",
  "license": "Practice data; not an official Beijing Subway dataset",
  "generatedAt": "ISO-8601",
  "coordinateSystem": "GCJ-02",
  "lines": [ /* Line */ ]
}
```

### Line

| Field | Type | Description |
| --- | --- | --- |
| `id` | string | Stable id, e.g. `BJ-1`, `BJ-AIRPORT` |
| `operatorId` | string | `BJS` / `MTRBJ` / `BJTRO` / … |
| `operatorName` | string | 北京市地铁运营有限公司 等 |
| `lineId` | string | Short code shown in badge: `1`, `10`, `S1`, `首都机场` → `CA` |
| `lineName` | string | Chinese display name |
| `color` | string | `#rrggbb` |
| `stations` | Station[] | Deduped station dictionary for the line (union of runs) |
| `segments` | string[][] | Playable **runs** — ordered `stationId` lists |
| `mapSegments` | string[][] | Optional geometry polylines (defaults to `segments`) |
| `gameStationIds` | string[] | Fallback trunk order |

### Station

| Field | Type | Description |
| --- | --- | --- |
| `id` / `stationId` | string | Unique within line (amap `si`) |
| `sequence` | number | Display order within primary trunk |
| `nameZh` | string | 中文站名 |
| `nameEn` | string | Official English |
| `target` | string | Lowercase English typing target |
| `lat` / `lon` | number | GCJ-02 degrees |

## ID conventions

- Numbered lines: `BJ-1` … `BJ-19`
- Named: `BJ-YIZHUANG`, `BJ-FANGSHAN`, `BJ-YANFANG`, `BJ-S1`, `BJ-CHANGPING`, `BJ-XIJIAO`, `BJ-AIRPORT`, `BJ-DZW`, `BJ-YIZHUANG-T1`

## Inventory (operating, target set)

| id | lineId | nameZh | notes |
| --- | --- | --- | --- |
| BJ-1 | 1 | 1号线 | includes former Batong through-running |
| BJ-2 | 2 | 2号线 | loop; direction both ways |
| BJ-4 | 4 | 4号线 | includes Daxing through-running |
| BJ-5 | 5 | 5号线 | |
| BJ-6 | 6 | 6号线 | includes 潞阳 extension |
| BJ-7 | 7 | 7号线 | |
| BJ-8 | 8 | 8号线 | may have multi-run segments |
| BJ-9 | 9 | 9号线 | |
| BJ-10 | 10 | 10号线 | loop |
| BJ-13 | 13 | 13号线 | |
| BJ-14 | 14 | 14号线 | historically split; prefer continuous run |
| BJ-15 | 15 | 15号线 | |
| BJ-16 | 16 | 16号线 | |
| BJ-17 | 17 | 17号线 | full corridor after mid-section opening |
| BJ-19 | 19 | 19号线 | |
| BJ-3 | 3 | 3号线 | |
| BJ-11 | 11 | 11号线 | |
| BJ-12 | 12 | 12号线 | |
| BJ-18 | 18 | 18号线 | if missing from Amap snapshot, curated supplement |
| BJ-YIZHUANG | YZ | 亦庄线 | |
| BJ-FANGSHAN | FS | 房山线 | |
| BJ-YANFANG | YF | 燕房线 | |
| BJ-S1 | S1 | S1线 | |
| BJ-CHANGPING | CP | 昌平线 | |
| BJ-XIJIAO | XJ | 西郊线 | tram |
| BJ-AIRPORT | CA | 首都机场线 | dual terminals → multiple `segments` |
| BJ-DZW | DAX | 大兴机场线 | |
| BJ-YIZHUANG-T1 | T1 | 亦庄T1线 | tram |

Exact count follows whatever the import resolves + curated patches; documented in generated `generatedAt` metadata and README stats.

## Coordinate note

Station coordinates from Amap are **GCJ-02**. The Leaflet basemap uses Gaode
street tiles (`wprd*.is.autonavi.com`, same pattern as Nami’s China map engine),
which are also GCJ-02 — so lines sit on roads without WGS conversion.

## Typing targets

1. Prefer Amap English (`en`) when present; else Title-Case from `sp` tokens.
2. `target = nameEn.toLowerCase()` (spaces preserved).
3. Chinese target = NFKC(`nameZh`) with non-letter/number stripped at play time.

## Branch / run rules

- Simple corridor: one segment = ordered station ids.
- Loops (2, 10): Amap `lo=1`; `segments` stay open for typing, `mapSegments` close the ring for the basemap.
- Forks (Capital Airport): one segment per terminal branch sharing the trunk prefix, or two full paths — expose both in LineSetup.

## Build commands

```bash
pnpm data:amap      # fetch + transform → public/data/metro.json
pnpm data:outline   # ensure beijing outline geojson exists
```

## Completeness checklist

- [ ] Every inventory line present or explicitly marked `skipped` in script log
- [ ] Every station has `nameZh`, `target`, `lat`, `lon`
- [ ] Every segment length ≥ 2
- [ ] No duplicate `stationId` within a line
- [ ] Colors unique enough for adjacent lines
