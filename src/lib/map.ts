import { geoMercator, geoPath } from "d3-geo";
import type { MetroLine, MapModel, Station } from "../data/types";

export const MAP_VIEWBOX = [40, 20, 920, 760] as const;

export const ROUTE_DIRECTIONS = {
  FORWARD: "forward",
  REVERSE: "reverse",
} as const;

export type RouteDirection =
  (typeof ROUTE_DIRECTIONS)[keyof typeof ROUTE_DIRECTIONS];

const BEIJING_BOUNDS = {
  type: "Polygon" as const,
  coordinates: [
    [
      [115.95, 39.62],
      [115.95, 40.28],
      [116.9, 40.28],
      [116.9, 39.62],
      [115.95, 39.62],
    ],
  ],
};

export function buildMapModel(
  outline: GeoJSON.FeatureCollection | null,
  lines: MetroLine[],
): MapModel {
  const projection = geoMercator().fitExtent(
    [
      [80, 60],
      [880, 700],
    ],
    BEIJING_BOUNDS,
  );
  const path = geoPath(projection);
  const outlinePath =
    outline?.features?.[0] != null ? path(outline.features[0] as never) : null;

  const routes = lines.map((line) => {
    const pointsById = new Map<string, [number, number]>();
    for (const station of line.stations) {
      const projected = projection([station.lon, station.lat]);
      if (projected) pointsById.set(station.stationId, projected as [number, number]);
    }
    const segmentIds =
      line.mapSegments ??
      line.segments ?? [line.stations.map((s) => s.stationId)];
    const projectedSegments = segmentIds
      .map((ids) =>
        ids.map((id) => pointsById.get(id)).filter(Boolean) as [number, number][],
      )
      .filter((points) => points.length > 1);
    const stations: Station[] = line.stations.map((station) => ({
      ...station,
      point: pointsById.get(station.stationId),
    }));
    return { ...line, pointsById, projectedSegments, stations };
  });

  return {
    outlinePath,
    routes,
    projection: (coords) => {
      const p = projection(coords);
      return p ? (p as [number, number]) : null;
    },
  };
}

export function getRouteViewBox(
  route: { projectedSegments: [number, number][][] } | null,
  minimumWidth = 280,
  padding = 48,
) {
  if (!route) return [...MAP_VIEWBOX] as number[];
  const points = route.projectedSegments.flat();
  if (!points.length) return [...MAP_VIEWBOX] as number[];
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = Math.max(maxX - minX + padding * 2, minimumWidth);
  const height = Math.max(maxY - minY + padding * 2, width * 0.72);
  return [(minX + maxX - width) / 2, (minY + maxY - height) / 2, width, height];
}

export function pointsToString(points: [number, number][]) {
  return points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
}

export function getLineRuns(line: MetroLine | null) {
  if (!line) return [];
  const stationById = new Map(
    line.stations.map((station) => [station.stationId, station]),
  );
  const segments = line.segments ?? [
    line.gameStationIds ?? line.stations.map((s) => s.stationId),
  ];
  return segments
    .map((stationIds, index) => {
      const stations = stationIds
        .map((id) => stationById.get(id))
        .filter(Boolean) as Station[];
      return {
        index,
        stations,
        label: stations.length
          ? `${stations[0].nameZh} → ${stations[stations.length - 1].nameZh}`
          : "",
      };
    })
    .filter((run) => run.stations.length > 1);
}

export function getPlayableStations(
  line: MetroLine | null,
  runIndex = 0,
  direction: RouteDirection = ROUTE_DIRECTIONS.FORWARD,
) {
  const runs = getLineRuns(line);
  const stations = (runs[runIndex] ?? runs[0])?.stations ?? [];
  return direction === ROUTE_DIRECTIONS.REVERSE
    ? [...stations].reverse()
    : stations;
}

/** Interpolate train position along station polyline by stationIndex + char progress */
export function interpolateTrainPoint(
  stations: Station[],
  stationIndex: number,
  typedIndex: number,
  targetLength: number,
): [number, number] | null {
  const current = stations[stationIndex]?.point;
  if (!current) return null;
  const next = stations[stationIndex + 1]?.point;
  if (!next || targetLength <= 0) return current;
  const t = Math.min(typedIndex / targetLength, 0.99);
  return [
    current[0] + (next[0] - current[0]) * t,
    current[1] + (next[1] - current[1]) * t,
  ];
}
