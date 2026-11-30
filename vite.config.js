import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  worker: { format: 'iife' },
  build: {
    assetsInlineLimit: () => true,
    chunkSizeWarningLimit: 32_000,
  },
});
