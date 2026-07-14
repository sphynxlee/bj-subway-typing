import { useEffect, useState } from "react";
import type { MetroData } from "../data/types";

export function useMapData() {
  const [data, setData] = useState<MetroData | null>(null);
  const [outline, setOutline] = useState<GeoJSON.FeatureCollection | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/data/metro.json").then((r) => {
        if (!r.ok) throw new Error(`metro.json ${r.status}`);
        return r.json();
      }),
      fetch("/data/beijing-outline.geojson").then((r) => {
        if (!r.ok) throw new Error(`outline ${r.status}`);
        return r.json();
      }),
    ])
      .then(([metro, outlineJson]) => {
        if (cancelled) return;
        setData(metro);
        setOutline(outlineJson);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || "Load failed");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, outline, error };
}
