/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves the site from /<repo-name>/
  base: '/tanner-and-oliver/',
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
