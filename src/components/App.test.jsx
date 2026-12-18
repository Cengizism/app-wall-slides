import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import App from "./App";

vi.mock("swiper/react", () => ({
  Swiper: ({ children }) => createElement("div", null, children),
  SwiperSlide: ({ children }) => createElement("div", null, children),
}));

vi.mock("swiper/modules", () => ({
  Autoplay: {},
  Keyboard: {},
  EffectFade: {},
}));

test("render quotes", () => {
  render(<App />);
  expect(screen.getByText(/Mutsuz musun/)).toBeInTheDocument();
});
