import "./Board.css";
import { memo, useLayoutEffect, useRef, type RefObject } from "react";
import { columns, rows, tiles } from "./layout";
import { symbols } from "./symbols";
import { animateFlaps } from "./flaps";
import type { createClicks } from "./clicks";

type Clicks = RefObject<ReturnType<typeof createClicks> | null>;

function slot(letter: string, index: number) {
  const symbol = symbols[letter];
  const icon = symbol && (
    <svg viewBox="0 0 24 24" fill={symbol.color}>
      <path d={symbol.path} fillRule="evenodd" />
    </svg>
  );
  return (
    <div className="slot" key={index}>
      <div className="half top" data-letter={icon ? undefined : letter}>
        {icon}
      </div>
      <div className="half bottom" data-letter={icon ? undefined : letter}>
        {icon}
      </div>
    </div>
  );
}

function Board({ lines, clicks }: { lines: string[]; clicks: Clicks }) {
  const overlay = useRef<HTMLCanvasElement>(null);
  const previous = useRef("");
  const target = tiles(lines);
  useLayoutEffect(() => {
    const from = previous.current;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      previous.current = target;
      return;
    }
    const stop = animateFlaps(overlay.current!, from, target, () =>
      clicks.current?.play(),
    );
    // Strict Mode can discard the first render before it reaches the screen.
    const commit = requestAnimationFrame(() => {
      previous.current = target;
    });
    return () => {
      cancelAnimationFrame(commit);
      stop?.();
    };
  }, [target, clicks]);

  return (
    <section className="board" aria-label="Split-flap display">
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
        aria-hidden="true"
      >
        {Array.from(target, slot)}
        <canvas ref={overlay} />
      </div>
      <span className="sr-only" aria-live="polite">
        {lines.filter((line) => !symbols[line]).join(" ")}
      </span>
    </section>
  );
}

export default memo(Board);
