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

async function openProfile(history = []) {
  await openDashboard(history);
  await page.getByRole('navigation').getByRole('button', {name: 'Profile', exact: true}).click();
}

test('the dashboard opens directly to the problem list', async () => {
  await openDashboard();
  const dashboard = page.locator('.ldb');
  assert.equal(await dashboard.locator('.ldb-problem').count(), problems.length);
  for (const name of ['Library', 'Up next', 'Your progress', 'Accepted submissions', 'Submissions']) {
    assert.equal(await dashboard.getByText(name, { exact: true }).first().isVisible(), false);
  }
});

test('Dheeth chat stays available across dashboard views and the workspace, and restores messages on reload', async () => {
  await openDashboard();
  const composer = page.getByRole('textbox', { name: 'Message Dheeth' });
  const log = page.getByRole('log');
  const search = page.getByRole('searchbox', { name: 'Search problems' });
  await search.fill('Daily Temperatures');

  await composer.fill('Can you give me a hint?');
  await composer.press('Shift+Enter');
  await page.keyboard.insertText('Start small.');
  assert.equal(await composer.inputValue(), 'Can you give me a hint?\nStart small.');
  await composer.press('Enter');
  const firstMessage = log.getByText('Can you give me a hint? Start small.', { exact: true });
  await firstMessage.waitFor();
  assert.equal(await composer.inputValue(), '');

  const nav = page.getByRole('navigation', {name: 'Dashboard'});
  for (const view of ['Plan', 'Profile', 'Problems']) {
    await nav.getByRole('button', {name: view, exact: true}).click();
    assert.ok(await firstMessage.isVisible());
    assert.ok(await composer.isVisible());
  }
  assert.equal(await search.inputValue(), 'Daily Temperatures');
  const rows = page.locator('.ldb-problem');
  assert.equal(await rows.count(), 1);
  await rows.click();
  await page.getByRole('button', {name: 'Open dashboard'}).waitFor();
  assert.ok(await firstMessage.isVisible());
  await composer.fill('What should I track?');
  await page.getByRole('button', { name: 'Send message' }).click();
  const secondMessage = log.getByText('What should I track?', { exact: true });
  await secondMessage.waitFor();
  await page.getByRole('button', { name: 'Open dashboard' }).click();
  await page.reload();
  await firstMessage.waitFor();
  await secondMessage.waitFor();
});

test('Dheeth chat can be dragged and resized, and restores its geometry on reload', async () => {
  await openDashboard();
  const composer = page.getByRole('textbox', {name: 'Message Dheeth'});
  await composer.fill('Hello!');
  await composer.press('Enter');
  const panel = page.locator('.dheeth-chat');
  const grip = panel.locator('.dheeth-grip');
  await grip.waitFor();

  async function drag(control, dx, dy) {
    const {x, y, width, height} = await control.boundingBox();
    const cx = x + width / 2, cy = y + height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx, cy + dy, {steps: 5});
    await page.mouse.up();
  }

  const initial = await panel.boundingBox();
  await drag(panel.locator('.dheeth-handle'), -100, -100);
  const moved = await panel.boundingBox();
  assert.ok(moved.x < initial.x && moved.y < initial.y, 'the panel moves with the handle');
  await drag(grip, 48, 48);
  const resized = await panel.boundingBox();
  assert.ok(resized.width > moved.width && resized.height > moved.height, 'the grip resizes both axes');

  await page.reload();
  await grip.waitFor();
  assert.deepEqual(await panel.boundingBox(), resized);
  const viewport = page.viewportSize();
  try {
    await page.setViewportSize({width: 320, height: 568});
    await page.waitForFunction(() => {
      const box = document.querySelector('.dheeth-chat').getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight;
    });
  } finally {
    await page.setViewportSize(viewport);
  }
});

test('visiting Profile and returning preserves the selected topic and live search', async () => {
  await openDashboard();
  const topics = page.getByRole('group', {name: 'Topics'});
  await page.getByRole('button', {name: 'Topics', exact: true}).click();
  await topics.getByRole('button', {name: 'Stacks', exact: true}).click();
  const search = page.getByRole('searchbox');
  await search.fill('Daily Temperatures');

  const nav = page.getByRole('navigation');
  await nav.getByRole('button', {name: 'Profile', exact: true}).click();
  await page.getByRole('heading', {name: 'Your progress', exact: true}).waitFor();
  await page.getByRole('heading', {name: 'Accepted submissions', exact: true}).waitFor();
  assert.equal(await search.isVisible(), false);
  assert.equal(await page.locator('.ldb-streak').innerText(), '0 days');
  assert.equal(await page.locator('.ldb-attempt-count').innerText(), '0');

  await nav.getByRole('button', {name: 'Problems', exact: true}).click();
  await page.getByRole('heading', {name: 'Problem List', exact: true}).waitFor();
  assert.ok(await page.getByRole('button', {name: 'Remove Stacks', exact: true}).isVisible());
  assert.equal(await page.locator('.filter-token').count(), 1);
  assert.equal(await search.inputValue(), 'Daily Temperatures');
  const rows = page.locator('.ldb-problem');
  assert.equal(await rows.count(), 1);
  assert.match(await rows.innerText(), /Daily Temperatures/);
});

test('heatmap counts only accepted answers on their local day, including repeat submissions', async () => {
  const history = [
    attempt('2026-11-30T19:00:00Z','two-sum',true), // December 1 in Kolkata
    attempt('2026-12-01T00:10:00+05:30','two-sum',true),
    attempt('2026-12-01T00:12:00+05:30'),
    attempt('2026-11-30T18:29:59Z'),
  ];
  for (const [day, count] of [[29,1],[28,4],[27,7]]) {
    for (let i=0; i<count; i++) history.push(attempt('2026-11-'+day+'T12:00:00+05:30','two-sum',true));
  }
  await openProfile(history);
  const day = (date, count) => page.getByRole('button', {name: date + ', 2026 · ' + count + ' accepted submission' + (count === 1 ? '' : 's'), exact:true});
  const cells = [day('November 30',0), day('November 29',1), day('December 1',2), day('November 28',4), day('November 27',7)];
  const colors = new Set();
  for (const [level,cell] of cells.entries()) {
    assert.equal(await cell.getAttribute('data-level'), String(level));
    colors.add(await cell.evaluate(el=>getComputedStyle(el).backgroundColor));
  }
  assert.equal(colors.size,5);
  assert.equal(await page.locator('.ldb-heat-summary').innerText(),'14 accepted · 4 active days');
  await page.getByText(`1 of ${problems.length} completed`, {exact: true}).waitFor();
  assert.equal(await page.locator('.ldb-streak').innerText(),'5 days');
  assert.equal(await page.locator('.ldb-attempt-count').innerText(),String(history.length));
  assert.equal(await cells[2].getAttribute('aria-current'),'date');
  await cells[2].focus();
  await page.keyboard.press('ArrowUp');
  assert.equal(await cells[0].evaluate(el=>el===document.activeElement),true);
});

test('activity period includes earlier years, leap day, and omits future calendar dates', async () => {
  await openProfile([
    attempt('2024-02-29T09:00:00+05:30','two-sum',true),
    attempt('2026-11-29T09:00:00+05:30'), attempt('2026-11-30T23:59:59+05:30'),
    attempt('2026-12-01T00:00:00+05:30'),
  ]);
  assert.equal(await page.locator('.ldb-streak').innerText(),'3 days');
  const cells = page.locator('.ldb-heat-days button');
  assert.equal(await cells.count(),365);
  await page.getByLabel('Activity period').selectOption('2024');
  assert.equal(await cells.count(),366);
  await page.getByRole('button',{name:'February 29, 2024 · 1 accepted submission', exact:true}).waitFor();
  assert.equal(await page.locator('.ldb-heat-summary').innerText(),'1 accepted · 1 active day');
  await page.getByLabel('Activity period').selectOption('2026');
  assert.equal(await cells.count(),335);
  assert.equal(await cells.last().getAttribute('aria-current'),'date');
});

test('yesterday keeps a streak active, while a missed local day breaks it', async () => {
  await openProfile([attempt('2026-11-29T23:10:00+05:30'), attempt('2026-11-30T00:01:00+05:30')]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '2 days');
  await openProfile([attempt('2026-11-28T08:00:00+05:30'), attempt('2026-11-29T23:59:00+05:30')]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '0 days');
  await openProfile([attempt('2026-11-29T23:59:00+05:30'), attempt(today)]);
  assert.equal(await page.locator('.ldb-streak').innerText(), '1 day');
});

test('topic and difficulty selections combine with a title or problem number', async () => {
  await openDashboard();
  const rows = page.locator('.ldb-problem');
  const topics = page.getByRole('group', {name: 'Topics'});
  const difficulty = page.getByRole('group', {name: 'Difficulty'});
  const search = page.getByRole('searchbox', {name: 'Search problems'});
  assert.equal(await page.getByRole('button', {name: 'Submit', exact: true}).count(), 0);
  await page.getByRole('button', {name: 'Topics', exact: true}).click();
  for (const name of ['Stacks', 'Arrays']) await topics.getByRole('button', {name, exact: true}).click();
  await page.getByRole('button', {name: 'Difficulty', exact: true}).click();
  for (const name of ['Easy', 'Medium']) await difficulty.getByRole('button', {name, exact: true}).click();
  const expected = problems.filter(p => ['Stacks', 'Arrays'].includes(p.category) && ['Easy', 'Medium'].includes(p.difficulty));
  assert.deepEqual(await rows.locator('b').allTextContents(), expected.map(p => p.number + '. ' + p.title));

  await page.getByRole('button', {name: 'Remove Arrays', exact: true}).click();
  const stacks = expected.filter(p => p.category === 'Stacks');
  assert.equal(await rows.count(), stacks.length);
  await search.fill('  daily TEMPERAtures  ');
  assert.equal(await rows.count(), 1);
  assert.match(await rows.innerText(), /Daily Temperatures/);
  await search.press('Enter');
  assert.equal(await search.inputValue(), '  daily TEMPERAtures  ');
  assert.deepEqual(await page.locator('.filter-token').allTextContents(), ['Stacks', 'Easy', 'Medium']);
  await search.fill('704');
  assert.equal(await rows.count(), 0);
  await page.getByText('No matching problems.', {exact: true}).waitFor();
  await search.fill('');
  assert.equal(await rows.count(), stacks.length);
  await page.getByRole('button', {name: 'Clear filters'}).click();
  assert.equal(await rows.count(), problems.length);
  await search.fill('704');
  assert.match(await rows.innerText(), /Binary Search/);
  assert.equal(await page.locator('.filter-token').count(), 0);
  await search.press('Backspace');
  assert.ok(await rows.count() > 1);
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
  await page.getByRole('button', {name: 'Status', exact: true}).click();
  await status.getByRole('button', {name: 'Solved', exact: true}).click();
  await status.getByRole('button', {name: 'Attempted', exact: true}).click();
  assert.equal(await rows.count(), 2);
  const solved = rows.filter({hasText: 'Two Sum'});
  assert.equal(await solved.getAttribute('aria-description'), 'Solved');
  const attempted = rows.filter({hasText: 'Valid Parentheses'});
  assert.equal(await attempted.getAttribute('aria-description'), 'Attempted');
  await page.getByRole('button', {name: 'Clear filters'}).click();
  await page.getByRole('button', {name: 'Status', exact: true}).click();
  await status.getByRole('button', {name: 'Todo', exact: true}).click();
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

test('questions can be planned and removed independently for each local date', async () => {
  await openDashboard([attempt(today, 'two-sum', true)]);
  const plan = page.getByRole('navigation').getByRole('button', { name: 'Plan', exact: true });
  const button = name => page.getByRole('button', { name, exact: true });
  const day = date => page.locator('button[data-date="' + date + '"]');
  const picker = button('Add questions');
  const search = page.getByRole('searchbox', { name: 'Search questions' });
  async function add(query, title) {
    if (await picker.getAttribute('aria-expanded') !== 'true') await picker.click();
    await search.fill(query);
    await button(title + ' Add').click();
  }

  await plan.click();
  // The UTC date is still November 30 when December 1 begins in Kolkata.
  assert.equal(await page.getByLabel('Choose date').inputValue(), '2026-12-01');
  assert.equal(await day('2026-12-01').getAttribute('aria-current'), 'date');
  await add('1', '1. Two Sum');
  assert.ok(await button('1. Two Sum Added').isDisabled());
  await add('daily temper', '739. Daily Temperatures');
  await page.getByText('1 of 2 solved', { exact: true }).waitFor();

  await day('2026-12-02').click();
  assert.equal(await button('Open 1. Two Sum Easy').count(), 0);
  await add('two sum', '1. Two Sum');
  await page.getByText('0 of 1 solved', { exact: true }).waitFor();
  await page.reload();
  await plan.click();
  await day('2026-12-02').click();
  await button('Remove 1. Two Sum').click();
  assert.equal(await button('Open 1. Two Sum Easy').count(), 0);
  await day('2026-12-01').click();
  assert.ok(await button('Open 1. Two Sum Easy').isVisible());
  assert.ok(await button('Open 739. Daily Temperatures Medium').isVisible());

  const date = page.getByLabel('Choose date');
  await date.fill('2027-01-03');
  await add('704', '704. Binary Search');
  await button('Open 704. Binary Search Easy').click();
  await page.getByRole('heading', { name: '704. Binary Search', exact: true }).waitFor();
  await page.locator('#library').click();
  assert.equal(await plan.getAttribute('aria-current'), 'page');
  assert.equal(await date.inputValue(), '2027-01-03');
  assert.ok(await button('Open 704. Binary Search Easy').isVisible());
  await button('Previous week').click();
  assert.equal(await date.inputValue(), '2026-12-27');
  await button('Next week').click();
  assert.equal(await date.inputValue(), '2027-01-03');
  await button('Today').click();
  assert.equal(await date.inputValue(), '2026-12-01');
});

test('the week and question picker fit on a narrow phone', async () => {
  const desktopSize = page.viewportSize();
  try {
    await page.setViewportSize({ width: 320, height: 568 });
    await openDashboard();
    await page.getByRole('navigation').getByRole('button', { name: 'Plan' }).click();
    await page.getByRole('button', { name: 'Add questions', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Search questions' }).fill('739');
    await page.getByRole('button', { name: '739. Daily Temperatures Add', exact: true }).click();
    const widths = await page.locator('.ldb').evaluate(el => [el.scrollWidth, el.clientWidth]);
    assert.deepEqual(widths, [320, 320]);
    assert.ok(await page.getByRole('button', { name: 'Open 739. Daily Temperatures' }).isVisible());
  } finally {
    await page.setViewportSize(desktopSize);
  }
});
