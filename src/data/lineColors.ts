/** Official Beijing Subway line colours from Wikipedia / DB11/T 657.2 Pantone mapping. */
export const OFFICIAL_LINE_COLORS: Record<string, string> = {
  "BJ-1": "#A4343A",
  "BJ-2": "#004B87",
  "BJ-3": "#D90627",
  "BJ-4": "#008C95",
  "BJ-5": "#AA0061",
  "BJ-6": "#B58500",
  "BJ-7": "#FFC56E",
  "BJ-8": "#009B77",
  "BJ-9": "#97D700",
  "BJ-10": "#0092BC",
  "BJ-11": "#FF8674",
  "BJ-12": "#9C4F01",
  "BJ-13": "#F4DA40",
  "BJ-14": "#CA9A8E",
  "BJ-15": "#653279",
  "BJ-16": "#6BA539",
  "BJ-17": "#00ABAB",
  "BJ-18": "#685BC7",
  "BJ-19": "#D3A3C9",
  "BJ-CHANGPING": "#D986BA",
  "BJ-FANGSHAN": "#D86018",
  "BJ-YANFANG": "#D86018",
  "BJ-YIZHUANG": "#D0006F",
  "BJ-S1": "#A45A2A",
  "BJ-XIJIAO": "#D22630",
  "BJ-AIRPORT": "#A192B2",
  "BJ-DZW": "#0049A5",
};

/** Beijing Subway brand blue (logo / line 2). */
export const BJ_BRAND_BLUE = "#004B87";

export function colorForLine(lineId: string, fallback: string) {
  return OFFICIAL_LINE_COLORS[lineId] ?? fallback;
}
