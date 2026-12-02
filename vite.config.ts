import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  ssr: {
    // Bundle these into the build-time prerenderer (src/entry-server.tsx):
    // their packages are CommonJS-only and can't be imported as ES modules in Node.
    noExternal: ["react-helmet-async", "styled-components"],
  },
  build: {
    // Netlify publishes this folder (see netlify.toml); the page generator
    // in scripts/generate-pages.js reads and writes it after the build.
    outDir: "build",
    sourcemap: false,
  },
});
