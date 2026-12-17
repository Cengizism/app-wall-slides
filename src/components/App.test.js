import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("swiper/react", () => ({
  Swiper: ({ children }) => <div>{children}</div>,
  SwiperSlide: ({ children }) => <div>{children}</div>,
}));

jest.mock("swiper", () => ({
  Autoplay: {},
  Keyboard: {},
  EffectFade: {},
}));

test("render quotes", () => {
  render(<App />);
  expect(screen.getByText(/Mutsuz musun/)).toBeInTheDocument();
});