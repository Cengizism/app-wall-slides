import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/app-wall-slides/",
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.js",
    css: true,
  },
});
