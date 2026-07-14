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
  updatedAt?: string;
  stations: Station[];
  segments: string[][];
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

export interface MapModel {
  outlinePath: string | null;
  routes: MapRoute[];
  projection: (coords: [number, number]) => [number, number] | null;
}

export type Screen = "home" | "game" | "result";
export type GameMode = "timed" | "line";
