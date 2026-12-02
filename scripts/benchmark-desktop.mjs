import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as pause } from 'node:timers/promises';
import { _electron as electron } from 'playwright-core';
import { problems } from '../src/problems.js';

const args = process.argv.slice(2);
const burst = args.includes('--burst');
const budget = args.find(arg => arg.startsWith('--max-repeat-ms='));
const maxRepeatMs = budget ? Number(budget.split('=')[1]) : undefined;
if (budget) assert.ok(burst && Number.isFinite(maxRepeatMs) && maxRepeatMs > 0, 'Use --burst with a positive --max-repeat-ms=N');
const bundle = path.resolve(args.find(arg => !arg.startsWith('--')) ?? `release/dheethcode-darwin-${process.arch}/dheethcode.app`);
const executablePath = path.join(bundle, 'Contents/MacOS', path.basename(bundle, '.app'));
const twoSum = problems.find(problem => problem.id === 'two-sum');
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

async function timedSubmit(page) {
  await page.evaluate(() => {
    window.submitMeasurement = new Promise((resolve, reject) => {
      document.querySelector('#submit').addEventListener('click', () => {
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
          reject(new Error('Submit did not produce a verdict within 20 seconds'));
        }, 20_000);
        observer.observe(document.body, { childList: true, subtree: true });
      }, { capture: true, once: true });
    });
  });
  await page.locator('#submit').click();
  return page.evaluate(() => window.submitMeasurement);
}

async function submitFiveTimes(page) {
  const times = [];
  for (let i = 0; i < 5; i++) {
    const result = await timedSubmit(page);
    assert.equal(result.verdict, 'Accepted');
    times.push(result.ms);
  }
  return times;
}

async function measure(afterEdit) {
  const profile = await mkdtemp(path.join(tmpdir(), 'dheethcode-benchmark-'));
  let app;
  try {
    const started = performance.now();
    app = await electron.launch({ executablePath, env, args: ['--user-data-dir=' + profile], offline: true });
    const page = await app.firstWindow();
    if (burst) {
      await app.evaluate(({ session }) => {
        globalThis.externalRequests = [];
        session.defaultSession.webRequest.onBeforeRequest((request, callback) => {
          if (/^(https?|wss?):/.test(request.url)) globalThis.externalRequests.push(request.url);
          callback({});
        });
      });
    }
    await page.locator('.ldb-problem').first().waitFor();
    const dashboard = Math.round(performance.now() - started);
    await page.getByRole('button', { name: /^1\. Two Sum\b/ }).click();
    await page.locator('.cm-content').waitFor();
    const editStart = performance.now();
    if (afterEdit) {
      await page.locator('.cm-content').click();
      await page.keyboard.press('Meta+a');
      const lines = twoSum.solution.trimEnd().split('\n');
      for (const [i, line] of lines.entries()) {
        if (i) await pause(150);
        await page.keyboard.insertText((i ? '\n' : '') + line);
      }
    }
    const edit = Math.round(performance.now() - editStart);
    if (burst) {
      const defaults = await submitFiveTimes(page);
      await page.locator('#cases-tab').click();
      await page.getByRole('button', { name: 'Add testcase' }).click();
      const fields = page.locator('.case-field textarea');
      await fields.nth(0).fill('[4, -1, 12]');
      await fields.nth(1).fill('11');
      const custom = await submitFiveTimes(page);
      const externalRequests = await app.evaluate(() => globalThis.externalRequests);
      assert.deepEqual(externalRequests, []);
      return { defaults, custom, externalRequests: externalRequests.length };
    }
    const first = await timedSubmit(page);
    const repeat = await timedSubmit(page);
    const verdict = afterEdit ? 'Accepted' : 'Wrong Answer';
    assert.equal(first.verdict, verdict);
    assert.equal(repeat.verdict, verdict);
    return { dashboard, edit, first: first.ms, repeat: repeat.ms };
  } finally {
    try { if (app) await app.close(); } finally { await rm(profile, { recursive: true, force: true }); }
  }
}

if (burst) {
  console.log('Offline, fresh profile. Five real clicks per set after entering the reference solution; times are click to DOM verdict in ms.');
  const { defaults, custom, externalRequests } = await measure(true);
  console.log({ defaults, custom, externalRequests });
  if (maxRepeatMs) {
    for (const times of [defaults, custom]) {
      assert.ok(times.slice(1).every(ms => ms <= maxRepeatMs), `Repeat exceeded ${maxRepeatMs} ms: ${times}`);
    }
  }
} else {
  console.log('Five launches per scenario, each with a fresh app process and profile. Filesystem caches are retained.');
  console.log('Dashboard is launch to first visible question. Submit is button click to result in the DOM. Times are milliseconds.');
  for (const afterEdit of [false, true]) {
    console.log(afterEdit ? 'First submission after entering the reference solution, 150 ms between lines' : 'First submission with the starter, immediately after opening the editor');
    const samples = [];
    for (let i = 0; i < 5; i++) {
      const sample = await measure(afterEdit);
      samples.push(sample);
      console.log(sample);
    }
    const medians = Object.fromEntries(Object.keys(samples[0]).map(key => [key, samples.map(s => s[key]).sort((a, b) => a - b)[2]]));
    console.log('Medians', medians);
  }
}
