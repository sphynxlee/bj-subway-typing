#!/usr/bin/env node
/** Simplified Beijing municipal outline for map backdrop */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "data", "beijing-outline.geojson");

// Coarse ring covering urban + near suburban metro footprint
const ring = [
  [116.05, 40.22],
  [116.55, 40.25],
  [116.78, 40.18],
  [116.85, 39.98],
  [116.72, 39.68],
  [116.45, 39.62],
  [116.15, 39.7],
  [115.98, 39.85],
  [115.95, 40.05],
  [116.05, 40.22],
];

const geojson = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Beijing", nameZh: "北京市" },
      geometry: { type: "Polygon", coordinates: [ring] },
    },
  ],
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(geojson));
console.log(`Wrote ${OUT}`);
