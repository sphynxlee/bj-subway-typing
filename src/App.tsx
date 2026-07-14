import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CompositionEvent,
  type FormEvent,
} from "react";
import { Moon, Sun } from "lucide-react";
import { GameScreen } from "./components/GameScreen";
import { HomeScreen } from "./components/HomeScreen";
import { ResultScreen } from "./components/ResultScreen";
import { useMapData } from "./hooks/useMapData";
import type { GameMode, Screen, TypingLanguage } from "./data/types";
import {
  buildMapModel,
  getLineRuns,
  getPlayableStations,
  ROUTE_DIRECTIONS,
  type RouteDirection,
} from "./lib/map";
import {
  getTypingTarget,
  isTypingCharacterMatch,
  normalizeCommittedText,
  TYPING_LANGUAGES,
} from "./lib/typing";

const TIMED_MS = 30000;

export default function App() {
  const { data, outline, error } = useMapData();
  const mapModel = useMemo(
    () => (data ? buildMapModel(outline, data.lines) : null),
    [data, outline],
  );

  const [screen, setScreen] = useState<Screen>("home");
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [runIndex, setRunIndex] = useState(0);
  const [direction, setDirection] = useState<RouteDirection>(
    ROUTE_DIRECTIONS.FORWARD,
  );
  const [mode, setMode] = useState<GameMode>("timed");
  const [typingLanguage, setTypingLanguage] = useState<TypingLanguage>(
    TYPING_LANGUAGES.ENGLISH,
  );
  const [dark, setDark] = useState(false);
  const [stationIndex, setStationIndex] = useState(0);
  const [typedIndex, setTypedIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [errors, setErrors] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [shake, setShake] = useState(false);
  const [compositionText, setCompositionText] = useState("");

  const startTimeRef = useRef(0);
  const typingInputRef = useRef<HTMLInputElement | null>(null);
  const gameActiveRef = useRef(false);
  const isComposingRef = useRef(false);
  const typedIndexRef = useRef(0);
  const stationIndexRef = useRef(0);

  const selectedLine =
    data?.lines.find((line) => line.id === selectedLineId) ?? null;
  const stations = useMemo(
    () => getPlayableStations(selectedLine, runIndex, direction),
    [direction, selectedLine, runIndex],
  );
  const attempts = correct + errors;
  const elapsed = Math.floor(elapsedMs / 1000);
  const remaining = Math.max(Math.ceil((TIMED_MS - elapsedMs) / 1000), 0);
  const minutes = Math.max(elapsedMs, 2000) / 60000;
  const metrics = {
    speed:
      typingLanguage === TYPING_LANGUAGES.CHINESE
        ? Math.round(correct / minutes)
        : Math.round(correct / 5 / minutes),
    speedUnit: typingLanguage === TYPING_LANGUAGES.CHINESE ? "CPM" : "WPM",
    accuracy: attempts ? Math.round((correct / attempts) * 100) : 100,
  };
  const showSiteChrome = screen !== "game";
  const directionLabel = useMemo(() => {
    const run = getLineRuns(selectedLine)[runIndex];
    if (!run?.stations.length) return "";
    const dest =
      direction === ROUTE_DIRECTIONS.FORWARD
        ? run.stations[run.stations.length - 1]
        : run.stations[0];
    return `往${dest.nameZh}`;
  }, [direction, runIndex, selectedLine]);

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
  }, [dark]);

  const resetTypingInput = useCallback(() => {
    isComposingRef.current = false;
    if (typingInputRef.current) typingInputRef.current.value = "";
    setCompositionText("");
  }, []);

  const startGame = useCallback(() => {
    if (!selectedLine) return;
    resetTypingInput();
    gameActiveRef.current = true;
    typingInputRef.current?.focus({ preventScroll: true });
    typedIndexRef.current = 0;
    stationIndexRef.current = 0;
    setStationIndex(0);
    setTypedIndex(0);
    setCorrect(0);
    setErrors(0);
    setCompleted(0);
    setElapsedMs(0);
    startTimeRef.current = performance.now();
    setScreen("game");
  }, [resetTypingInput, selectedLine]);

  const backToLineSetup = useCallback(() => {
    gameActiveRef.current = false;
    resetTypingInput();
    typingInputRef.current?.blur();
    setScreen("home");
  }, [resetTypingInput]);

  const backToHome = useCallback(() => {
    gameActiveRef.current = false;
    resetTypingInput();
    typingInputRef.current?.blur();
    setSelectedLineId(null);
    setRunIndex(0);
    setDirection(ROUTE_DIRECTIONS.FORWARD);
    setScreen("home");
  }, [resetTypingInput]);

  const selectLine = useCallback((lineId: string) => {
    window.scrollTo({ top: 0 });
    setSelectedLineId(lineId);
    setRunIndex(0);
    setDirection(ROUTE_DIRECTIONS.FORWARD);
  }, []);

  const selectRun = useCallback((index: number) => {
    setRunIndex(index);
    setDirection(ROUTE_DIRECTIONS.FORWARD);
  }, []);

  const resetLineSelection = useCallback(() => {
    setSelectedLineId(null);
    setRunIndex(0);
    setDirection(ROUTE_DIRECTIONS.FORWARD);
  }, []);

  const finishGame = useCallback(() => {
    if (!gameActiveRef.current) return;
    gameActiveRef.current = false;
    resetTypingInput();
    typingInputRef.current?.blur();
    const ms = performance.now() - startTimeRef.current;
    setElapsedMs(mode === "timed" ? Math.min(ms, TIMED_MS) : ms);
    setScreen("result");
  }, [mode, resetTypingInput]);

  useEffect(() => {
    if (screen !== "game") return undefined;
    const timer = setInterval(() => {
      const ms = performance.now() - startTimeRef.current;
      setElapsedMs(mode === "timed" ? Math.min(ms, TIMED_MS) : ms);
    }, 200);
    return () => clearInterval(timer);
  }, [mode, screen]);

  useEffect(() => {
    if (screen === "game" && mode === "timed" && elapsedMs >= TIMED_MS) {
      finishGame();
    }
  }, [elapsedMs, finishGame, mode, screen]);

  const advanceStation = useCallback(() => {
    const currentIndex = stationIndexRef.current;
    setCompleted((value) => value + 1);
    if (mode === "line" && currentIndex >= stations.length - 1) {
      finishGame();
      return;
    }
    const nextIndex = (currentIndex + 1) % stations.length;
    typedIndexRef.current = 0;
    stationIndexRef.current = nextIndex;
    setStationIndex(nextIndex);
    setTypedIndex(0);
  }, [finishGame, mode, stations.length]);

  const typeCharacter = useCallback(
    (character: string) => {
      if (!gameActiveRef.current || [...character].length !== 1) return;
      const station = stations[stationIndexRef.current];
      if (!station) return;
      const target = getTypingTarget(station, typingLanguage);
      const targetCharacters = [...target];
      const expected = targetCharacters[typedIndexRef.current];
      if (isTypingCharacterMatch(character, expected, typingLanguage)) {
        typedIndexRef.current += 1;
        setCorrect((value) => value + 1);
        if (typedIndexRef.current >= targetCharacters.length) advanceStation();
        else setTypedIndex(typedIndexRef.current);
      } else {
        setErrors((value) => value + 1);
        setShake(false);
        requestAnimationFrame(() => setShake(true));
        setTimeout(() => setShake(false), 170);
      }
    },
    [advanceStation, stations, typingLanguage],
  );

  const consumeTypingInput = useCallback(
    (input: HTMLInputElement) => {
      const value = input.value;
      if (!value) return;
      input.value = "";
      setCompositionText("");
      for (const character of normalizeCommittedText(value, typingLanguage)) {
        typeCharacter(character);
      }
    },
    [typeCharacter, typingLanguage],
  );

  const handleTypingInput = useCallback(
    (event: FormEvent<HTMLInputElement>) => {
      const native = event.nativeEvent as InputEvent;
      if (isComposingRef.current || native.isComposing) {
        setCompositionText(event.currentTarget.value);
        return;
      }
      consumeTypingInput(event.currentTarget);
    },
    [consumeTypingInput],
  );

  const handleCompositionStart = useCallback(
    (event: CompositionEvent<HTMLInputElement>) => {
      isComposingRef.current = true;
      setCompositionText(event.currentTarget.value);
    },
    [],
  );

  const handleCompositionUpdate = useCallback(
    (event: CompositionEvent<HTMLInputElement>) => {
      setCompositionText(event.data || event.currentTarget.value || "");
    },
    [],
  );

  const handleCompositionEnd = useCallback(
    (event: CompositionEvent<HTMLInputElement>) => {
      isComposingRef.current = false;
      setCompositionText("");
      consumeTypingInput(event.currentTarget);
    },
    [consumeTypingInput],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "Escape") {
        if (screen === "game") backToLineSetup();
        else if (screen === "home" && selectedLineId) resetLineSelection();
        else if (screen === "result") backToHome();
        return;
      }
      if (
        screen !== "game" ||
        event.target === typingInputRef.current ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.key.length !== 1
      ) {
        return;
      }
      if (
        event.key === " " ||
        getTypingTarget(stations[stationIndex], typingLanguage)[
          typedIndexRef.current
        ] === " "
      ) {
        event.preventDefault();
      }
      typeCharacter(event.key);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    backToHome,
    backToLineSetup,
    resetLineSelection,
    screen,
    selectedLineId,
    stationIndex,
    stations,
    typeCharacter,
    typingLanguage,
  ]);

  const currentTarget = getTypingTarget(stations[stationIndex], typingLanguage);

  return (
    <div className="app-shell">
      {showSiteChrome ? (
        <header className="site-chrome">
          <button
            type="button"
            className="brand"
            onClick={backToHome}
            aria-label="回到首页"
          >
            BEIJING METRO TYPING
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="切换深色模式"
            onClick={() => setDark((value) => !value)}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </header>
      ) : null}

      <main>
        {error ? <DataError message={error} /> : null}
        {!error && (!data || !mapModel) ? (
          <div className="loading-state">正在加载北京路网…</div>
        ) : null}
        {data && mapModel && screen === "home" ? (
          <HomeScreen
            data={data}
            mapModel={mapModel}
            selectedLine={selectedLine}
            runIndex={runIndex}
            onRunChange={selectRun}
            direction={direction}
            onDirectionChange={setDirection}
            mode={mode}
            onModeChange={setMode}
            typingLanguage={typingLanguage}
            onTypingLanguageChange={setTypingLanguage}
            onSelect={selectLine}
            onReset={resetLineSelection}
            onStart={startGame}
          />
        ) : null}
        {data &&
        mapModel &&
        screen === "game" &&
        selectedLine &&
        stations.length ? (
          <GameScreen
            mapModel={mapModel}
            line={selectedLine}
            directionLabel={directionLabel}
            stations={stations}
            stationIndex={stationIndex}
            typedIndex={typedIndex}
            remaining={remaining}
            completed={completed}
            speed={metrics.speed}
            speedUnit={metrics.speedUnit}
            accuracy={metrics.accuracy}
            mode={mode}
            elapsed={elapsed}
            currentTarget={currentTarget}
            typingLanguage={typingLanguage}
            compositionText={compositionText}
            shake={shake}
            typingInputRef={typingInputRef}
            onBack={backToLineSetup}
            onTypingInput={handleTypingInput}
            onCompositionStart={handleCompositionStart}
            onCompositionUpdate={handleCompositionUpdate}
            onCompositionEnd={handleCompositionEnd}
            onFocusInput={() =>
              typingInputRef.current?.focus({ preventScroll: true })
            }
          />
        ) : null}
        {screen === "result" ? (
          <ResultScreen
            completed={completed}
            speed={metrics.speed}
            speedUnit={metrics.speedUnit}
            accuracy={metrics.accuracy}
            mode={mode}
            elapsed={elapsed}
            lineColor={selectedLine?.color ?? "#c23a2b"}
            onReplay={startGame}
            onReselect={backToHome}
          />
        ) : null}
      </main>

      {showSiteChrome && screen === "home" && !selectedLineId ? (
        <footer className="site-footer">
          <div>
            <strong>BEIJING METRO TYPING</strong>
            <p>非官方打字练习 · 数据来自公开地图服务</p>
          </div>
          <div className="footer-links">
            <a href="https://github.com/sphynxlee/bj-subway-typing">GitHub</a>
            <span>·</span>
            <a href="https://tw-metro-typing.yencheng.dev/">灵感来自 Taiwan Metro Typing</a>
          </div>
        </footer>
      ) : null}
    </div>
  );
}

function DataError({ message }: { message: string }) {
  return (
    <div className="data-error">
      <h2>地图资料加载失败</h2>
      <p>{message}</p>
      <button type="button" onClick={() => location.reload()}>
        重新加载
      </button>
    </div>
  );
}
