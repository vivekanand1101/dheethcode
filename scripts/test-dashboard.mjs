import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { problems } from '../src/problems.js';

let server, browser, page, origin;
const today = '2026-12-01T00:30:00+05:30';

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
  await page.clock.setFixedTime(new Date(today));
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

test('empty dashboard has no streak or submissions', async () => {
  await openDashboard();
  assert.equal(await page.locator('.ldb-streak').innerText(), '0 days');
  assert.equal(await page.locator('.ldb-attempt-count').innerText(), '0');
  await page.getByRole('navigation').getByRole('button', { name: 'Submissions' }).click();
  await page.getByText(/Your submissions will appear here/).waitFor();
});

test('multiple submissions on one local date give a one-day streak', async () => {
  await openDashboard([attempt('2026-12-01T00:10:00+05:30'), attempt('2026-12-01T00:01:00+05:30')]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '1 day');
  await page.getByLabel('December 1 · 2 submissions', { exact: true }).waitFor();
});

test('a streak crosses the month boundary and calendar controls retain day counts', async () => {
  await openDashboard([
    attempt('2026-11-29T09:00:00+05:30'), attempt('2026-11-30T23:59:59+05:30'),
    attempt('2026-12-01T00:00:00+05:30'),
  ]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '3 days');
  const previous = page.getByRole('button', { name: 'Previous month' });
  const next = page.getByRole('button', { name: 'Next month' });
  assert.equal(await next.isDisabled(), true);
  assert.equal(await page.locator('[aria-current="date"]').getAttribute('aria-label'), 'December 1 · 1 submission');
  await previous.click();
  await page.getByText('November 2026', { exact: true }).waitFor();
  await page.getByLabel('November 30 · 1 submission', { exact: true }).waitFor();
  await page.getByLabel('November 29 · 1 submission', { exact: true }).waitFor();
  await page.getByLabel('November 28 · 0 submissions', { exact: true }).waitFor();
  assert.equal(await page.locator('[aria-current="date"]').count(), 0);
  await next.click();
  await page.getByText('December 2026', { exact: true }).waitFor();
  assert.equal(await next.isDisabled(), true);
});

test('yesterday keeps a streak active, while a missed local day breaks it', async () => {
  await openDashboard([attempt('2026-11-29T23:10:00+05:30'), attempt('2026-11-30T00:01:00+05:30')]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '2 days');
  await openDashboard([attempt('2026-11-28T08:00:00+05:30'), attempt('2026-11-29T23:59:00+05:30')]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '0 days');
  await openDashboard([attempt('2026-11-29T23:59:00+05:30'), attempt(today)]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '1 day');
});

test('saved problem statuses survive reload and drive status, topic and search filters', async () => {
  await openDashboard([
    attempt('2026-11-29T12:00:00+05:30', 'two-sum', true),
    attempt('2026-11-30T10:00:00+05:30', 'two-sum'),
    attempt('2026-11-30T11:00:00+05:30', 'valid-parentheses'),
  ]);
  for (let launch = 0; launch < 2; launch++) {
    if (launch) await page.reload();
    await page.getByRole('button', { name: '1. Two Sum, Solved, Easy', exact: true }).waitFor();
    await page.getByRole('button', { name: '20. Valid Parentheses, Attempted, Easy', exact: true }).waitFor();
    await page.getByRole('button', { name: '704. Binary Search, Todo, Easy', exact: true }).waitFor();
    await page.getByText(`1 of ${problems.length} completed`, { exact: true }).waitFor();
    assert.equal(await page.locator('.ldb-attempt-count').innerText(), '3');
  }

  const rows = page.locator('.ldb-problem');
  const status = page.getByLabel('Filter by status');
  await status.selectOption('Solved');
  assert.equal(await rows.count(), 1);
  assert.match(await rows.innerText(), /Two Sum/);
  await status.selectOption('Attempted');
  assert.equal(await rows.count(), 1);
  assert.match(await rows.innerText(), /Valid Parentheses/);
  await status.selectOption('Todo');
  assert.equal(await rows.count(), problems.length - 2);
  assert.equal(await page.getByRole('button', { name: '704. Binary Search, Todo, Easy', exact: true }).count(), 1);
  await status.selectOption('');
  await page.getByRole('button', { name: /^Stacks/ }).click();
  assert.equal(await rows.count(), problems.filter(p => p.category === 'Stacks').length);
  assert.equal(await rows.filter({ hasText: 'Daily Temperatures' }).count(), 1);
  await page.getByRole('searchbox').fill('no-matching-problem');
  assert.equal(await rows.count(), 0);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  assert.equal(await rows.count(), problems.length);
  await page.getByRole('searchbox').fill(' 704 ');
  assert.match(await rows.innerText(), /Binary Search/);
  await page.getByRole('button', { name: 'Solved', exact: true }).click();
  assert.match(await rows.innerText(), /Two Sum/);

  await page.getByRole('navigation').getByRole('button', { name: 'Submissions' }).click();
  const entries = await page.locator('.ldb-history-row').allInnerTexts();
  assert.equal(entries.length, 3);
  assert.match(entries[0], /Failed[\s\S]*Valid Parentheses/);
  assert.match(entries[2], /Accepted[\s\S]*Two Sum/);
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
