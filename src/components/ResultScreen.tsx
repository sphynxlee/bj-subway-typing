import { useEffect, useMemo, useRef } from "react";
import type { CSSProperties } from "react";
import type { GameMode } from "../data/types";
import { isTimedMode, timedDurationSeconds } from "../data/types";

export type ResultTier = "high" | "mid" | "low";

interface ResultScreenProps {
  completed: number;
  stationCount: number;
  speed: number;
  speedUnit: string;
  accuracy: number;
  mode: GameMode;
  elapsed: number;
  lineName: string;
  lineColor: string;
  onReplay: () => void;
  onReselect: () => void;
}

/** Grade by typing accuracy percentage. */
export function getResultTier(accuracy: number): ResultTier {
  if (accuracy >= 90) return "high";
  if (accuracy >= 70) return "mid";
  return "low";
}

function tierCopy(tier: ResultTier, perfect: boolean) {
  if (perfect) {
    return {
      kicker: "这边儿 · 满分到站",
      title: "这班车，板儿正！",
      blurb: "一字不差，您这准头够京味儿的。",
    };
  }
  if (tier === "high") {
    return {
      kicker: "这边儿 · 高分到站",
      title: "跑得挺顺溜。",
      blurb: "准度在线，再练两趟就更瓷实了。",
    };
  }
  if (tier === "mid") {
    return {
      kicker: "这边儿 · 中等成绩",
      title: "稳稳到站了。",
      blurb: "成色还行，您接着打，越来越顺。",
    };
  }
  return {
    kicker: "这边儿 · 再练练",
    title: "这趟先这样吧。",
    blurb: "别着急，站名熟了自然就顺溜。",
  };
}

export function ResultScreen({
  completed,
  stationCount,
  speed,
  speedUnit,
  accuracy,
  mode,
  elapsed,
  lineName,
  lineColor,
  onReplay,
  onReselect,
}: ResultScreenProps) {
  const tier = getResultTier(accuracy);
  const clearedLine = stationCount > 0 && completed >= stationCount;
  const perfect = accuracy >= 100 && clearedLine;
  const copy = tierCopy(tier, perfect);
  const showConfetti = tier === "high";

  const summary = isTimedMode(mode)
    ? clearedLine
      ? `您在 ${timedDurationSeconds(mode)} 秒内，把 ${lineName || "本线"} ${completed} 站打完了。`
      : `您在 ${timedDurationSeconds(mode)} 秒内过了 ${completed} / ${stationCount || "?"} 站。`
    : `您用 ${elapsed} 秒跑完 ${completed} 站 · ${lineName || "本线"}`;

  const style = {
    "--focus-color": lineColor,
  } as CSSProperties;

  return (
    <section
      className={`result-screen tier-${tier}${perfect ? " perfect" : ""}`}
      style={style}
    >
      <div className="result-ambiance" aria-hidden>
        <div className="result-glow result-glow-a" />
        <div className="result-glow result-glow-b" />
        <div className="result-grid" />
      </div>

      {showConfetti ? <ConfettiBurst intense={perfect} /> : null}

      <div className="result-card">
        <p className="result-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p className="result-lede">{copy.blurb}</p>
        <p className="result-summary">{summary}</p>

        <div className="result-metrics">
          <div>
            <strong>{completed}</strong>
            <span>过站</span>
          </div>
          <div>
            <strong>{speed}</strong>
            <span>
              {speedUnit === "CPM" ? "字/分" : "词/分"}
            </span>
          </div>
          <div>
            <strong>{accuracy}%</strong>
            <span>准度</span>
          </div>
        </div>

        <div className="result-tier-pill" data-tier={tier}>
          {perfect ? "满分" : tier === "high" ? "高分" : tier === "mid" ? "中等" : "待练"}
          <small>按准度 {accuracy}%</small>
        </div>

        <div className="result-actions">
          <button type="button" className="ghost-button" onClick={onReselect}>
            回选线
          </button>
          <button type="button" className="solid-button" onClick={onReplay}>
            再来一趟
          </button>
        </div>
      </div>
    </section>
  );
}

function ConfettiBurst({ intense }: { intense: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pieceCount = useMemo(() => (intense ? 220 : 140), [intense]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let raf = 0;
    const start = performance.now();
    const duration = intense ? 4800 : 3400;
    const colors = intense
      ? ["#f5c518", "#ff6b6b", "#4ecdc4", "#004B87", "#ffffff", "#ffd166"]
      : ["#004B87", "#4ecdc4", "#f5c518", "#ffffff", "#88a2bf"];

    type Piece = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      w: number;
      h: number;
      rot: number;
      vr: number;
      color: string;
    };

    let pieces: Piece[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = () => {
      // Burst from bottom-center upward, then arc down with gravity.
      const originX = width * 0.5;
      const originY = height + 8;
      pieces = Array.from({ length: pieceCount }, () => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.35;
        const speed = intense
          ? 11 + Math.random() * 10
          : 8.5 + Math.random() * 7.5;
        return {
          x: originX + (Math.random() - 0.5) * width * 0.46,
          y: originY + Math.random() * 24,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3.2,
          vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 8,
          h: 8 + Math.random() * 10,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.32,
          color: colors[Math.floor(Math.random() * colors.length)]!,
        };
      });
    };

    const tick = (now: number) => {
      const t = now - start;
      ctx.clearRect(0, 0, width, height);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.995;
        p.vy += 0.22;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - t / duration);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (t < duration) raf = requestAnimationFrame(tick);
    };

    resize();
    spawn();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [intense, pieceCount]);

  return (
    <canvas
      ref={canvasRef}
      className="result-confetti"
      aria-hidden
    />
  );
}
