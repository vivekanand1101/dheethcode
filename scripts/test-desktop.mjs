import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstat, mkdir, mkdtemp, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { setTimeout as pause } from 'node:timers/promises';
import { _electron as electron } from 'playwright-core';
import { problems } from '../src/problems.js';

const executablePath = path.resolve('release', 'dheethcode-darwin-' + process.arch, 'dheethcode.app/Contents/MacOS/dheethcode');
const temporary = await mkdtemp(path.join(tmpdir(), 'dheethcode-desktop-test-'));
const testHome = path.join(temporary, 'home');
const customProfile = path.join(temporary, 'custom-profile');
const defaultProfile = path.join(testHome, 'Library', 'Application Support', 'dheethcode');
const videos = [];
const errors = [];
const externalRequests = [];
const record = process.argv.includes('--record');
const linger = milliseconds => record ? pause(milliseconds) : Promise.resolve();
let app;
let page;

async function launch(profile) {
  const env = { ...process.env, CFFIXED_USER_HOME: testHome };
  delete env.ELECTRON_RUN_AS_NODE;
  app = await electron.launch({
    env,
    executablePath,
    args: profile ? ['--user-data-dir=' + profile] : [],
    offline: true,
    ...(record ? { recordVideo: { dir: temporary, size: { width: 1360, height: 820 } } } : {}),
  });
  page = await app.firstWindow();
  const paths = await app.evaluate(({ app }) => [app.getPath('userData'), app.getPath('sessionData')]);
  const expectedPath = await realpath(profile ?? defaultProfile);
  for (const directory of paths) assert.equal(await realpath(directory), expectedPath);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(1360, 820));
  page.setDefaultTimeout(15_000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (/^https?:/.test(request.url())) externalRequests.push(request.url());
  });
  await page.locator('.ldb-problem').first().waitFor();
}

async function close() {
  const video = page.video();
  await app.close();
  app = null;
  if (record) videos.push(await video.path());
}

async function choose(problem) {
  await page.getByRole('button', { name: new RegExp('^' + problem.number + '\\. ' + problem.title + '\\b') }).click();
  await page.getByRole('heading', { name: problem.number + '. ' + problem.title, exact: true }).waitFor();
}

async function searchProblems(query) {
  await page.getByRole('searchbox').fill(query);
}

async function enter(source) {
  const editor = page.locator('.cm-content');
  await editor.click();
  await page.keyboard.press('Meta+a');
  const lines = source.trimEnd().split('\n');
  for (const [i, line] of lines.entries()) {
    await page.keyboard.insertText((i ? '\n' : '') + line);
    await linger(150);
  }
}

async function submit(count, expectedPass) {
  await page.getByRole('button', {name: 'Submit', exact: true}).click();
  const summary = page.locator('.summary');
  await summary.waitFor();
  assert.equal(await summary.locator('strong').innerText(), expectedPass ? 'Accepted' : 'Wrong Answer');
  assert.match(await summary.innerText(), new RegExp('/ ' + count + ' passed'));
  await linger(1600);
}

try {
  await mkdir(path.dirname(defaultProfile), { recursive: true });
  await launch(customProfile);
  assert.equal(await page.locator('.ldb-problem[aria-description="Todo"]').count(), problems.length);
  await linger(1800);
  const sum = problems.find(problem => problem.id === 'two-sum');
  const brackets = problems.find(problem => problem.id === 'valid-parentheses');
  await choose(sum);
  assert.deepEqual(await page.locator('.problem-tabs button').allTextContents(), ['Description', 'Submissions']);
  await page.locator('#vim-toggle').click();
  await page.locator('.cm-vim-panel').waitFor();
  const editor = page.locator('.cm-content');
  await page.keyboard.type('ggdd');
  assert.doesNotMatch(await editor.innerText(), /class Solution:/);
  await page.keyboard.press('u');
  assert.match(await editor.innerText(), /class Solution:/);
  await page.locator('#vim-toggle').click();
  const clock = page.locator('#practice-clock');
  await clock.getByRole('button', { name: /Practice timer/ }).click();
  await clock.getByRole('button', { name: 'Start', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('[role="timer"]').textContent !== '00:00');
  await clock.getByRole('button', { name: 'Pause' }).click();
  await clock.getByRole('button', { name: 'Reset' }).click();
  await clock.getByRole('button', { name: 'Countdown' }).click();
  await clock.getByRole('spinbutton').fill('10');
  await clock.getByRole('button', { name: 'Start', exact: true }).click();
  await clock.getByRole('button', { name: /Practice timer/ }).click();
  await linger(1400);
  // This looks right on the first example and fails on other inputs.
  await enter('class Solution:\n    def twoSum(self, nums, target):\n        return [0, 1]');
  await submit(sum.examples.length + sum.tests.length, false);
  await page.locator('.result-case[open]').first().scrollIntoViewIfNeeded();
  await linger(1200);
  await enter(sum.solution);
  await page.locator('#cases-tab').click();
  await page.getByRole('button', { name: 'Add testcase' }).click();
  const fields = page.locator('.case-field textarea');
  await fields.nth(0).fill('[-5, 0, 5, 5]');
  await fields.nth(1).fill('0');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await page.getByText('Invalid Testcase', { exact: true }).waitFor();
  await linger(1200);
  await page.locator('#cases-tab').click();
  await fields.nth(0).fill('[-5, 0, 5, 9]');
  await linger(900);
  await submit(sum.examples.length + sum.tests.length, true);
  await page.locator('[data-page="submissions"]').click();
  assert.equal(await page.locator('.submission-entry').count(), 2);
  await linger(1500);
  await page.locator('#library').click();
  assert.equal(await page.locator('.ldb-problem[aria-description="Solved"]').count(), 1);
  await searchProblems('20 Valid Parentheses');
  assert.equal(await page.locator('.ldb-problem').count(), 1);
  await linger(800);
  await choose(brackets);
  await enter(brackets.solution);
  await submit(brackets.examples.length + brackets.tests.length, true);
  await page.locator('#library').click();
  assert.equal(await page.locator('.ldb-problem[aria-description="Solved"]').count(), 2);
  await linger(1800);
  await close();

  // Move the closed profile into the isolated home's default location.
  await assert.rejects(lstat(defaultProfile), { code: 'ENOENT' });
  await rename(customProfile, defaultProfile);
  await launch();
  await page.getByRole('button', {name: 'Status', exact: true}).click();
  await page.getByRole('group', {name: 'Status'}).getByRole('button', {name: 'Solved', exact: true}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.ldb-problem').count(), 2);
  await linger(1800);
  await choose(sum);
  await page.locator('#practice-clock .pc-trigger').click();
  assert.equal(await page.getByRole('button', { name: 'Resume', exact: true }).count(), 1);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  assert.equal(await page.getByRole('timer').innerText(), '10:00');
  await page.locator('#practice-clock .pc-trigger').click();
  assert.match(await page.locator('.cm-content').innerText(), /needed = target - value/);
  await page.locator('[data-page="submissions"]').click();
  assert.equal(await page.locator('.submission-entry').count(), 2);
  assert.equal(await page.locator('.submission-entry pre').count(), 0);
  const saved = page.locator('.submission-entry').first();
  await saved.locator('summary').click();
  await saved.locator('pre span').first().waitFor();
  // Submissions live in the profile's SQLite file, not in the page's localStorage.
  assert.equal(await page.evaluate(() => localStorage.getItem('practice-room:submissions:two-sum')), null);
  const database = new DatabaseSync(path.join(defaultProfile, 'dheethcode.sqlite'), { readOnly: true });
  const { code: storedSource } = database.prepare('SELECT code FROM submissions WHERE problem_id = ? ORDER BY at DESC LIMIT 1').get('two-sum');
  database.close();
  assert.equal(storedSource.trimEnd(), sum.solution.trimEnd());
  assert.equal(await saved.locator('pre').textContent(), storedSource);
  await page.getByRole('button', { name: 'Description', exact: true }).click();
  assert.equal(await page.locator('#problem').getByRole('heading', { name: '1. Two Sum' }).count(), 1);
  await page.locator('#library').click();
  const cache = problems.find(item => item.number === 146);
  await searchProblems('LRU Cache');
  await choose(cache);
  await enter(cache.solution);
  await submit(cache.examples.length + cache.tests.length, true);
  await page.locator('#library').click();
  assert.equal(await page.locator('.ldb-problem[aria-description="Solved"]').count(), 3);
  await linger(1400);

  const search = problems.find(item => item.number === 704);
  await searchProblems('704');
  await choose(search);
  await enter('class Solution:\n    def search(self, nums, target):\n        for index, value in enumerate(nums):\n            if value == target:\n                return index\n        return -1');
  await page.locator('#submit').click();
  await page.locator('.summary').getByText('Time Limit Exceeded', {exact: true}).waitFor();
  assert.match(await page.locator('.result-case[open]').innerText(), /Input elements read or requested/);
  await page.locator('[data-page="submissions"]').click();
  await page.locator('.submission-entry summary').getByText('Time Limit Exceeded', {exact: true}).waitFor();
  await enter(search.solution);
  await submit(search.examples.length + search.tests.length, true);

  // A profile from before the SQLite store keeps its work in localStorage.
  // Simulate one: seed localStorage, then remove the data file and relaunch.
  const legacy = problems.find(item => !['two-sum', 'valid-parentheses', 'lru-cache', search.id].includes(item.id));
  await page.evaluate(id => {
    localStorage.setItem('practice-room:solved:' + id, 'yes');
    localStorage.setItem('practice-room:draft:' + id, '# carried over from localStorage');
  }, legacy.id);
  await close();
  for (const suffix of ['', '-wal', '-shm']) await rm(path.join(defaultProfile, 'dheethcode.sqlite' + suffix), { force: true });
  await launch();
  assert.equal(await page.locator('.ldb-problem[aria-description="Solved"]').count(), 1);
  await searchProblems(String(legacy.number));
  await choose(legacy);
  assert.match(await page.locator('.cm-content').innerText(), /carried over from localStorage/);
  await close();
  assert.deepEqual(errors, []);
  assert.deepEqual(externalRequests, []);
  if (record) {
    const concatFile = path.join(temporary, 'clips.txt');
    await writeFile(concatFile, videos.map(video => "file '" + video.replaceAll("'", "'\\''") + "'").join('\n'));
    await mkdir('release/recordings', { recursive: true });
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', concatFile, '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'release/recordings/python-practice-walkthrough.mp4']);
  }
  console.log('Packaged macOS app passed offline practice and profile migration checks.');
} finally {
  if (app) await app.close();
  await rm(temporary, { recursive: true, force: true });
}
