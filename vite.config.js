import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(({ mode, command }) => {
  const standalone = mode === 'standalone';
  const localStatements = fileURLToPath(new URL('./.local/statements', import.meta.url));
  const sharedStatements = path.join(homedir(), '.dheethcode', 'statements');
  const statements = existsSync(localStatements) ? localStatements : sharedStatements;
  if (command === 'build' && !standalone && !existsSync(statements)) {
    console.warn('No saved question bank found. This build will display the shorter practice descriptions.');
  }
  const worker = fileURLToPath(new URL('./src/judge/python.worker.js', import.meta.url));
  const referenceLicense = readFileSync(new URL('./src/bank/reference-LICENSE.txt', import.meta.url), 'utf8');
  return {
    base: './',
    server: { host: '127.0.0.1', port: 5174, strictPort: true },
    preview: { host: '127.0.0.1', port: 4174, strictPort: true },
    plugins: [{
      name: 'reference-license',
      // The static site, standalone download, and desktop bundle share this HTML.
      transformIndexHtml(html) {
        return html.replace('</head>', () => '<!-- Bundled reference implementations\n' + referenceLicense + '-->\n</head>');
      },
    }],
    resolve: {
      alias: {
        '@python-worker': worker + (standalone ? '?worker&inline' : '?worker'),
        '@saved-statements': statements,
      },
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
