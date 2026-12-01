import { writeFile } from 'node:fs/promises';
import { build } from 'vite';

// The browser download embeds every resource, so file:// opens fully offline.
// The regular dist build keeps the dashboard, editor, and interpreter separate.
const { output } = await build({ mode: 'standalone', build: { write: false } });
const html = output.find(item => item.fileName === 'index.html').source;
const js = output.find(item => item.type === 'chunk' && item.isEntry).code;
const css = output.find(item => item.fileName.endsWith('.css')).source;
const standalone = html
  .replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/, () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>');
await writeFile('dist/dheethcode.html', standalone);
