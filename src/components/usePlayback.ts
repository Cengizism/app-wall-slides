import { useCallback, useEffect, useRef, useState } from "react";
import slides from "../slides.json";
import { paginate } from "./layout";
import { createClicks } from "./clicks";

const pages = slides.flatMap((slide) => {
  const parts = paginate(slide);
  return parts.map((lines) => ({ lines, duration: 100_000 / parts.length }));
});

export function usePlayback() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(true);
  const [random, setRandom] = useState(() => {
    try {
      return localStorage.getItem("wallapp.random") === "true";
    } catch {
      return false;
    }
  });
  function toggleRandom() {
    setRandom(!random);
    try {
      localStorage.setItem("wallapp.random", String(!random));
    } catch {
      // Continue with the in-memory setting.
    }
  }
  const soundOn = useRef(true);
  const audio = useRef<ReturnType<typeof createClicks> | null>(null);
  const clicks = useRef<ReturnType<typeof createClicks> | null>(null);
  const { lines, duration } = pages[index];
  const [elapsed, setElapsed] = useState(0);
  const offset = useRef(0);

  const move = useCallback((step: number) => {
    offset.current = 0;
    setElapsed(0);
    setIndex((i) => (i + step + pages.length) % pages.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const start = performance.now() - offset.current;
    const timer = window.setInterval(() => {
      offset.current = performance.now() - start;
      if (offset.current >= duration) {
        const step = random
          ? 1 + Math.floor(Math.random() * (pages.length - 1))
          : 1;
        move(step);
      } else setElapsed(offset.current);
    }, 250);
    return () => clearInterval(timer);
  }, [paused, index, move, duration, random]);

  const togglePause = useCallback(() => setPaused((value) => !value), []);

  const unlock = useCallback(() => {
    if (!soundOn.current || !audio.current) return;
    audio.current.resume();
    clicks.current = audio.current;
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundOn.current;
    soundOn.current = next;
    if (next) unlock();
    else clicks.current = null;
    setSound(next);
  }, [unlock]);

  useEffect(() => {
    if (!window.AudioContext) return;
    audio.current = createClicks();
    unlock();
    window.addEventListener("pointerup", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerup", unlock);
      window.removeEventListener("keydown", unlock);
      clicks.current = null;
      void audio.current?.close();
      audio.current = null;
    };
  }, [unlock]);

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
