// Exercise the production site with mobile layout, touch input and real Python in both browser engines.
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { createRequire } from 'node:module';
import { chromium, webkit } from 'playwright-core';
import { preview } from 'vite';
import { problems } from '../src/problems.js';

const require = createRequire(import.meta.url);
const twoSum = problems.find(p => p.number === 1);
let server, origin;
before(async () => {
  server = await preview({ preview: {host: '127.0.0.1', port: 0}, logLevel: 'error' });
  origin = 'http://127.0.0.1:' + server.httpServer.address().port;
});
after(() => server?.close());

async function audit(page) {
  await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
  const findings = await page.evaluate(async () => {
    const {violations} = await axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']});
    return violations.map(v => [v.id, v.nodes.slice(0, 2).map(n => [n.target, n.failureSummary])]);
  });
  assert.deepEqual(findings, []);
}

for (const [engine, type] of Object.entries({chromium, webkit})) {
  test(engine + ' phone dashboard, Python submission and saved activity', {timeout: 180000}, async () => {
    const options = engine === 'webkit' ? {} : process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'};
    const browser = await type.launch(options);
    try {
      const page = await browser.newPage({viewport: {width: 320, height: 568}, isMobile: true, hasTouch: true, deviceScaleFactor: 2});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(origin);
      await page.getByRole('heading', {name: 'Problem List'}).waitFor();
      for (const width of [320, 360, 375, 390, 412, 430, 480, 650, 768, 932]) {
        const height = width > 650 ? 390 : Math.round(width * 1.9);
        await page.setViewportSize({width, height});
        const bounds = await page.locator('.ldb').evaluate(el => [el.scrollWidth, el.clientWidth]);
        assert.ok(bounds[0] <= width && bounds[0] === bounds[1], engine + ' library overflows at ' + width + ': ' + bounds);
      }
      await page.setViewportSize({width: 390, height: 844});
      await page.getByRole('button', {name: 'Topics', exact: true}).tap();
      await page.getByRole('group', {name: 'Topics'}).getByRole('button', {name: 'Arrays', exact: true}).tap();
      await page.getByRole('searchbox').fill('Two Sum');
      await audit(page);
      await page.getByRole('button', {name: /^1\. Two Sum\b/}).tap();
      await page.getByRole('tab', {name: 'Code', exact: true}).tap();
      await page.locator('.cm-content').fill(twoSum.solution.trimEnd());
      await page.getByRole('button', {name: 'Submit', exact: true}).tap();
      const summary = page.locator('.summary');
      await summary.getByText('Accepted', {exact: true}).waitFor();
      const total = twoSum.examples.length + twoSum.tests.length;
      await summary.getByText(new RegExp(total + ' / ' + total)).waitFor();
      await audit(page);
      await page.reload();
      await page.getByRole('button', { name: /^1\. Two Sum\b/ }).and(page.locator('[aria-description="Solved"]')).waitFor();
      await page.getByRole('button', {name: 'Status', exact: true}).tap();
      await page.getByRole('group', {name: 'Status'}).getByRole('button', {name: 'Solved', exact: true}).tap();
      await page.locator('.ldb-problem[aria-description="Todo"]').first().waitFor({state: 'detached'});
      assert.equal(await page.locator('.ldb-problem').count(), 1);
      assert.match(await page.locator('.ldb-problem').innerText(), /Two Sum/);
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  });
}
