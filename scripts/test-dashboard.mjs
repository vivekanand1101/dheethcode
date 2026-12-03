import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { problems } from '../src/problems.js';

let server, browser, page, origin;

before(async () => {
  server = await createServer({
    cacheDir: 'node_modules/.vite-dashboard-tests',
    server: { host: '127.0.0.1', port: 0, hmr: false },
    logLevel: 'error',
  });
  await server.listen();
  origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
  page = await browser.newPage({ locale: 'en-US', timezoneId: 'Asia/Kolkata' });
  page.setDefaultTimeout(10000);
  await page.route('**/seed-history', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    await server?.close();
  }
});

function attempt(date, problemId = 'two-sum', accepted = false) {
  return { date, problemId, accepted };
}

async function openDashboard(history = []) {
  // Provide saved submissions just as they would appear on the next app launch.
  await page.goto(origin + '/seed-history');
  await page.evaluate((entries) => {
    localStorage.clear();
    const groups = new Map();
    for (const { date, problemId, accepted } of entries) {
      const records = groups.get(problemId) ?? [];
      groups.set(problemId, records);
      records.push({ at: Date.parse(date), accepted, label: accepted ? 'Accepted' : 'Wrong answer' });
    }
    for (const [problemId, records] of groups) {
      localStorage.setItem('practice-room:submissions:' + problemId, JSON.stringify(records));
    }
  }, history);
  await page.goto(origin);
  await page.getByRole('heading', { name: 'Problem List' }).waitFor();
}

test('the dashboard opens directly to the problem list', async () => {
  await openDashboard();
  const dashboard = page.locator('.ldb');
  assert.equal(await dashboard.locator('.ldb-problem').count(), problems.length);
  for (const name of ['Library', 'Up next', 'Your progress', 'Accepted submissions', 'Submissions']) {
    assert.equal(await dashboard.getByText(name, { exact: true }).count(), 0);
  }
});

test('topic and difficulty selections combine with a title or problem number', async () => {
  await openDashboard();
  const rows = page.locator('.ldb-problem');
  const topics = page.getByRole('group', {name: 'Topics'});
  const difficulty = page.getByRole('group', {name: 'Difficulty'});
  const search = page.getByRole('searchbox', {name: 'Search problems'});
  const submit = page.getByRole('button', {name: 'Submit', exact: true});
  for (const name of ['Stacks', 'Arrays']) await topics.getByRole('button', {name, exact: true}).click();
  for (const name of ['Easy', 'Medium']) await difficulty.getByRole('button', {name, exact: true}).click();
  assert.equal(await rows.count(), problems.length);
  await submit.click();
  const expected = problems.filter(p => ['Stacks', 'Arrays'].includes(p.category) && ['Easy', 'Medium'].includes(p.difficulty));
  assert.deepEqual(await rows.locator('b').allTextContents(), expected.map(p => p.number + '. ' + p.title));

  await page.getByRole('button', {name: 'Remove Arrays', exact: true}).click();
  await submit.click();
  assert.equal(await rows.count(), expected.filter(p => p.category === 'Stacks').length);
  await search.fill('  daily TEMPERAtures  ');
  await search.press('Enter');
  assert.equal(await rows.count(), 1);
  assert.match(await rows.innerText(), /Daily Temperatures/);
  assert.ok(await page.getByRole('button', {name: /^Remove daily temperatures$/i}).isVisible());
  await search.fill('704');
  await submit.click();
  assert.equal(await rows.count(), 0);
  await page.getByText('No matching problems.', {exact: true}).waitFor();
  await page.getByRole('button', {name: 'Clear filters'}).click();
  assert.equal(await rows.count(), problems.length);
  await search.fill('704');
  await submit.click();
  assert.match(await rows.innerText(), /Binary Search/);
});

test('saved problem statuses survive reload and support multiple selections', async () => {
  await openDashboard([
    attempt('2026-11-29T12:00:00+05:30', 'two-sum', true),
    attempt('2026-11-30T10:00:00+05:30', 'two-sum'),
    attempt('2026-11-30T11:00:00+05:30', 'valid-parentheses'),
  ]);
  await page.reload();
  const rows = page.locator('.ldb-problem');
  const status = page.getByRole('group', {name: 'Status'});
  await status.getByRole('button', {name: 'Solved', exact: true}).click();
  await status.getByRole('button', {name: 'Attempted', exact: true}).click();
  await page.getByRole('button', {name: 'Submit', exact: true}).click();
  assert.equal(await rows.count(), 2);
  const solved = rows.filter({hasText: 'Two Sum'});
  assert.equal(await solved.getAttribute('aria-description'), 'Solved');
  const attempted = rows.filter({hasText: 'Valid Parentheses'});
  assert.equal(await attempted.getAttribute('aria-description'), 'Attempted');
  await page.getByRole('button', {name: 'Clear filters'}).click();
  await status.getByRole('button', {name: 'Todo', exact: true}).click();
  await page.getByRole('button', {name: 'Submit', exact: true}).click();
  assert.equal(await rows.count(), problems.length - 2);
  assert.equal(await rows.filter({hasText: '704. Binary Search'}).getAttribute('aria-description'), 'Todo');
});

test('difficulty colors match between the library and workspace', async () => {
  await openDashboard();
  const colors = new Set();
  for (const difficulty of ['Easy', 'Medium', 'Hard']) {
    const row = page.locator('.ldb-problem').filter({ has: page.locator('.ldb-level', { hasText: difficulty }) }).first();
    const color = await row.locator('.ldb-level').evaluate(el => getComputedStyle(el).color);
    colors.add(color);
    await row.click();
    const badge = page.locator('.badge.difficulty');
    assert.equal(await badge.textContent(), difficulty);
    assert.equal(await badge.evaluate(el => getComputedStyle(el).color), color);
    await page.locator('#library').click();
  }
  assert.equal(colors.size, 3);
});
