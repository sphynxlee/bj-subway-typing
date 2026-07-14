import { ArrowLeft } from "lucide-react";
import type {
  CSSProperties,
  CompositionEvent,
  FormEvent,
  RefObject,
} from "react";
import type { GameMode, MetroLine, Station, TypingLanguage } from "../data/types";
import { isTimedMode } from "../data/types";
import { MetroBasemap } from "./MetroBasemap";

interface GameScreenProps {
  lines: MetroLine[];
  line: MetroLine;
  directionLabel: string;
  stations: Station[];
  stationIndex: number;
  typedIndex: number;
  remaining: number;
  completed: number;
  speed: number;
  speedUnit: string;
  accuracy: number;
  mode: GameMode;
  elapsed: number;
  currentTarget: string;
  typingLanguage: TypingLanguage;
  compositionText: string;
  shake: boolean;
  typingInputRef: RefObject<HTMLInputElement>;
  onBack: () => void;
  onTypingInput: (event: FormEvent<HTMLInputElement>) => void;
  onCompositionStart: (event: CompositionEvent<HTMLInputElement>) => void;
  onCompositionUpdate: (event: CompositionEvent<HTMLInputElement>) => void;
  onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => void;
  onFocusInput: () => void;
}

export function GameScreen({
  lines,
  line,
  directionLabel,
  stations,
  stationIndex,
  typedIndex,
  remaining,
  completed,
  speed,
  speedUnit,
  accuracy,
  mode,
  elapsed,
  currentTarget,
  typingLanguage,
  compositionText,
  shake,
  typingInputRef,
  onBack,
  onTypingInput,
  onCompositionStart,
  onCompositionUpdate,
  onCompositionEnd,
  onFocusInput,
}: GameScreenProps) {
  const current = stations[stationIndex];
  const next = stations[stationIndex + 1];
  const chars = [...currentTarget];
  const progressLabel = `${Math.min(stationIndex + 1, stations.length)} / ${stations.length}`;

  return (
    <section
      className="game-screen"
      style={{ "--focus-color": line.color } as CSSProperties}
      onClick={onFocusInput}
    >
      <MetroBasemap
        lines={lines}
        focusRoute={line}
        selectedLineId={line.id}
        playableStations={stations}
        stationIndex={stationIndex}
        typedIndex={typedIndex}
        targetLength={Math.max(chars.length, 1)}
        interactive={false}
        chromeInset="typing"
      />

      <button
        className="map-reset game-back"
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onBack();
        }}
      >
        <ArrowLeft size={15} /> 回线路 <kbd>ESC</kbd>
      </button>

      <div className="game-line-badge">
        <span
          className="focus-line-code"
          style={{ "--focus-color": line.color } as CSSProperties}
        >
          {line.lineId}
        </span>
        <div className="game-line-badge-copy">
          <strong>{line.lineName}</strong>
          <span>
            {directionLabel} · {progressLabel}
          </span>
        </div>
      </div>

      <div className="game-control-deck">
        <div className={`game-typing-sheet${shake ? " shake" : ""}`}>
          <div className="game-stats" aria-label="练习数据">
            <Stat
              label={isTimedMode(mode) ? "倒数" : "用时"}
              value={isTimedMode(mode) ? String(remaining) : String(elapsed)}
            />
            <Stat label="过站" value={String(completed)} />
            <Stat
              label="速度"
              value={`${speed}`}
              hint={speedUnit === "CPM" ? "字/分" : "词/分"}
            />
            <Stat label="准度" value={`${accuracy}%`} />
          </div>

          <div className="typing-panel">
            <div className="typing-heading">
              <div>
                <span className="now-arriving">这边儿 · 正在到站</span>
                <h2>{current?.nameZh}</h2>
              </div>
              {next ? (
                <div className="next-station">
                  <span>下一站</span>
                  <strong>{next.nameZh}</strong>
                </div>
              ) : (
                <div className="next-station">
                  <span>您好</span>
                  <strong>到站了</strong>
                </div>
              )}
            </div>

            <div
              className="typing-target"
              lang={typingLanguage === "zh" ? "zh-CN" : "en"}
            >
              {chars.map((ch, i) => (
                <span
                  key={`${ch}-${i}`}
                  className={
                    i < typedIndex ? "done" : i === typedIndex ? "caret" : "todo"
                  }
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
              {compositionText ? (
                <span className="composition">{compositionText}</span>
              ) : null}
            </div>

            <input
              ref={typingInputRef}
              className="typing-input"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label={
                typingLanguage === "zh" ? "中文站名输入" : "英文站名输入"
              }
              onInput={onTypingInput}
              onCompositionStart={onCompositionStart}
              onCompositionUpdate={onCompositionUpdate}
              onCompositionEnd={onCompositionEnd}
            />

            <div className="typing-accent">
              <span className="train-icon" aria-hidden />
              <span>请您接着打 · {line.lineName}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="stat-chip">
      <span>{label}</span>
      <strong>
        {value}
        {hint ? <small>{hint}</small> : null}
      </strong>
    </div>
  );
}
