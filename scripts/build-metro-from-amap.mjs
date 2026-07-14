#!/usr/bin/env node
/**
 * Fetch Amap Beijing subway draw JSON and emit public/data/metro.json
 */
import { writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const AMAP_URL =
  "https://map.amap.com/service/subway?srhdata=1100_drw_beijing.json";
const CACHE = join(ROOT, "data", "amap-beijing.json");
const OUT = join(ROOT, "public", "data", "metro.json");

const LINE_META = {
  S1线: { id: "BJ-S1", lineId: "S1", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "1号线八通线": { id: "BJ-1", lineId: "1", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "2号线": { id: "BJ-2", lineId: "2", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "3号线": { id: "BJ-3", lineId: "3", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "4号线大兴线": { id: "BJ-4", lineId: "4", operatorId: "MTRBJ", operatorName: "北京京港地铁有限公司" },
  "5号线": { id: "BJ-5", lineId: "5", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "6号线": { id: "BJ-6", lineId: "6", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "7号线": { id: "BJ-7", lineId: "7", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "8号线": { id: "BJ-8", lineId: "8", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "9号线": { id: "BJ-9", lineId: "9", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "10号线": { id: "BJ-10", lineId: "10", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "11号线": { id: "BJ-11", lineId: "11", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "12号线": { id: "BJ-12", lineId: "12", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "13号线": { id: "BJ-13", lineId: "13", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "14号线": { id: "BJ-14", lineId: "14", operatorId: "MTRBJ", operatorName: "北京京港地铁有限公司" },
  "15号线": { id: "BJ-15", lineId: "15", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "16号线": { id: "BJ-16", lineId: "16", operatorId: "MTRBJ", operatorName: "北京京港地铁有限公司" },
  "17号线": { id: "BJ-17", lineId: "17", operatorId: "MTRBJ", operatorName: "北京京港地铁有限公司" },
  "18号线": { id: "BJ-18", lineId: "18", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  "19号线": { id: "BJ-19", lineId: "19", operatorId: "BJTRO", operatorName: "北京市轨道交通运营管理有限公司" },
  昌平线: { id: "BJ-CHANGPING", lineId: "CP", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  大兴机场线: { id: "BJ-DZW", lineId: "DAX", operatorId: "BJTRO", operatorName: "北京市轨道交通运营管理有限公司" },
  房山线: { id: "BJ-FANGSHAN", lineId: "FS", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
  首都机场线: { id: "BJ-AIRPORT", lineId: "CA", operatorId: "BCM", operatorName: "北京京城地铁有限公司" },
  西郊线: { id: "BJ-XIJIAO", lineId: "XJ", operatorId: "BJBUS", operatorName: "北京公交有轨电车有限公司" },
  燕房线: { id: "BJ-YANFANG", lineId: "YF", operatorId: "BJTRO", operatorName: "北京市轨道交通运营管理有限公司" },
  亦庄线: { id: "BJ-YIZHUANG", lineId: "YZ", operatorId: "BJS", operatorName: "北京市地铁运营有限公司" },
};

const DISPLAY_NAME = {
  "1号线八通线": "1号线",
  "4号线大兴线": "4号线",
};

/** Approximate GCJ-02 → WGS-84 */
function gcjToWgs(lon, lat) {
  const a = 6378245.0;
  const ee = 0.006693421622965943;
  if (outOfChina(lon, lat)) return [lon, lat];
  let dLat = transformLat(lon - 105.0, lat - 35.0);
  let dLon = transformLon(lon - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * Math.PI;
  let magic = Math.sin(radLat);
  magic = 1 - ee * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((a * (1 - ee)) / (magic * sqrtMagic)) * Math.PI);
  dLon = (dLon * 180.0) / ((a / sqrtMagic) * Math.cos(radLat) * Math.PI);
  return [lon - dLon, lat - dLat];
}

function outOfChina(lon, lat) {
  return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

function transformLat(x, y) {
  let ret =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x));
  ret +=
    ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin((y / 3.0) * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((160.0 * Math.sin((y / 12.0) * Math.PI) +
      320 * Math.sin((y * Math.PI) / 30.0)) *
      2.0) /
    3.0;
  return ret;
}

function transformLon(x, y) {
  let ret =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x));
  ret +=
    ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin((x / 3.0) * Math.PI)) *
      2.0) /
    3.0;
  ret +=
    ((150.0 * Math.sin((x / 12.0) * Math.PI) +
      300.0 * Math.sin((x / 30.0) * Math.PI)) *
      2.0) /
    3.0;
  return ret;
}

function titleCaseFromSp(sp, nameZh) {
  if (!sp) return nameZh;
  const spaced = sp
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();
  return spaced
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function parseSl(sl) {
  const [lon, lat] = sl.split(",").map(Number);
  return gcjToWgs(lon, lat);
}

function buildLine(raw) {
  const meta = LINE_META[raw.ln];
  if (!meta) {
    console.warn(`Unknown line label: ${raw.ln}`);
    return null;
  }
  const color = `#${String(raw.cl).replace(/^#/, "").toLowerCase()}`;
  const stations = raw.st
    .filter((s) => s.su !== "0")
    .map((s, index) => {
      const [lon, lat] = parseSl(s.sl);
      const nameZh = s.n;
      const nameEn = (s.en && s.en.trim()) || titleCaseFromSp(s.sp, nameZh);
      return {
        id: s.si,
        stationId: s.si,
        sequence: index + 1,
        nameZh,
        nameEn,
        target: nameEn.toLowerCase(),
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
      };
    });

  // Capital Airport: expose T2 / T3 style runs when terminals diverge in name
  let segments = [stations.map((s) => s.stationId)];
  if (meta.id === "BJ-AIRPORT" && stations.length >= 4) {
    const trunk = stations.slice(0, -2).map((s) => s.stationId);
    const tA = stations[stations.length - 2];
    const tB = stations[stations.length - 1];
    segments = [
      [...trunk, tA.stationId],
      [...trunk, tB.stationId],
    ];
  }

  return {
    id: meta.id,
    operatorId: meta.operatorId,
    operatorName: meta.operatorName,
    lineId: meta.lineId,
    lineName: DISPLAY_NAME[raw.ln] ?? raw.ln,
    color,
    updatedAt: new Date().toISOString(),
    stations,
    segments,
    gameStationIds: segments[0],
  };
}

async function loadRaw() {
  if (process.env.AMAP_CACHE === "1" && existsSync(CACHE)) {
    return JSON.parse(await (await import("node:fs/promises")).readFile(CACHE, "utf8"));
  }
  const res = await fetch(AMAP_URL, {
    headers: { "User-Agent": "bj-subway-typing/1.0" },
  });
  if (!res.ok) throw new Error(`Amap fetch failed: ${res.status}`);
  const json = await res.json();
  mkdirSync(dirname(CACHE), { recursive: true });
  writeFileSync(CACHE, JSON.stringify(json));
  return json;
}

async function main() {
  const raw = await loadRaw();
  const lines = raw.l.map(buildLine).filter(Boolean);
  // Prefer readable order: numbered then named
  const order = [
    "BJ-1",
    "BJ-2",
    "BJ-3",
    "BJ-4",
    "BJ-5",
    "BJ-6",
    "BJ-7",
    "BJ-8",
    "BJ-9",
    "BJ-10",
    "BJ-11",
    "BJ-12",
    "BJ-13",
    "BJ-14",
    "BJ-15",
    "BJ-16",
    "BJ-17",
    "BJ-18",
    "BJ-19",
    "BJ-CHANGPING",
    "BJ-FANGSHAN",
    "BJ-YANFANG",
    "BJ-YIZHUANG",
    "BJ-S1",
    "BJ-XIJIAO",
    "BJ-AIRPORT",
    "BJ-DZW",
  ];
  lines.sort((a, b) => {
    const ia = order.indexOf(a.id);
    const ib = order.indexOf(b.id);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  const payload = {
    source: "Amap subway draw API (beijing) + curated metadata",
    sourceUrl: "https://map.amap.com/subway/index.html?uid=1100",
    license: "Practice data; not an official Beijing Subway product",
    generatedAt: new Date().toISOString(),
    coordinateSystem: "WGS84",
    note: "亦庄T1线 may be absent from Amap snapshot; omitted when not returned.",
    lines,
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(payload, null, 2));
  const stationCount = lines.reduce((n, l) => n + l.stations.length, 0);
  console.log(`Wrote ${lines.length} lines / ${stationCount} stations → ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
