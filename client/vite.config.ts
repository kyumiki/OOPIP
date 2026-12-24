import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Адрес C++-сервера. Порт должен совпадать с kPort в server/src/main.cpp.
const SERVER_URL = "http://127.0.0.1:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": { target: SERVER_URL, changeOrigin: true } },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
});
