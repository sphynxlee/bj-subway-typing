export type TypingLanguage = "en" | "zh";

export interface Station {
  id: string;
  stationId: string;
  sequence: number;
  nameZh: string;
  nameEn: string;
  target: string;
  lat: number;
  lon: number;
  point?: [number, number];
}

export interface MetroLine {
  id: string;
  operatorId: string;
  operatorName: string;
  lineId: string;
  lineName: string;
  color: string;
  /** True for closed rings (e.g. Line 2 / Line 10). */
  isLoop?: boolean;
  updatedAt?: string;
  stations: Station[];
  /** Playable runs — open lists even for loops. */
  segments: string[][];
  /** Geometry polylines; loops close by repeating the first station id. */
  mapSegments?: string[][];
  gameStationIds?: string[];
}

export interface MetroData {
  source: string;
  sourceUrl: string;
  license: string;
  generatedAt: string;
  coordinateSystem?: string;
  note?: string;
  lines: MetroLine[];
}

export interface MapRoute extends MetroLine {
  pointsById: Map<string, [number, number]>;
  projectedSegments: [number, number][][];
  stations: Station[];
}

export interface MapRegion {
  id: string;
  name: string;
  path: string;
  role: "nation" | "province" | "beijing";
  isBeijing: boolean;
}

export interface MapModel {
  regions: MapRegion[];
  routes: MapRoute[];
  projection: (coords: [number, number]) => [number, number] | null;
}

export type Screen = "home" | "game" | "result";
export type GameMode = "timed" | "timed60" | "line";

export function isTimedMode(mode: GameMode): boolean {
  return mode === "timed" || mode === "timed60";
}

export function timedDurationMs(mode: GameMode): number {
  return mode === "timed60" ? 60_000 : 30_000;
}

export function timedDurationSeconds(mode: GameMode): number {
  return timedDurationMs(mode) / 1000;
}
