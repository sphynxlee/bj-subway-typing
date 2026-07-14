/// <reference types="vite/client" />

declare namespace GeoJSON {
  interface FeatureCollection {
    type: "FeatureCollection";
    features: Feature[];
  }
  interface Feature {
    type: "Feature";
    properties: Record<string, unknown> | null;
    geometry: Geometry;
  }
  type Geometry =
    | { type: "Polygon"; coordinates: number[][][] }
    | { type: "MultiPolygon"; coordinates: number[][][][] }
    | { type: string; coordinates: unknown };
}
