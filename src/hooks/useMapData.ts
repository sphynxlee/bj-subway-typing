import { useEffect, useState } from "react";
import type { MetroData } from "../data/types";
import { colorForLine } from "../data/lineColors";

export function useMapData() {
  const [data, setData] = useState<MetroData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}data/metro.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`metro.json ${r.status}`);
        return r.json() as Promise<MetroData>;
      })
      .then((metro) => {
        if (cancelled) return;
        setData({
          ...metro,
          lines: metro.lines.map((line) => ({
            ...line,
            color: colorForLine(line.id, line.color),
          })),
        });
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || "Load failed");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}
