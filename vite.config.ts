/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';

/** Names this build (src/core/assetVersion.ts): the commit on GitHub, else the time. */
const buildId = loadEnv('', '.', 'GITHUB_SHA').GITHUB_SHA?.slice(0, 10) ?? Date.now().toString(36);

export default defineConfig({
  // GitHub Pages serves the site from /<repo-name>/
  base: '/tanner-and-oliver/',
  define: { 'import.meta.env.VITE_BUILD_ID': JSON.stringify(buildId) },
  build: {
    outDir: 'dist',
    // Phaser is one large module; splitting it gains nothing.
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
