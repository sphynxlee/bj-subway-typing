import { useMemo, type CSSProperties } from "react";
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
}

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
}: BeijingMapProps) {
  const focused = mapModel.routes.find((r) => r.id === (focusRoute?.id ?? selectedLineId));
  const viewBox = useMemo(() => {
    if (!focused) return MAP_VIEWBOX.join(" ");
    return getRouteViewBox(focused).join(" ");
  }, [focused]);

  const trainPoint = useMemo(() => {
    if (!playableStations.length) return null;
    return interpolateTrainPoint(
      playableStations,
      stationIndex,
      typedIndex,
      targetLength,
    );
  }, [playableStations, stationIndex, typedIndex, targetLength]);

  return (
    <svg
      className="beijing-map"
      viewBox={viewBox}
      role="img"
      aria-label="依真实经纬度绘制的北京地铁路线地图"
    >
      {mapModel.outlinePath ? (
        <path className="city-outline" d={mapModel.outlinePath} />
      ) : null}
      {mapModel.routes.map((route) => {
        const isSelected = selectedLineId === route.id || focusRoute?.id === route.id;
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
                    r={isSelected ? 3.2 : 2.2}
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
        <g className="train-marker" transform={`translate(${trainPoint[0]}, ${trainPoint[1]})`}>
          <circle r="7" className="train-halo" />
          <rect x="-6" y="-3.5" width="12" height="7" rx="2" className="train-body" />
        </g>
      ) : null}
    </svg>
  );
}
