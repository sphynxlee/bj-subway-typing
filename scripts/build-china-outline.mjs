#!/usr/bin/env node
/**
 * Build a focused China backdrop:
 * - National outline (readable as China)
 * - Nearby provinces (Beijing highlighted)
 * App projection fits North-China / Beijing metro footprint.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "data", "china-focus.geojson");
const PROVINCES_URL =
  "https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json";
const NATION_URL = "https://geo.datav.aliyun.com/areas_v3/bound/100000.json";

const KEEP = new Set([
  "北京市",
  "天津市",
  "河北省",
  "山西省",
  "山东省",
  "内蒙古自治区",
  "辽宁省",
  "河南省",
]);

const [provincesRes, nationRes] = await Promise.all([
  fetch(PROVINCES_URL, { headers: { "User-Agent": "bj-subway-typing/1.0" } }),
  fetch(NATION_URL, { headers: { "User-Agent": "bj-subway-typing/1.0" } }),
]);
if (!provincesRes.ok) throw new Error(`provinces ${provincesRes.status}`);
if (!nationRes.ok) throw new Error(`nation ${nationRes.status}`);

const provinces = await provincesRes.json();
const nation = await nationRes.json();
const nationFeature = nation.features?.[0];
if (!nationFeature?.geometry) throw new Error("Missing national geometry");

const near = provinces.features.filter((f) =>
  KEEP.has(f.properties?.name),
);

const out = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "中国", role: "nation", adcode: 100000 },
      geometry: nationFeature.geometry,
    },
    ...near.map((f) => ({
      ...f,
      properties: {
        ...f.properties,
        role: f.properties?.name === "北京市" ? "beijing" : "province",
      },
    })),
  ],
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out));
console.log(
  `Wrote ${out.features.length} features → ${OUT} (${[
    "nation",
    ...[...KEEP],
  ].join(", ")})`,
);
