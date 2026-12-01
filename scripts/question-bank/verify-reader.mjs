// Visit every problem through the packaged reader and compare the text Chromium actually displays.
import assert from 'node:assert/strict';
import {mkdtemp, readFile, realpath, rm, stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {_electron as electron} from 'playwright-core';
import {problems} from '../../src/problems.js';
import {compare} from './compare.mjs';

const [directory, bundle = path.resolve('release', 'dheethcode-darwin-' + process.arch, 'dheethcode.app')] = process.argv.slice(2);
if (!directory || !(await stat(directory)).isDirectory()) {
  throw new Error('Usage: node scripts/question-bank/verify-reader.mjs <reference-directory> [path/to/dheethcode.app]');
}
const profile = await mkdtemp(path.join(tmpdir(), 'dheethcode-reader-'));
const counts = {visited: 0, exact: 0, unavailable: 0, other_source: 0, custom: 0, diagrams: 0};
const failures = [];
let app;

async function source(number) {
  try {
    const reference = JSON.parse(await readFile(path.join(directory, number + '.json'), 'utf8'));
    assert.equal(String(reference.number), String(number), 'mismatched reference ID');
    return reference;
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function diagrams(nodes = []) {
  return nodes.reduce((count, node) => count + (node?.tag === 'img' ? 1 : 0)
    + (node?.children ? diagrams(node.children) : 0), 0);
}

async function inspect(page, problem) {
  const number = String(problem.number);
  const heading = page.locator('#problem h1');
  const prefix = number + '. ';
  assert.ok((await heading.innerText()).startsWith(prefix), 'unexpected problem in journal order');
  await page.locator('#problem [aria-busy="true"]').waitFor({state: 'detached'});
  const title = (await heading.innerText()).slice(prefix.length);
  const reader = page.locator('#problem .source-statement');
  const reference = await source(number);
  if (!reference?.blocks?.some(text => text.trim()) || reference.error) {
    const status = /^Journal-/.test(number) ? 'custom' : /^\d+$/.test(number) ? 'unavailable' : 'other_source';
    counts[status]++;
    assert.ok((await page.locator('#problem .statement, #problem .source-statement').first().innerText()).trim(),
      'missing fallback reader content');
    return;
  }
  assert.equal(await reader.count(), 1, 'saved statement missing from the app');
  // innerText includes preformatted whitespace, table-cell boundaries, rendered inline and superscript text.
  const comparison = compare({title, blocks: (await reader.innerText()).split('\n')}, reference);
  const issues = [];
  if (!comparison.whole_text_match) {
    const sections = ['title', 'description', 'examples', 'constraints', 'follow_up'].filter(s => !comparison[s + '_match']);
    issues.push('text differs at token ' + comparison.first_mismatch_token_1based
      + ' (reader ' + comparison.local_token_count + ', source ' + comparison.source_token_count
      + ', sections ' + sections.join(', ') + ')');
  }
  const images = await reader.locator('img').evaluateAll(async nodes => Promise.all(nodes.map(async image => {
    try { await image.decode(); } catch { return false; }
    return image.currentSrc.startsWith('data:image/') && image.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
  })));
  const expected = diagrams(reference.nodes);
  const loaded = images.filter(Boolean).length;
  if (images.length !== expected || loaded !== images.length) issues.push(loaded + '/' + expected + ' source diagrams available offline');
  counts.diagrams += loaded;
  if (issues.length) throw new Error(issues.join('; '));
  counts.exact++;
}

try {
  const env = {...process.env};
  delete env.ELECTRON_RUN_AS_NODE;
  app = await electron.launch({
    executablePath: path.join(path.resolve(bundle), 'Contents/MacOS/dheethcode'),
    args: ['--user-data-dir=' + profile], env, offline: true,
  });
  const context = app.context();
  context.on('request', req => { if (/^https?:/.test(req.url())) failures.push('External request to ' + new URL(req.url()).origin); });
  const page = await app.firstWindow();
  page.on('pageerror', e => failures.push('Renderer error: ' + e.message));
  page.setDefaultTimeout(15_000);
  assert.equal(await realpath(await app.evaluate(({app}) => app.getPath('userData'))), await realpath(profile));
  await page.locator('.ldb-problem').first().click();
  for (const [index, problem] of problems.entries()) {
    if (index) await page.getByRole('button', {name: 'Next problem', exact: true}).click();
    counts.visited++;
    try {
      await inspect(page, problem);
    } catch (error) {
      const message = 'Position ' + (index + 1) + ' (#' + problem.number + ' ' + problem.title + '): ' + error.message;
      failures.push(message);
      console.error(message);
    }
  }
} finally {
  try { await app?.close(); } finally { await rm(profile, {recursive: true, force: true}); }
}
console.log(JSON.stringify({...counts, failures: failures.length}));
if (failures.length) throw new Error('Offline reader verification failed: ' + failures.slice(0, 3).join(' | '));
