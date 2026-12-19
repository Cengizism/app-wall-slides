import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, test, expect, vi } from "vitest";
import App from "./App";
import { paginate, tiles, columns, rows } from "./layout";
import slides from "../slides.json";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

test("each message fits one board with all words and credits intact", () => {
  for (const slide of slides) {
    const pages = paginate(slide);
    expect(pages).toHaveLength(1);
    expect(pages[0].length).toBeLessThanOrEqual(rows);
    expect(tiles(pages[0])).toHaveLength(rows * columns);
    const original = [...slide.lines, slide.cite].filter(Boolean).join(" ");
    expect(pages[0].filter(Boolean).join(" ")).toBe(original.toUpperCase());
    expect(original).not.toMatch(/^\d+\.|\.$/);
  }
});

test("reduced motion settles immediately and navigation wraps on the same board", () => {
  const { container } = render(<App />);
  const slots = container.querySelectorAll(".slot");
  expect(slots).toHaveLength(rows * columns);
  expect(
    Array.from(
      container.querySelectorAll<HTMLElement>(".top:not(.moving)"),
      (e) => e.dataset.letter,
    ).join(""),
  ).toContain("MUTSUZ MUSUN?");
  fireEvent.keyDown(window, { key: "ArrowLeft" });
  expect(screen.getByText(/ALBERT EINSTEIN/)).toBeInTheDocument();
  expect(container.querySelector(".slot")).toBe(slots[0]);
  fireEvent.click(screen.getByLabelText("Next slide"));
  expect(screen.getByText(/MUTSUZ MUSUN/)).toBeInTheDocument();
});

test("pausing preserves remaining time and resuming advances the slide", () => {
  vi.useFakeTimers();
  render(<App />);
  act(() => vi.advanceTimersByTime(60000));
  fireEvent.keyDown(window, { key: " " });
  act(() => vi.advanceTimersByTime(100000));
  expect(screen.getByRole("timer")).toHaveAccessibleName("0:40");
  fireEvent.click(screen.getByLabelText("Resume playback"));
  act(() => vi.advanceTimersByTime(40000));
  expect(screen.getByText(/COK DOLARSAN/)).toBeInTheDocument();
});

test("system theme is the default and manual selection persists", () => {
  const view = render(<App />);
  expect(screen.getByLabelText("system theme")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.click(screen.getByLabelText("dark theme"));
  view.unmount();
  render(<App />);
  expect(screen.getByRole("main")).toHaveAttribute("data-theme", "dark");
});

test("Random and R select another slide and preserve pause", () => {
  vi.useFakeTimers();
  render(<App />);
  act(() => vi.advanceTimersByTime(8000));
  fireEvent.keyDown(window, { key: " " });
  const board = document.querySelector(".sr-only")!;
  const first = board.textContent;
  fireEvent.click(screen.getByLabelText("Random slide"));
  expect(board.textContent).not.toBe(first);
  const second = board.textContent;
  fireEvent.keyDown(window, { key: "r" });
  expect(board.textContent).not.toBe(second);
  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByRole("timer")).toHaveAccessibleName("1:40");
});

test("sound defaults on and both controls stay in sync with M", () => {
  render(<App />);
  const button = screen.getByLabelText("Mechanical sound");
  expect(button).toHaveAttribute("aria-pressed", "true");
  fireEvent.keyDown(window, { key: "m" });
  expect(button).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(screen.getByText("Sound"));
  expect(button).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-pressed", "false");
});

test("turning sound back on resumes the same audio session", () => {
  const sessions: { state: string; resume: () => Promise<void>; close: () => Promise<void> }[] =
    [];
  class FakeAudioContext {
    state = "suspended";
    sampleRate = 8000;
    destination = {};
    constructor() {
      sessions.push(this);
    }
    createBuffer() {
      return { getChannelData: () => new Float32Array(8) };
    }
    createBiquadFilter() {
      return {
        type: "",
        frequency: { value: 0 },
        Q: { value: 0 },
        connect() {
          return this;
        },
      };
    }
    createGain() {
      return { gain: { value: 0 }, connect() {} };
    }
    resume() {
      this.state = "running";
      return Promise.resolve();
    }
    close() {
      this.state = "closed";
      return Promise.resolve();
    }
  }
  vi.stubGlobal("AudioContext", FakeAudioContext);
  render(<App />);
  expect(sessions).toHaveLength(1);
  expect(sessions[0].state).toBe("suspended");
  fireEvent.pointerUp(window);
  expect(sessions[0].state).toBe("running");
  fireEvent.click(screen.getByLabelText("Mechanical sound"));
  expect(sessions[0].state).toBe("running");
  fireEvent.click(screen.getByLabelText("Mechanical sound"));
  expect(sessions).toHaveLength(1);
  expect(sessions[0].state).toBe("running");
});

test("only wall clicks toggle controls and the choice survives reloads", () => {
  const view = render(<App />);
  const main = screen.getByRole("main");
  fireEvent.click(screen.getByLabelText("Split-flap display"));
  fireEvent.click(screen.getByLabelText("light theme"));
  expect(main).toHaveAttribute("data-hidden", "false");
  fireEvent.click(main);
  expect(main).toHaveAttribute("data-hidden", "true");
  view.unmount();
  render(<App />);
  expect(screen.getByRole("main")).toHaveAttribute("data-hidden", "true");
  fireEvent.click(screen.getByRole("main"));
  expect(screen.getByRole("main")).toHaveAttribute("data-hidden", "false");
});
