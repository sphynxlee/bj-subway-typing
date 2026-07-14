import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import type { MapModel, MetroLine, Station } from "../data/types";
import {
  getRouteViewBox,
  interpolateTrainPoint,
  MAP_VIEWBOX,
  pointsToString,
} from "../lib/map";

interface BeijingMapProps {
  mapModel: MapModel;
  selectedLineId?: string | null;
  onSelect?: (lineId: string) => void;
  focusRoute?: MetroLine | null;
  playableStations?: Station[];
  stationIndex?: number;
  typedIndex?: number;
  targetLength?: number;
  interactive?: boolean;
  showZoomControls?: boolean;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

export function BeijingMap({
  mapModel,
  selectedLineId = null,
  onSelect,
  focusRoute = null,
  playableStations = [],
  stationIndex = 0,
  typedIndex = 0,
  targetLength = 1,
  interactive = true,
  showZoomControls = true,
}: BeijingMapProps) {
  const focused = mapModel.routes.find(
    (r) => r.id === (focusRoute?.id ?? selectedLineId),
  );
  const baseViewBox = useMemo(() => {
    if (!focused) return [...MAP_VIEWBOX] as number[];
    return getRouteViewBox(focused);
  }, [focused]);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originPan: { x: number; y: number };
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const clampPan = useCallback(
    (nextZoom: number, nextPan: { x: number; y: number }) => {
      const [, , bw, bh] = baseViewBox;
      const maxX = ((bw - bw / nextZoom) / 2) * 0.98;
      const maxY = ((bh - bh / nextZoom) / 2) * 0.98;
      return {
        x: Math.max(-maxX, Math.min(maxX, nextPan.x)),
        y: Math.max(-maxY, Math.min(maxY, nextPan.y)),
      };
    },
    [baseViewBox],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const onNativeWheel = (event: WheelEvent) => {
      event.preventDefault();
      const direction = event.deltaY > 0 ? -1 : 1;
      setZoom((current) => {
        const next = Math.min(
          MAX_ZOOM,
          Math.max(MIN_ZOOM, current * (direction > 0 ? 1.12 : 1 / 1.12)),
        );
        setPan((prev) => clampPan(next, prev));
        return next;
      });
    };
    svg.addEventListener("wheel", onNativeWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onNativeWheel);
  }, [clampPan]);

  // Reset pan/zoom when changing focused line.
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [focused?.id]);

  const viewBox = useMemo(() => {
    const [bx, by, bw, bh] = baseViewBox;
    const vw = bw / zoom;
    const vh = bh / zoom;
    const vx = bx + (bw - vw) / 2 - pan.x;
    const vy = by + (bh - vh) / 2 - pan.y;
    return `${vx} ${vy} ${vw} ${vh}`;
  }, [baseViewBox, pan.x, pan.y, zoom]);

  const trainPoint = useMemo(() => {
    if (!playableStations.length) return null;
    return interpolateTrainPoint(
      playableStations,
      stationIndex,
      typedIndex,
      targetLength,
    );
  }, [playableStations, stationIndex, typedIndex, targetLength]);

  const setZoomAround = useCallback(
    (nextZoom: number) => {
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      setZoom(z);
      setPan((prev) => clampPan(z, prev));
    },
    [clampPan],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (!interactive || event.button !== 0) return;
      // Allow clicking routes; start drag only after movement threshold via pointer capture.
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originPan: pan,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [interactive, pan],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const [, , , bh] = baseViewBox;
      const scale = bh / zoom / Math.max(rect.height, 1);
      const dx = (event.clientX - drag.startX) * scale;
      const dy = (event.clientY - drag.startY) * scale;
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4)
        return;
      setPan(clampPan(zoom, { x: drag.originPan.x + dx, y: drag.originPan.y + dy }));
    },
    [baseViewBox, clampPan, zoom],
  );

  const onPointerUp = useCallback((event: ReactPointerEvent<SVGSVGElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  return (
    <div className="map-stage">
      <svg
        ref={svgRef}
        className="beijing-map"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="北京地铁线网地图，可缩放拖动"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <rect
          className="map-canvas"
          x={baseViewBox[0] - 2000}
          y={baseViewBox[1] - 2000}
          width={baseViewBox[2] + 4000}
          height={baseViewBox[3] + 4000}
        />
        <g className="map-regions" aria-hidden="true">
          {mapModel.regions.map((region) => (
            <path
              key={`${region.role}-${region.id}`}
              className={`region region-${region.role}`}
              d={region.path}
            />
          ))}
        </g>
        {mapModel.routes.map((route) => {
          const isSelected =
            selectedLineId === route.id || focusRoute?.id === route.id;
          const dimmed = Boolean(selectedLineId || focusRoute) && !isSelected;
          return (
            <g
              key={route.id}
              className={`map-route${isSelected ? " selected" : ""}${dimmed ? " dimmed" : ""}`}
              style={{ "--route": route.color } as CSSProperties}
            >
              {route.projectedSegments.map((points, i) => (
                <polyline
                  key={`${route.id}-${i}`}
                  points={pointsToString(points)}
                  className="route-path"
                  onClick={
                    interactive && onSelect
                      ? () => onSelect(route.id)
                      : undefined
                  }
                />
              ))}
              {(isSelected || !selectedLineId) &&
                route.stations.map((station) =>
                  station.point ? (
                    <circle
                      key={station.stationId}
                      className="station-dot"
                      cx={station.point[0]}
                      cy={station.point[1]}
                      r={isSelected ? 3.4 : 2.3}
                      onClick={
                        interactive && onSelect
                          ? () => onSelect(route.id)
                          : undefined
                      }
                    />
                  ) : null,
                )}
            </g>
          );
        })}
        {trainPoint ? (
          <g
            className="train-marker"
            transform={`translate(${trainPoint[0]}, ${trainPoint[1]})`}
          >
            <circle r="7" className="train-halo" />
            <rect
              x="-6"
              y="-3.5"
              width="12"
              height="7"
              rx="2"
              className="train-body"
            />
          </g>
        ) : null}
      </svg>

      {showZoomControls ? (
        <div className="map-zoom-controls" aria-label="地图缩放">
          <button
            type="button"
            aria-label="放大"
            onClick={() => setZoomAround(zoom * 1.25)}
          >
            <Plus size={18} />
          </button>
          <button
            type="button"
            aria-label="缩小"
            onClick={() => setZoomAround(zoom / 1.25)}
          >
            <Minus size={18} />
          </button>
          <button type="button" aria-label="重置视图" onClick={resetView}>
            <Maximize2 size={16} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
