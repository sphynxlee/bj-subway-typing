import { ArrowLeft } from "lucide-react";
import type {
  CSSProperties,
  CompositionEvent,
  FormEvent,
  RefObject,
} from "react";
import type { MapModel, MetroLine, Station, TypingLanguage } from "../data/types";
import { BeijingMap } from "./BeijingMap";

interface GameScreenProps {
  mapModel: MapModel;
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
  mode: "timed" | "line";
  elapsed: number;
  currentTarget: string;
  typingLanguage: TypingLanguage;
  compositionText: string;
  shake: boolean;
  typingInputRef: RefObject<HTMLInputElement | null>;
  onBack: () => void;
  onTypingInput: (event: FormEvent<HTMLInputElement>) => void;
  onCompositionStart: (event: CompositionEvent<HTMLInputElement>) => void;
  onCompositionUpdate: (event: CompositionEvent<HTMLInputElement>) => void;
  onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => void;
  onFocusInput: () => void;
}

export function GameScreen({
  mapModel,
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

  return (
    <section
      className="game-screen"
      style={{ "--focus-color": line.color } as CSSProperties}
      onClick={onFocusInput}
    >
      <BeijingMap
        mapModel={mapModel}
        focusRoute={line}
        selectedLineId={line.id}
        playableStations={stations}
        stationIndex={stationIndex}
        typedIndex={typedIndex}
        targetLength={Math.max(chars.length, 1)}
        interactive={false}
      />

      <button className="map-reset game-back" type="button" onClick={onBack}>
        <ArrowLeft size={15} /> 返回线路 <kbd>ESC</kbd>
      </button>
      <div className="game-line-badge">
        {line.lineName} · {directionLabel}
      </div>

      <div className="stats-row">
        <Stat
          label={mode === "timed" ? "倒数" : "用时"}
          value={mode === "timed" ? String(remaining) : String(elapsed)}
        />
        <Stat label="击站" value={String(completed)} />
        <Stat label="速度" value={`${speed}`} hint={`${speedUnit === "CPM" ? "字" : "词"}/MIN`} />
        <Stat label="打字准度" value={`${accuracy}%`} />
      </div>

      <div className={`typing-panel${shake ? " shake" : ""}`}>
        <div className="typing-heading">
          <div>
            <span className="now-arriving">正在到达 NOW ARRIVING</span>
            <h2>{current?.nameZh}</h2>
          </div>
          {next ? (
            <div className="next-station">
              <span>下一站</span>
              <strong>{next.nameZh}</strong>
            </div>
          ) : (
            <div className="next-station">
              <span>终点</span>
              <strong>到站</strong>
            </div>
          )}
        </div>
        <div className="typing-target" lang={typingLanguage === "zh" ? "zh-CN" : "en"}>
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
          aria-label={typingLanguage === "zh" ? "中文站名输入" : "英文站名输入"}
          onInput={onTypingInput}
          onCompositionStart={onCompositionStart}
          onCompositionUpdate={onCompositionUpdate}
          onCompositionEnd={onCompositionEnd}
        />
        <div className="typing-accent">
          <span className="train-icon" aria-hidden />
          {line.lineName}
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
