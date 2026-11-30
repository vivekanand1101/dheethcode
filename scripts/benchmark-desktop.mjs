import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as pause } from 'node:timers/promises';
import { _electron as electron } from 'playwright-core';
import { problems } from '../src/problems.js';

const bundle = path.resolve(process.argv[2] ?? `release/Local Code-darwin-${process.arch}/Local Code.app`);
const executablePath = path.join(bundle, 'Contents/MacOS', path.basename(bundle, '.app'));
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

async function timedRun(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const started = performance.now();
    const observer = new MutationObserver(() => {
      const summary = document.querySelector('.summary');
      if (!summary) return;
      observer.disconnect();
      clearTimeout(timeout);
      resolve({ ms: Math.round(performance.now() - started), verdict: summary.querySelector('strong').innerText });
    });
    const timeout = setTimeout(() => {
      observer.disconnect();
      reject(new Error('Run did not produce a verdict within 20 seconds'));
    }, 20_000);
    observer.observe(document.body, { childList: true, subtree: true });
    document.querySelector('#run').click();
  }));
}

async function measure(afterEdit) {
  const profile = await mkdtemp(path.join(tmpdir(), 'local-code-benchmark-'));
  let app;
  try {
    const started = performance.now();
    app = await electron.launch({ executablePath, env, args: ['--user-data-dir=' + profile], offline: true });
    const page = await app.firstWindow();
    const question = page.locator('.ldb-problem').first();
    await question.waitFor();
    const dashboard = Math.round(performance.now() - started);
    await question.click();
    await page.locator('.cm-content').waitFor();
    const editStart = performance.now();
    if (afterEdit) {
      await page.locator('.cm-content').click();
      await page.keyboard.press('Meta+a');
      const lines = problems[0].solution.trimEnd().split('\n');
      for (const [i, line] of lines.entries()) {
        if (i) await pause(150);
        await page.keyboard.insertText((i ? '\n' : '') + line);
      }
    }
    const edit = Math.round(performance.now() - editStart);
    const first = await timedRun(page);
    const repeat = await timedRun(page);
    const verdict = afterEdit ? 'Accepted' : 'Wrong Answer';
    assert.equal(first.verdict, verdict);
    assert.equal(repeat.verdict, verdict);
    return { dashboard, edit, first: first.ms, repeat: repeat.ms };
  } finally {
    try { if (app) await app.close(); } finally { await rm(profile, { recursive: true, force: true }); }
  }
}

console.log('Five launches per scenario, each with a fresh app process and profile. Filesystem caches are retained.');
console.log('Dashboard is launch to first visible question. Run is button click to result in the DOM. Times are milliseconds.');
for (const afterEdit of [false, true]) {
  console.log(afterEdit ? 'First Run after entering the reference solution, 150 ms between lines' : 'First Run with the starter, immediately after opening the editor');
  const samples = [];
  for (let i = 0; i < 5; i++) {
    const sample = await measure(afterEdit);
    samples.push(sample);
    console.log(sample);
  }
  const medians = Object.fromEntries(Object.keys(samples[0]).map(key => [key, samples.map(s => s[key]).sort((a, b) => a - b)[2]]));
  console.log('Medians', medians);
}
