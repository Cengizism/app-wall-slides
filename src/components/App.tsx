import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Monitor,
  Moon,
  Pause,
  Play,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import Board from "./Board";
import { usePlayback } from "./usePlayback";
import "./App.css";

const themes = [
  ["light", Sun],
  ["dark", Moon],
  ["system", Monitor],
] as const;
type Theme = (typeof themes)[number][0];

function savedTheme(): Theme {
  try {
    const saved = localStorage.getItem("flapboard.theme");
    return themes.find(([name]) => name === saved)?.[0] ?? "system";
  } catch {
    return "system";
  }
}

function App() {
  const [theme, setTheme] = useState(savedTheme);
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem("flapboard.hideControls") === "true";
    } catch {
      return false;
    }
  });
  const start = useRef<number | null>(null);
  const dragged = useRef(false);

  function toggleControls() {
    setHidden(!hidden);
    try {
      localStorage.setItem("flapboard.hideControls", String(!hidden));
    } catch {
      // Keep the in-memory preference when storage is disabled.
    }
  }
  const {
    lines,
    clicks,
    index,
    count,
    paused,
    sound,
    random,
    toggleRandom,
    move,
    togglePause,
    toggleSound,
    seconds,
    progress,
  } = usePlayback();
  const SoundIcon = sound ? Volume2 : VolumeX;
  const PlaybackIcon = paused ? Play : Pause;
  const time =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");

  function selectTheme(name: Theme) {
    setTheme(name);
    try {
      localStorage.setItem("flapboard.theme", name);
    } catch {
      // The selected background still works when storage is disabled.
    }
  }

  return (
    <main
      data-theme={theme}
      data-hidden={hidden}
      onPointerDownCapture={() => {
        dragged.current = false;
      }}
      onClick={(event) => {
        if (
          dragged.current ||
          (event.target as Element).closest(
            ".board, .panel, .shortcuts, button",
          )
        )
          return;
        toggleControls();
      }}
      onMouseDown={(event) => {
        if ((event.target as Element).closest("button")) event.preventDefault();
      }}
    >
      <header>
        <button
          className="panel"
          aria-label="Mechanical sound"
          aria-pressed={sound}
          title={sound ? "Mute" : "Enable sound"}
          onClick={toggleSound}
        >
          <SoundIcon />
        </button>
        <div
          className="panel themes"
          role="group"
          aria-label="Background theme"
        >
          {themes.map(([name, Icon]) => (
            <button
              key={name}
              title={name + " theme"}
              aria-label={name + " theme"}
              aria-pressed={theme === name}
              onClick={() => selectTheme(name)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </header>
      <div
        className="stage"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          (event.target as Element).setPointerCapture(event.pointerId);
          start.current = event.clientX;
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(event) => {
          if (!event.isPrimary || start.current === null) return;
          const distance = event.clientX - start.current;
          start.current = null;
          dragged.current = Math.abs(distance) > 6;
          if (Math.abs(distance) > 35) move(distance < 0 ? 1 : -1);
        }}
      >
        <Board clicks={clicks} lines={lines} />
      </div>
      <footer>
        <button
          className="panel random"
          role="switch"
          aria-checked={random}
          onClick={toggleRandom}
        >
          Random <span aria-hidden="true" />
        </button>
        <div className="shortcuts">
          <span>
            <kbd>
              <ArrowLeft aria-label="Left arrow" />
            </kbd>
            <kbd>
              <ArrowRight aria-label="Right arrow" />
            </kbd>{" "}
            Navigate
          </span>
          <span>
            <kbd>Space</kbd> {paused ? "Resume" : "Pause"}
          </span>
        </div>
        <div className="panel status">
          <span>
            Slide {index + 1} <span className="total">/ {count}</span>
          </span>
          <div
            className="track"
            role="progressbar"
            aria-label="Slide progress"
            aria-valuenow={Math.floor(progress * 100)}
          >
            <div key={index} style={{ transform: `scaleX(${progress})` }} />
          </div>
          <span role="timer" aria-label={time} title="Time remaining">
            {Array.from(time, (digit, i) =>
              digit === ":" ? (
                ":"
              ) : (
                <span className="digit" key={i} aria-hidden="true">
                  <span style={{ transform: `translateY(-${digit}0%)` }}>
                    0123456789
                  </span>
                </span>
              ),
            )}
          </span>
          <button
            onClick={togglePause}
            aria-label={paused ? "Resume playback" : "Pause playback"}
          >
            <PlaybackIcon />
          </button>
        </div>
      </footer>
    </main>
  );
}

export default App;
