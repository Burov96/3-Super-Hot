import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  server: {
    base: './',
    port: 8080,
    open: true,
  },
});
