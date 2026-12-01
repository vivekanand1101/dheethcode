import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone';
  const worker = fileURLToPath(new URL('./src/python.worker.js', import.meta.url));
  const referenceLicense = readFileSync(new URL('./src/bank/reference-LICENSE.txt', import.meta.url), 'utf8');
  return {
    base: './',
    plugins: [{
      name: 'reference-license',
      // The static site, standalone download, and desktop bundle share this HTML.
      transformIndexHtml(html) {
        return html.replace('</head>', () => '<!-- Bundled reference implementations\n' + referenceLicense + '-->\n</head>');
      },
    }],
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
