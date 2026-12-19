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
  const [sound, setSound] = useState(false);
  const clicks = useRef<ReturnType<typeof createClicks> | null>(null);
  const { lines, duration } = pages[index];
  const [elapsed, setElapsed] = useState(0);
  const offset = useRef(0);

  const move = useCallback((step: number) => {
    offset.current = 0;
    setElapsed(0);
    setIndex((i) => (i + step + pages.length) % pages.length);
  }, []);

  const randomSlide = useCallback(() => {
    if (pages.length > 1)
      move(1 + Math.floor(Math.random() * (pages.length - 1)));
  }, [move]);

  useEffect(() => {
    if (paused) return;
    const start = performance.now() - offset.current;
    const timer = window.setInterval(() => {
      offset.current = performance.now() - start;
      if (offset.current >= duration) move(1);
      else setElapsed(offset.current);
    }, 250);
    return () => clearInterval(timer);
  }, [paused, index, move, duration]);

  const togglePause = useCallback(() => setPaused((value) => !value), []);
  const toggleSound = useCallback(() => {
    if (clicks.current) {
      void clicks.current.close();
      clicks.current = null;
    } else if (window.AudioContext) {
      clicks.current = createClicks();
      clicks.current.play();
    }
    setSound(Boolean(clicks.current));
  }, []);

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
        case "r":
        case "R":
          if (!event.repeat) randomSlide();
          break;
        case "m":
        case "M":
          if (!event.repeat) toggleSound();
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
      void clicks.current?.close();
      clicks.current = null;
    };
  }, [move, randomSlide, togglePause, toggleSound]);

  return {
    lines,
    clicks,
    index,
    count: pages.length,
    paused,
    sound,
    move,
    randomSlide,
    togglePause,
    toggleSound,
    seconds: Math.ceil((duration - elapsed) / 1000),
    progress: elapsed / duration,
  };
}
