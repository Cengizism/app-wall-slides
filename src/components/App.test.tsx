import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, test, expect, vi } from "vitest";
import App from "./App";
import * as audio from "./clicks";
import { symbols } from "./symbols";
import { paginate, tiles, columns, rows } from "./layout";
import slides from "../slides.json";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

test("each message fits one board with all words and credits intact", () => {
  for (const slide of slides) {
    const pages = paginate(slide);
    expect(pages).toHaveLength(1);
    expect(pages[0].length).toBeLessThanOrEqual(rows);
    expect(tiles(pages[0])).toHaveLength(rows * columns);
    if (slide.symbol) {
      expect(symbols[slide.symbol]).toBeDefined();
      expect(slide.symbol).toHaveLength(1);
      expect(tiles(pages[0]).split(slide.symbol)).toHaveLength(2);
    }
    const original = [...slide.lines, slide.symbol, slide.cite]
      .filter(Boolean)
      .join(" ");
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
  ).toContain("SIMPLICITY");
  fireEvent.keyDown(window, { key: "ArrowLeft" });
  expect(screen.getByText(/ALBERT EINSTEIN/)).toBeInTheDocument();
  expect(container.querySelector(".slot")).toBe(slots[0]);
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(screen.getByText(/SIMPLICITY/)).toBeInTheDocument();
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
  expect(screen.getByText(/TRUST THYSELF/)).toBeInTheDocument();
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

test("Random shares an order across autoplay and navigation without restarting the timer", () => {
  vi.useFakeTimers();
  const view = render(<App />);
  const button = screen.getByRole("switch", { name: "Random" });
  act(() => vi.advanceTimersByTime(60000));
  vi.spyOn(Math, "random").mockReturnValue(0);
  fireEvent.click(button);
  expect(screen.getByText(/SIMPLICITY/)).toBeInTheDocument();
  expect(screen.getByRole("timer")).toHaveAccessibleName("0:40");
  act(() => vi.advanceTimersByTime(40000));
  expect(screen.getByText(/THERE IS NO CHARM/)).toBeInTheDocument();
  fireEvent.keyDown(window, { key: "ArrowLeft" });
  expect(screen.getByText(/SIMPLICITY/)).toBeInTheDocument();
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(screen.getByText(/THERE IS NO CHARM/)).toBeInTheDocument();
  fireEvent.click(button);
  expect(screen.getByText(/THERE IS NO CHARM/)).toBeInTheDocument();
  fireEvent.keyDown(window, { key: "ArrowLeft" });
  expect(screen.getByText(/TRUST THYSELF/)).toBeInTheDocument();
  fireEvent.click(button);
  fireEvent.keyDown(window, { key: "ArrowRight" });
  view.unmount();
  render(<App />);
  expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  expect(screen.getByText(/TRUST THYSELF/)).toBeInTheDocument();
});

test("shortcut hints are static and R and M have no effect", () => {
  render(<App />);
  const button = screen.getByLabelText("Mechanical sound");
  for (const key of ["m", "R"]) fireEvent.keyDown(window, { key });
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  fireEvent.click(screen.getByText("Navigate"));
  expect(screen.getByRole("main")).toHaveAttribute("data-hidden", "false");
  expect(screen.getByText(/SIMPLICITY/)).toBeInTheDocument();
  expect(screen.getByText("Space").closest("button")).toBeNull();
});

test("only the speaker enables sound and each visit starts muted", async () => {
  const session = {
    resume: vi.fn().mockResolvedValue(undefined),
    play: vi.fn(),
    close: vi.fn(),
  };
  vi.stubGlobal("AudioContext", class {});
  const create = vi.spyOn(audio, "createClicks").mockReturnValue(session);
  const view = render(<App />);
  const button = screen.getByLabelText("Mechanical sound");
  fireEvent.pointerUp(window);
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(create).not.toHaveBeenCalled();
  await act(async () => {
    fireEvent.click(button);
  });
  expect(session.resume).toHaveBeenCalledOnce();
  expect(session.play).toHaveBeenCalledOnce();
  expect(button).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(button);
  expect(session.close).toHaveBeenCalledOnce();
  expect(button).toHaveAttribute("aria-pressed", "false");
  await act(async () => {
    fireEvent.click(button);
  });
  view.unmount();
  expect(session.close).toHaveBeenCalledTimes(2);
  render(<App />);
  expect(screen.getByLabelText("Mechanical sound")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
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
