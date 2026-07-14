import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import type { GameMode, MetroData, MetroLine, TypingLanguage } from "../data/types";
import {
  getLineRuns,
  getPlayableStations,
  ROUTE_DIRECTIONS,
  type RouteDirection,
} from "../lib/map";
import { TYPING_LANGUAGES } from "../lib/typing";
import { MetroBasemap } from "./MetroBasemap";

const LANGUAGE_OPTIONS = [
  { value: TYPING_LANGUAGES.ENGLISH, label: "英文" },
  { value: TYPING_LANGUAGES.CHINESE, label: "中文" },
];

const GAME_MODE_OPTIONS = [
  { value: "timed", label: "30 秒" },
  { value: "timed60", label: "60 秒" },
  { value: "line", label: "全线" },
];

interface HomeScreenProps {
  data: MetroData;
  selectedLine: MetroLine | null;
  runIndex: number;
  onRunChange: (index: number) => void;
  direction: RouteDirection;
  onDirectionChange: (direction: RouteDirection) => void;
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  typingLanguage: TypingLanguage;
  onTypingLanguageChange: (language: TypingLanguage) => void;
  onSelect: (lineId: string) => void;
  onReset: () => void;
  onStart: () => void;
}

export function HomeScreen({
  data,
  selectedLine,
  runIndex,
  onRunChange,
  direction,
  onDirectionChange,
  mode,
  onModeChange,
  typingLanguage,
  onTypingLanguageChange,
  onSelect,
  onReset,
  onStart,
}: HomeScreenProps) {
  const runs = getLineRuns(selectedLine);
  const selectedRun = runs[runIndex] ?? runs[0] ?? null;
  const playableStations = getPlayableStations(selectedLine, runIndex, direction);
  const stationCount = data.lines.reduce((sum, line) => sum + line.stations.length, 0);

  return (
    <section className={`home-map-screen${selectedLine ? " focused" : ""}`}>
      <MetroBasemap
        lines={data.lines}
        selectedLineId={selectedLine?.id ?? null}
        onSelect={onSelect}
        chromeInset={selectedLine ? "line-setup" : "none"}
      />

      <div className="home-copy" aria-hidden={selectedLine ? true : undefined}>
        <p className="home-copy-kicker">您好 · 北京地铁站名</p>
        <h1>
          一站一站，<em>越打越顺溜</em>
        </h1>
        <p className="lede">
          您好，这里是北京地铁线路图站名打字游戏。您看下边的线路小方块，随便您挑一个，这些线路胶囊可以左右横划。
        </p>
        <p className="data-status">
          {data.lines.length} 条线 · {stationCount} 站 · 请您自便
        </p>
      </div>

      {selectedLine ? (
        <button className="map-reset" type="button" onClick={onReset}>
          <ArrowLeft size={15} /> 回全图 <kbd>ESC</kbd>
        </button>
      ) : null}

      <div
        className={`home-control-deck${selectedLine ? " has-selection" : ""}`}
      >
        <div className={`bottom-dock${selectedLine ? " focused" : ""}`}>
          {selectedLine ? (
            <div
              className="dock-setup"
              style={{ "--focus-color": selectedLine.color } as CSSProperties}
            >
              <div className="dock-selected">
                <span
                  className="focus-line-code"
                  style={
                    { "--focus-color": selectedLine.color } as CSSProperties
                  }
                >
                  {selectedLine.lineId}
                </span>
                <div className="dock-selected-copy">
                  <p className="dock-kicker">这边儿 · 开练前</p>
                  <strong>{selectedLine.lineName}</strong>
                  <span>{playableStations.length} 站 · 定好方向就成</span>
                </div>
              </div>

              {runs.length > 1 ? (
                <div className="run-picker" aria-label="选择行驶区间">
                  <div className="run-options">
                    {runs.map((run, index) => (
                      <label
                        key={run.label}
                        className={`run-option${runIndex === index ? " selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name="run"
                          value={index}
                          checked={runIndex === index}
                          onChange={() => onRunChange(index)}
                        />
                        <span>
                          <b>{run.label}</b>
                          <small>{run.stations.length} 站</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              {selectedRun ? (
                <DirectionPicker
                  stations={selectedRun.stations}
                  value={direction}
                  onChange={onDirectionChange}
                />
              ) : null}

              <div className="option-toolbar">
                <SegmentedControl
                  label="站名"
                  name="typing-language"
                  value={typingLanguage}
                  onChange={(v) => onTypingLanguageChange(v as TypingLanguage)}
                  options={LANGUAGE_OPTIONS}
                />
                <SegmentedControl
                  label="玩法"
                  name="mode"
                  value={mode}
                  onChange={(v) => onModeChange(v as GameMode)}
                  options={GAME_MODE_OPTIONS}
                />
                <button className="start-button" type="button" onClick={onStart}>
                  <span>走着</span>
                  <b>
                    <ArrowRight size={18} />
                  </b>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className="route-chip-rail"
                aria-label="可选择的地铁线路，左右滑动"
              >
                {data.lines.map((line) => (
                  <button
                    key={line.id}
                    data-line-id={line.id}
                    className="route-chip"
                    type="button"
                    title={`${line.lineName} · ${getPlayableStations(line).length} 站`}
                    style={{ "--route": line.color } as CSSProperties}
                    onClick={() => onSelect(line.id)}
                  >
                    <span className="route-symbol">{line.lineId}</span>
                    <span className="route-chip-name">{line.lineName}</span>
                  </button>
                ))}
              </div>
              <p className="dock-legal">
                非官方联系，地图和线路数据来自高德和北京地铁官方
                <span className="dock-legal-sep" aria-hidden>
                  ·
                </span>
                <a
                  className="dock-legal-link"
                  href="https://github.com/sphynxlee"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Contact · GitHub
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function DirectionPicker({
  stations,
  value,
  onChange,
}: {
  stations: { nameZh: string }[];
  value: RouteDirection;
  onChange: (d: RouteDirection) => void;
}) {
  const firstStation = stations[0];
  const lastStation = stations[stations.length - 1];
  const options = [
    {
      value: ROUTE_DIRECTIONS.FORWARD,
      label: `往${lastStation.nameZh}`,
    },
    {
      value: ROUTE_DIRECTIONS.REVERSE,
      label: `往${firstStation.nameZh}`,
    },
  ];

  return (
    <div className="direction-picker" role="radiogroup" aria-label="行驶方向">
      <span className="control-label">方向</span>
      <div className="direction-options">
        {options.map((option) => (
          <label
            key={option.value}
            className={`direction-option${value === option.value ? " selected" : ""}`}
          >
            <input
              type="radio"
              name="direction"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <b>{option.label}</b>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

function SegmentedControl({
  label,
  name,
  value,
  onChange,
  options,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="segmented">
      <span className="control-label">{label}</span>
      <div className="segmented-options" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <label
            key={option.value}
            className={`segmented-option${value === option.value ? " selected" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}
