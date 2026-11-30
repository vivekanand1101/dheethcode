import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone';
  const worker = fileURLToPath(new URL('./src/python.worker.js', import.meta.url));
  return {
    base: './',
    resolve: {
      alias: { '@python-worker': worker + (standalone ? '?worker&inline' : '?worker') },
    },
    worker: { format: 'iife' },
    build: standalone ? {
      assetsInlineLimit: () => true,
      cssCodeSplit: false,
      rollupOptions: { output: { inlineDynamicImports: true } },
      chunkSizeWarningLimit: 32_000,
    } : {},
  };
});
