import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

let browser, server, origin;
before(async () => {
  server = await createServer({
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    cacheDir: 'node_modules/.vite-workspace-tests',
    logLevel: 'error',
  });
  await server.listen();
  origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
});
after(async () => {
  try { await browser?.close(); } finally { await server?.close(); }
});

async function openProblem(viewport, touch) {
  const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch });
  await page.goto(origin);
  await page.getByRole('button', { name: /^1\. Two Sum\b/ }).click();
  await page.getByRole('heading', { name: '1. Two Sum', exact: true }).waitFor();
  return page;
}

test('Submit stays centered and toolbar controls remain separate at each layout breakpoint', async () => {
  const page = await openProblem({width: 1440, height: 900}, false);
  try {
    for (const width of [1440, 1024, 851, 850, 768, 736, 735, 531, 390, 380, 360, 320]) {
      await page.setViewportSize({width, height: 800});
      if (width <= 850) await page.getByRole('tabpanel', {name: 'Problem'}).waitFor();
      const controls = await page.locator('.topbar button:visible, .topbar .progress:visible').evaluateAll(nodes =>
        nodes.map(el => ({name: el.id || el.className, ...el.getBoundingClientRect().toJSON()})));
      const submit = controls.find(el => el.name === 'submit');
      const run = controls.find(el => el.name === 'run');
      assert.equal(submit.left - run.right, 8, 'Run before Submit at ' + width);
      assert.equal(run.top, submit.top, 'Run and Submit share a row at ' + width);
      assert.ok(Math.abs(submit.x + submit.width / 2 - width / 2) <= 1, 'Submit center at ' + width);
      for (const [index, control] of controls.entries()) {
        assert.ok(control.left >= 0 && control.right <= width, control.name + ' fits at ' + width);
        for (const other of controls.slice(index + 1)) {
          const overlap = control.left < other.right && other.left < control.right
            && control.top < other.bottom && other.top < control.bottom;
          assert.ok(!overlap, control.name + ' overlaps ' + other.name + ' at ' + width);
        }
      }
    }
    await page.locator('#run').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'submit');
  } finally { await page.close(); }
});

test('submission errors navigate to the failing code line and preserve a changed draft', async () => {
  const page = await openProblem({width: 390, height: 844}, true);
  const codeTab = page.getByRole('tab', {name: 'Code', exact: true});
  const testsTab = page.getByRole('tab', {name: 'Tests', exact: true});
  const editor = page.getByRole('textbox', {name: 'Python solution'});
  try {
    await codeTab.click();
    for (const {verdict, code, line} of [
      {verdict: 'Syntax Error', code: '\nclass Solution(:', line: 2},
      {verdict: 'Runtime Error', code: 'class Solution:\n    def twoSum(self, nums, target):\n        def pick():\n            return 1 // 0\n        return pick()', line: 4},
    ]) {
      await editor.fill(code);
      await page.getByRole('button', {name: 'Submit', exact: true}).click();
      await page.locator('.summary').getByText(verdict, {exact: true}).waitFor();
      await page.getByRole('button', {name: 'Go to line ' + line, exact: true}).click();
      assert.equal(await codeTab.getAttribute('aria-selected'), 'true');
      assert.ok(await editor.evaluate(el => document.activeElement === el));
      assert.equal(await page.locator('#cursor').innerText(), 'Ln ' + line + ', Col 1');
    }

    await editor.fill('# revised draft');
    const revised = await editor.innerText();
    await testsTab.click();
    await page.getByRole('button', {name: 'Go to line 4', exact: true}).click();
    const submitted = page.locator('.data-row').filter({hasText: 'Submitted line 4'});
    assert.equal((await submitted.locator('pre').textContent()).trim(), 'return 1 // 0');
    assert.equal(await testsTab.getAttribute('aria-selected'), 'true');
    await codeTab.click();
    assert.equal(await editor.innerText(), revised);
  } finally { await page.close(); }
});

test('phone, landscape and zoom-equivalent widths keep all three workspace panes usable', async () => {
  const page = await openProblem({width: 390, height: 844}, true);
  try {
    assert.ok(await page.getByRole('button', {name: 'Run', exact: true}).isVisible());
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [932, 430], [320, 225]]) {
      await page.setViewportSize({width, height});
      for (const name of ['Problem', 'Code', 'Tests']) {
        const tab = page.getByRole('tab', {name, exact: true});
        await tab.tap();
        assert.equal(await tab.getAttribute('aria-selected'), 'true');
        await page.getByRole('tabpanel', {name, exact: true}).waitFor();
        assert.equal(await page.getByRole('tabpanel').count(), 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, width + 'px ' + name);
      }
      for (const id of ['library','prev','next','submit','run']) {
        const box = await page.locator('#' + id).boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44 && box.x >= 0 && box.x + box.width <= width, id + ' at ' + width);
      }
      const clock = page.getByRole('button', {name: /Practice timer/});
      await clock.tap();
      const popup = await page.locator('.pc-panel').boundingBox();
      assert.ok(popup.x >= 0 && popup.x + popup.width <= width && popup.y + popup.height <= height, 'timer at ' + width);
      await page.keyboard.press('Escape');
      assert.equal(await clock.evaluate(button => button === document.activeElement), true);
    }
  } finally { await page.close(); }
});

test('the legacy clock follows its saved problem and each problem keeps its own paused time', async () => {
  const page = await browser.newPage();
  const start = Date.UTC(2026, 11, 7, 10);
  const at = seconds => page.clock.setFixedTime(new Date(start + seconds * 1000));
  const timer = page.locator('.pc-trigger span');
  const twoSum = page.getByRole('button', {name: /^1\. Two Sum\b/});
  const brackets = page.getByRole('button', {name: /^20\. Valid Parentheses\b/});
  try {
    await page.goto(origin);
    await page.evaluate(start => {
      localStorage.setItem('practice-room:active', 'two-sum');
      localStorage.setItem('practice-room:clock-v1', JSON.stringify({
        mode: 'countdown', duration: 120000, elapsed: 5000, started: start,
      }));
    }, start);
    await page.reload();
    await at(10);
    await brackets.click();
    assert.equal(await timer.innerText(), '00:00');
    assert.equal(await page.evaluate(() => localStorage.getItem('practice-room:clock-v1')), null);
    await page.locator('.pc-trigger').click();
    await page.getByRole('button', {name:'Start', exact:true}).click();
    await at(17);
    await page.locator('#library').click();
    await at(55);
    await twoSum.click();
    assert.equal(await timer.innerText(), '01:45');
    await page.locator('.pc-trigger').click();
    await page.getByRole('button', {name:'Resume', exact:true}).click();
    await at(59);
    await page.locator('#submit').click();
    assert.equal(await timer.innerText(), '01:41');
    await page.waitForFunction(() => !document.querySelector('#library').disabled);
    await at(100);
    await page.reload();
    await twoSum.click();
    assert.equal(await timer.innerText(), '01:41');
    await page.locator('.pc-trigger').click();
    assert.ok(await page.getByRole('button', {name:'Resume', exact:true}).isVisible());
    await page.locator('#library').click();
    await brackets.click();
    assert.equal(await timer.innerText(), '00:07');
  } finally { await page.close(); }
});

test('compact workspace supports keyboard navigation, editor escape and testcase correction', async () => {
  const page = await openProblem({width: 375, height: 667}, true);
  try {
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
    const problemTab = page.getByRole('tab', {name:'Problem', exact:true});
    await problemTab.focus();
    await page.keyboard.press('ArrowRight');
    const code = page.getByRole('textbox', {name:'Python solution'});
    const assertEditorFocus = async () => {
      const outlines = await code.evaluate(field => {
        if (document.activeElement !== field) throw new Error('Expected keyboard focus in the editor');
        return [field, field.closest('.cm-editor')].map(el => getComputedStyle(el).outlineStyle);
      });
      assert.deepEqual(outlines, ['none', 'none'], 'Focusing the editor should not draw a box around its text or frame');
    };
    await code.waitFor();
    await page.locator('#vim-toggle:enabled').focus();
    await page.keyboard.press('Tab');
    await assertEditorFocus();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    assert.equal(await code.evaluate(field => document.activeElement === field), false);
    await page.locator('#vim-toggle').click();
    await page.locator('.cm-vim-panel').waitFor();
    await code.click();
    await assertEditorFocus();
    await page.keyboard.press('i');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    assert.equal(await code.evaluate(field => document.activeElement === field), false);
    await page.locator('#vim-toggle').click();

    await page.getByRole('tab', {name:'Tests', exact:true}).click();
    await page.getByRole('button', {name:'Add testcase'}).click();
    await page.locator('textarea[name=target]').fill('xyz');
    await page.getByRole('button', {name:'Run', exact:true}).click();
    await page.getByText('Invalid Testcase', {exact:true}).waitFor();
    await page.getByRole('button', {name:'Edit testcase'}).click();
    assert.equal(await page.evaluate(() => document.activeElement.name), 'target');
    const invalid = page.getByRole('textbox', {name:'target ='});
    assert.equal(await invalid.getAttribute('aria-invalid'), 'true');
    await invalid.fill('9');
    assert.equal(await invalid.getAttribute('aria-invalid'), null);
    await page.getByRole('button', {name:'Remove Case 4',exact:true}).click();
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-pressed')), 'true');

    await page.getByRole('tab', {name:'Code',exact:true}).click();
    await code.focus();
    await page.keyboard.press('Control+Enter');
    await page.getByRole('tabpanel', {name:'Tests',exact:true}).waitFor();
    await page.locator('#run:enabled').waitFor();
    await page.locator('.summary').waitFor();
    await page.getByRole('tab', {name:'Code',exact:true}).click();
    await code.focus();
    await page.keyboard.press('Control+Shift+Enter');
    await page.getByRole('tabpanel', {name:'Tests',exact:true}).waitFor();
    await page.locator('.summary').waitFor();
    assert.match(await page.locator('#judge-announcement').textContent(), /testcases passed/);
  } finally { await page.close(); }
});

test('desktop splits remain keyboard-resizable and resizing a focused editor preserves the pane', async () => {
  const page = await openProblem({width: 1280, height: 800}, false);
  try {
    assert.equal(await page.getByRole('tabpanel').count(), 0);
    const handle = page.getByRole('separator', {name:'Problem panel width'});
    await handle.focus();
    await page.keyboard.press('End');
    assert.equal(await handle.getAttribute('aria-valuenow'), '70');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await handle.getAttribute('aria-valuenow'), '68');
    const code = page.getByRole('textbox', {name:'Python solution'});
    await code.focus();
    await page.setViewportSize({width: 640, height: 400});
    await page.getByRole('tabpanel', {name:'Code',exact:true}).waitFor();
    assert.equal(await code.evaluate(field => field === document.activeElement), true);
    await page.getByRole('tab', {name:'Tests', exact:true}).click();
    await page.setViewportSize({width: 1280, height: 800});
    await page.getByRole('separator', {name:'Code panel height'}).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'cases-tab');
  } finally { await page.close(); }
});

test('offline statements preserve example formatting and render only local diagram data', async () => {
  const page = await browser.newPage();
  try {
    await page.goto(origin);
    const result = await page.evaluate(async () => {
      const {renderSavedStatement} = await import('/src/workspace/source-statement.js');
      const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      const statement = renderSavedStatement([
        {tag: 'p', children: ['Split ', {tag: 'code', children: ['nums']}, ' into ', {tag: 'strong', children: ['two']}, ' groups.']},
        {tag: 'pre', children: ['Input: [1, 2]\n', {tag: 'strong', children: ['Output:']}, ' 2']},
        {tag: 'img', image: pixel, alt: 'A pixel', onerror: 'throw Error()'},
        {tag: 'img', image: 'https://example.invalid/image', alt: 'Diagram description'},
        {tag: 'script', children: ['ignore']},
        {tag: 'iframe', children: ['ignore']},
        {tag: 'a', href: 'javascript:undefined', children: ['anchor text']},
        '<img onerror=undefined>',
      ]);
      document.body.append(statement);
      return {
        intro: statement.querySelector('p').textContent,
        example: statement.querySelector('pre').textContent,
        bold: statement.querySelectorAll('strong').length,
        images: [...statement.querySelectorAll('img')].map(image => [image.alt, image.src === pixel]),
        fallback: statement.textContent.includes('Diagram descriptionanchor text<img onerror=undefined>'),
        unsafe: !!statement.querySelector('script, iframe, a, [onerror]') || statement.textContent.includes('ignore'),
      };
    });
    assert.deepEqual(result, {intro: 'Split nums into two groups.', example: 'Input: [1, 2]\nOutput: 2', bold: 2,
      images: [['A pixel', true]], fallback: true, unsafe: false});
  } finally { await page.close(); }
});

for (const touch of [false, true]) {
  test((touch ? 'tap' : 'click') + ' outside dismisses chips and timer while inside controls still work', async () => {
    const page = await openProblem(touch ? {width: 390, height: 844} : {width: 1280, height: 800}, touch);
    page.setDefaultTimeout(5000);
    const activate = locator => touch ? locator.tap() : locator.click();
    try {
      const hint = page.locator('.problem-disclosure').filter({has: page.getByText('Hint', {exact: true})});
      const topics = page.locator('.problem-disclosure').filter({has: page.getByText('Topics', {exact: true})});
      const clock = page.getByRole('button', {name: /Practice timer/});
      const heading = page.locator('#problem h1');
      await activate(hint.locator('summary'));
      await activate(hint.locator('.chip-content'));
      assert.ok(await hint.locator('.chip-content').isVisible());
      await activate(heading);
      assert.equal(await hint.locator('.chip-content').isVisible(), false);

      await activate(hint.locator('summary'));
      await activate(topics.locator('summary'));
      assert.equal(await hint.locator('.chip-content').isVisible(), false);
      assert.ok(await topics.locator('.chip-content').isVisible());

      await activate(clock);
      assert.equal(await topics.locator('.chip-content').isVisible(), false);
      await activate(page.getByRole('button', {name: 'Countdown', exact: true}));
      assert.ok(await page.getByRole('spinbutton', {name: 'Minutes'}).isVisible());
      await activate(page.getByRole('button', {name: 'Next problem', exact: true}));
      assert.equal(await clock.getAttribute('aria-expanded'), 'false');

      await hint.locator('summary').focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      assert.equal(await hint.locator('.chip-content').isVisible(), false);
      assert.ok(await hint.locator('summary').evaluate(el => el === document.activeElement));
    } finally { await page.close(); }
  });
}
