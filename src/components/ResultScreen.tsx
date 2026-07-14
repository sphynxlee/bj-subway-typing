import type { CSSProperties } from "react";

interface ResultScreenProps {
  completed: number;
  speed: number;
  speedUnit: string;
  accuracy: number;
  mode: "timed" | "line";
  elapsed: number;
  lineColor: string;
  onReplay: () => void;
  onReselect: () => void;
}

export function ResultScreen({
  completed,
  speed,
  speedUnit,
  accuracy,
  mode,
  elapsed,
  lineColor,
  onReplay,
  onReselect,
}: ResultScreenProps) {
  const summary =
    mode === "timed"
      ? `你在 30 秒内通过了 ${completed} 个车站。`
      : `你用 ${elapsed} 秒跑完了 ${completed} 个车站。`;

  return (
    <section className="result-screen">
      <div
        className="result-card"
        style={{ "--focus-color": lineColor } as CSSProperties}
      >
        <span className="result-kicker">JOURNEY COMPLETE</span>
        <h1>这班车，跑得很顺。</h1>
        <p className="result-summary">{summary}</p>
        <div className="result-metrics">
          <div>
            <strong>{completed}</strong>
            <span>总途经数</span>
          </div>
          <div>
            <strong>{speed}</strong>
            <span>平均 {speedUnit}</span>
          </div>
          <div>
            <strong>{accuracy}%</strong>
            <span>正确率</span>
          </div>
        </div>
        <div className="result-actions">
          <button type="button" className="ghost-button" onClick={onReselect}>
            重新选线
          </button>
          <button type="button" className="solid-button" onClick={onReplay}>
            再跑一次
          </button>
        </div>
      </div>
    </section>
  );
}
