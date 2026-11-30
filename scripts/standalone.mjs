import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve('dist');
const html = await readFile(resolve(directory, 'index.html'), 'utf8');
const script = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const stylesheet = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/);
if (!script || !stylesheet) throw new Error('Expected a bundled script and stylesheet');
const js = await readFile(resolve(directory, script[1]), 'utf8');
const css = await readFile(resolve(directory, stylesheet[1]), 'utf8');
const standalone = html
  .replace(script[0], () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(stylesheet[0], () => '<style>' + css + '</style>');
await writeFile(resolve(directory, 'Local Code.html'), standalone);
