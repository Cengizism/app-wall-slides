import { useCallback, useEffect, useRef, useState } from "react";
import { advance, playlist } from "./order";
import slides from "../slides.json";
import { paginate } from "./layout";
import { createClicks } from "./clicks";

const pages = slides.flatMap((slide) => {
  const parts = paginate(slide);
  return parts.map((lines) => ({ lines, duration: 100_000 / parts.length }));
});

export function usePlayback() {
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(false);
  const [random, setRandom] = useState(() => {
    try {
      return localStorage.getItem("flapboard.random") === "true";
    } catch {
      return false;
    }
  });
  const [list, setList] = useState(() => playlist(pages.length, random));
  const index = list.order[list.position];

  function toggleRandom() {
    setList(playlist(pages.length, !random, index));
    setRandom(!random);
    try {
      localStorage.setItem("flapboard.random", String(!random));
    } catch {
      // Continue with the in-memory setting.
    }
  }
  const clicks = useRef<ReturnType<typeof createClicks> | null>(null);
  const { lines, duration } = pages[index];
  const [elapsed, setElapsed] = useState(0);
  const offset = useRef(0);

  const move = useCallback(
    (step: 1 | -1) => {
      offset.current = 0;
      setElapsed(0);
      setList(advance(list, step, random));
    },
    [list, random],
  );

  useEffect(() => {
    if (paused) return;
    const start = performance.now() - offset.current;
    const timer = window.setInterval(() => {
      offset.current = performance.now() - start;
      if (offset.current >= duration) {
        move(1);
      } else setElapsed(offset.current);
    }, 250);
    return () => clearInterval(timer);
  }, [paused, index, move, duration]);

  const togglePause = useCallback(() => setPaused((value) => !value), []);

  async function toggleSound() {
    if (clicks.current) {
      void clicks.current.close();
      clicks.current = null;
      setSound(false);
      return;
    }
    if (!window.AudioContext) return;
    const audio = createClicks();
    clicks.current = audio;
    try {
      await audio.resume();
      if (clicks.current !== audio) return;
      setSound(true);
      audio.play();
    } catch {
      if (clicks.current === audio) clicks.current = null;
      void audio.close();
    }
  }

  useEffect(
    () => () => {
      void clicks.current?.close();
      clicks.current = null;
    },
    [],
  );

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      switch (event.key) {
        case "ArrowRight":
        case "PageDown":
          move(1);
          break;
        case "ArrowLeft":
        case "PageUp":
          move(-1);
          break;
        case " ":
          if (event.target instanceof HTMLButtonElement) return;
          if (!event.repeat) togglePause();
          break;
        default:
          return;
      }
      event.preventDefault();
    }
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("keydown", keydown);
    };
  }, [move, togglePause]);

  return {
    lines,
    clicks,
    index,
    count: pages.length,
    paused,
    sound,
    random,
    toggleRandom,
    move,
    togglePause,
    toggleSound,
    seconds: Math.ceil((duration - elapsed) / 1000),
    progress: elapsed / duration,
  };
}
