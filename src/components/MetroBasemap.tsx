import { useCallback, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Minus, Plus, RotateCcw } from "lucide-react";
import type { MetroLine, Station } from "../data/types";
import { getMapSegmentIds } from "../lib/map";
import { stationLatLng } from "../lib/geo";

const BEIJING_CENTER: L.LatLngExpression = [39.9042, 116.4074];
const DEFAULT_ZOOM = 11;
/** Completed trail — calm graphite so brand color stays on the road ahead. */
const TRAIL_DONE_COLOR = "#8b95a3";

type ChromeInset = "none" | "line-setup" | "typing";

interface MetroBasemapProps {
  lines: MetroLine[];
  selectedLineId?: string | null;
  onSelect?: (lineId: string) => void;
  focusRoute?: MetroLine | null;
  playableStations?: Station[];
  stationIndex?: number;
  typedIndex?: number;
  targetLength?: number;
  interactive?: boolean;
  /** Reserve space so the focused line stays clear of chrome overlays. */
  chromeInset?: ChromeInset;
}

function fitPaddingForChrome(
  map: L.Map,
  chromeInset: ChromeInset,
): {
  paddingTopLeft: L.PointTuple;
  paddingBottomRight: L.PointTuple;
} {
  const { x: width, y: height } = map.getSize();
  if (chromeInset === "none") {
    return {
      paddingTopLeft: [40, 40],
      paddingBottomRight: [40, 40],
    };
  }

  const top =
    chromeInset === "line-setup"
      ? Math.max(108, Math.round(height * 0.14))
      : Math.max(120, Math.round(height * 0.15));
  const bottom =
    chromeInset === "line-setup"
      ? Math.max(220, Math.round(height * 0.3))
      : Math.max(260, Math.round(height * 0.34));
  const left = Math.max(48, Math.round(width * 0.05));
  const right = Math.max(80, Math.round(width * 0.09));

  return {
    paddingTopLeft: [left, top],
    paddingBottomRight: [right, bottom],
  };
}

function segmentLatLngs(line: MetroLine, stationIds: string[]) {
  const byId = new Map(line.stations.map((s) => [s.stationId, s]));
  return stationIds
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((s) => stationLatLng(s!.lon, s!.lat));
}

function interpolateLatLng(
  stations: Station[],
  stationIndex: number,
  typedIndex: number,
  targetLength: number,
): L.LatLngExpression | null {
  const current = stations[stationIndex];
  if (!current) return null;
  const next = stations[stationIndex + 1];
  const [lat1, lon1] = stationLatLng(current.lon, current.lat);
  if (!next || targetLength <= 0) return [lat1, lon1];
  const [lat2, lon2] = stationLatLng(next.lon, next.lat);
  const t = Math.min(typedIndex / targetLength, 0.99);
  return [lat1 + (lat2 - lat1) * t, lon1 + (lon2 - lon1) * t];
}

function stationPoint(station: Station): L.LatLngExpression {
  return stationLatLng(station.lon, station.lat);
}

function createTrainIcon(color: string) {
  return L.divIcon({
    className: "metro-train-marker leaflet-subway-train",
    html: `<div class="metro-train-pin" style="--train-color:${color}">
      <span class="metro-train-halo"></span>
      <span class="metro-train-badge" aria-hidden="true">🚇</span>
    </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function keepTrainVisible(
  map: L.Map,
  point: L.LatLngExpression,
  chromeInset: ChromeInset,
) {
  map.invalidateSize();
  const { paddingTopLeft, paddingBottomRight } = fitPaddingForChrome(
    map,
    chromeInset,
  );
  // Dock is tall on typing — keep the train in the clear map band above it.
  const bottom = Math.max(
    paddingBottomRight[1],
    Math.round(map.getSize().y * (chromeInset === "typing" ? 0.44 : 0.28)),
  );
  map.panInside(L.latLng(point), {
    paddingTopLeft,
    paddingBottomRight: [paddingBottomRight[0], bottom],
    animate: true,
    duration: 0.4,
  });
}

export function MetroBasemap({
  lines,
  selectedLineId = null,
  onSelect,
  focusRoute = null,
  playableStations = [],
  stationIndex = 0,
  typedIndex = 0,
  targetLength = 1,
  interactive = true,
  chromeInset = "none",
}: MetroBasemapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseGroupRef = useRef<L.LayerGroup | null>(null);
  const progressGroupRef = useRef<L.LayerGroup | null>(null);
  const lastFitKeyRef = useRef<string | null>(null);

  const journeyActive = playableStations.length > 0 && Boolean(focusRoute);
  const trainPoint = useMemo(
    () =>
      journeyActive
        ? interpolateLatLng(
            playableStations,
            stationIndex,
            typedIndex,
            targetLength,
          )
        : null,
    [
      journeyActive,
      playableStations,
      stationIndex,
      typedIndex,
      targetLength,
    ],
  );

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: BEIJING_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: false,
      // SVG panes keep HTML train markers reliably above polylines.
      preferCanvas: false,
    });

    L.tileLayer(
      "https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scl=1&style=7",
      {
        subdomains: "1234",
        maxZoom: 18,
        minZoom: 3,
      },
    ).addTo(map);

    baseGroupRef.current = L.layerGroup().addTo(map);
    progressGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const onResize = () => map.invalidateSize();
    window.addEventListener("resize", onResize);
    requestAnimationFrame(() => map.invalidateSize());

    return () => {
      window.removeEventListener("resize", onResize);
      map.remove();
      mapRef.current = null;
      baseGroupRef.current = null;
      progressGroupRef.current = null;
    };
  }, []);

  // Base network (dim others; full focus line when not in journey mode)
  useEffect(() => {
    const map = mapRef.current;
    const group = baseGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const focusLineId = focusRoute?.id ?? selectedLineId;
    const boundsPoints: L.LatLngExpression[] = [];

    for (const line of lines) {
      const isFocus = focusLineId === line.id;
      const dimmed = Boolean(focusLineId) && !isFocus;
      const hideFocusGeometry = isFocus && journeyActive;
      const opacity = dimmed ? 0.16 : hideFocusGeometry ? 0 : 1;
      const weight = isFocus ? 6 : 4;
      const segments = getMapSegmentIds(line);

      for (const ids of segments) {
        const latlngs = segmentLatLngs(line, ids);
        if (latlngs.length < 2) continue;
        if ((isFocus || !focusLineId) && !hideFocusGeometry) {
          boundsPoints.push(...latlngs);
        }

        if (hideFocusGeometry) continue;

        const polyline = L.polyline(latlngs, {
          color: line.color,
          weight,
          opacity,
          lineCap: "round",
          lineJoin: "round",
          interactive: interactive && !dimmed,
        });

        if (interactive && onSelect && !dimmed) {
          polyline.on("click", () => onSelect(line.id));
        }
        polyline.addTo(group);

        if (!dimmed) {
          for (const station of line.stations) {
            const marker = L.circleMarker(stationPoint(station), {
              radius: isFocus ? 5 : 3.5,
              color: "#123154",
              weight: 1.2,
              fillColor: "#ffffff",
              fillOpacity: 1,
              opacity,
              interactive: interactive && !dimmed,
            });
            if (interactive && onSelect && !dimmed) {
              marker.on("click", () => onSelect(line.id));
            }
            marker.addTo(group);
          }
        }
      }

      if (isFocus) {
        for (const station of line.stations) {
          boundsPoints.push(stationPoint(station));
        }
      }
    }

    if (journeyActive && playableStations.length) {
      for (const station of playableStations) {
        boundsPoints.push(stationPoint(station));
      }
    }

    if (focusLineId && boundsPoints.length) {
      const fitKey = `${focusLineId}:${chromeInset}:${journeyActive ? "journey" : "overview"}`;
      if (lastFitKeyRef.current !== fitKey) {
        lastFitKeyRef.current = fitKey;
        map.invalidateSize();
        const { paddingTopLeft, paddingBottomRight } = fitPaddingForChrome(
          map,
          chromeInset === "none" ? "line-setup" : chromeInset,
        );

        // Typing: frame near the starting / current station, not the whole long line.
        if (journeyActive && playableStations.length) {
          const end = Math.min(playableStations.length, 5);
          const local = playableStations.slice(0, end).map(stationPoint);
          map.fitBounds(L.latLngBounds(local), {
            paddingTopLeft,
            paddingBottomRight: [
              paddingBottomRight[0],
              Math.max(
                paddingBottomRight[1],
                Math.round(map.getSize().y * 0.44),
              ),
            ],
            maxZoom: 13,
            animate: true,
          });
        } else {
          map.fitBounds(L.latLngBounds(boundsPoints), {
            paddingTopLeft,
            paddingBottomRight,
            maxZoom: 13,
            animate: true,
          });
        }
      }
    } else if (!focusLineId) {
      if (lastFitKeyRef.current !== null) {
        lastFitKeyRef.current = null;
        map.setView(BEIJING_CENTER, DEFAULT_ZOOM, { animate: true });
      }
    }
  }, [
    chromeInset,
    focusRoute?.id,
    interactive,
    journeyActive,
    lines,
    onSelect,
    playableStations,
    selectedLineId,
  ]);

  // Journey progress: done trail, remaining trail, station states, train
  useEffect(() => {
    const group = progressGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (!journeyActive || !focusRoute || !trainPoint) return;

    const color = focusRoute.color;
    const journey = playableStations;
    const train = trainPoint;

    const donePoints: L.LatLngExpression[] = journey
      .slice(0, stationIndex + 1)
      .map(stationPoint);
    // Nudge trail to the live train position between current → next.
    if (stationIndex < journey.length - 1) {
      donePoints.push(train);
    }

    const remainPoints: L.LatLngExpression[] = [train];
    for (let i = stationIndex + 1; i < journey.length; i += 1) {
      remainPoints.push(stationPoint(journey[i]));
    }

    if (remainPoints.length >= 2) {
      L.polyline(remainPoints, {
        color,
        weight: 7,
        opacity: 1,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(group);
    }

    if (donePoints.length >= 2) {
      L.polyline(donePoints, {
        color: TRAIL_DONE_COLOR,
        weight: 7,
        opacity: 1,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(group);
    }

    for (let i = 0; i < journey.length; i += 1) {
      const station = journey[i];
      const done = i < stationIndex;
      const current = i === stationIndex;
      L.circleMarker(stationPoint(station), {
        radius: current ? 8 : 5,
        color: current ? color : done ? TRAIL_DONE_COLOR : "#123154",
        weight: current ? 3.5 : 1.4,
        fillColor: done ? TRAIL_DONE_COLOR : "#ffffff",
        fillOpacity: 1,
        opacity: 1,
        interactive: false,
      }).addTo(group);
    }

    // Soft glow under the train so the stop is obvious even before the icon paints.
    L.circleMarker(train, {
      radius: 14,
      color: color,
      weight: 0,
      fillColor: color,
      fillOpacity: 0.28,
      interactive: false,
    }).addTo(group);

    L.marker(train, {
      icon: createTrainIcon(color),
      interactive: false,
      keyboard: false,
      zIndexOffset: 1200,
      riseOnHover: false,
    }).addTo(group);

    const map = mapRef.current;
    if (!map) return undefined;

    // After paint / fit animation, nudge so current stop clears the dock.
    const timer = window.setTimeout(() => {
      keepTrainVisible(map, train, "typing");
    }, 120);

    return () => window.clearTimeout(timer);
  }, [
    focusRoute,
    journeyActive,
    playableStations,
    stationIndex,
    trainPoint,
  ]);

  const zoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const zoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  const resetView = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const focusId = focusRoute?.id ?? selectedLineId;
    if (focusId) lastFitKeyRef.current = `${focusId}:${chromeInset}`;
    map.setView(BEIJING_CENTER, DEFAULT_ZOOM, { animate: true });
  }, [chromeInset, focusRoute?.id, selectedLineId]);

  return (
    <div className="map-stage metro-basemap">
      <div ref={containerRef} className="leaflet-host" />
      {createPortal(
        <div className="map-view-controls">
          <div className="map-view-zoom" role="group" aria-label="地图缩放">
            <button type="button" aria-label="放大" onClick={zoomIn}>
              <Plus size={18} strokeWidth={2.25} />
            </button>
            <button type="button" aria-label="缩小" onClick={zoomOut}>
              <Minus size={18} strokeWidth={2.25} />
            </button>
          </div>
          <button
            type="button"
            className="map-view-reset"
            aria-label="复位地图"
            title="复位到初始视角"
            onClick={resetView}
          >
            <RotateCcw size={16} strokeWidth={2.25} />
          </button>
        </div>,
        document.body,
      )}
    </div>
  );
}
