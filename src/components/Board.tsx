import "./Board.css";
import { memo, useLayoutEffect, useRef, type RefObject } from "react";
import { columns, rows, tiles } from "./layout";
import { animateFlaps } from "./flaps";
import type { createClicks } from "./clicks";

type Clicks = RefObject<ReturnType<typeof createClicks> | null>;

function Board({
  lines,
  clicks,
  replay,
}: {
  lines: string[];
  clicks: Clicks;
  replay: number;
}) {
  const overlay = useRef<HTMLCanvasElement>(null);
  const previous = useRef("");
  const target = tiles(lines);
  useLayoutEffect(() => {
    const from = previous.current === target ? "" : previous.current;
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
  }, [target, clicks, replay]);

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
        {Array.from(target, (letter, i) => (
          <div className="slot" key={i}>
            <div className="half top" data-letter={letter} />
            <div className="half bottom" data-letter={letter} />
          </div>
        ))}
        <canvas ref={overlay} />
      </div>
      <span className="sr-only" aria-live="polite">
        {lines.join(" ")}
      </span>
    </section>
  );
}

export default memo(Board);
