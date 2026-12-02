import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';

const lines = ['first = 1', 'second = 2', 'third = 3'];
const code = lines.join('\n');
let server;
let browser;

before(async () => {
  server = await createServer({server: {host: '127.0.0.1', port: 0, strictPort: false}, logLevel: 'error'});
  await server.listen();
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'});
});
after(async () => {
  try { await browser?.close(); } finally { await server?.close(); }
});

async function openEditor(t) {
  const context = await browser.newContext({permissions: ['clipboard-read', 'clipboard-write']});
  t.after(() => context.close());
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port);
  await page.getByRole('button', {name: /^1\. Two Sum\b/}).click();
  const editor = page.getByRole('textbox', {name: 'Python solution'});
  await editor.fill(code);
  return {editor, page};
}

async function assertCopies(page, text, action) {
  await page.evaluate(() => navigator.clipboard.writeText('selection test'));
  await action();
  await page.waitForFunction(expected => navigator.clipboard.readText().then(actual => actual === expected), text, {timeout: 3000});
}

test('Select All and Copy include the final character in plain editing and Vim Normal, Insert and Visual Line modes', async t => {
  const {editor, page} = await openEditor(t);
  for (const mode of ['plain', 'normal', 'insert', 'visual line']) {
    if (mode === 'normal') {
      await page.locator('#vim-toggle').click();
      await page.locator('.cm-vim-panel').getByText(/NORMAL/).waitFor();
    }
    if (mode === 'insert') {
      await editor.press('Escape');
      await editor.press('i');
    }
    if (mode === 'visual line') {
      await editor.press('Escape');
      await editor.press('Shift+V');
    }
    await editor.press('ControlOrMeta+a');
    await assertCopies(page, code, () => editor.press('ControlOrMeta+c'));
    const finalLine = page.locator('.cm-line').filter({hasText: lines.at(-1)});
    const highlighted = await finalLine.evaluate(el => {
      const color = getComputedStyle(el).backgroundColor;
      return color === 'rgba(0, 0, 0, 0)' || el.matches('.cm-vim-visual-line .cm-vim-selected-line') && color === 'rgb(215, 212, 240)';
    });
    assert.ok(highlighted, 'The active line should remain highlighted after Select All');
  }
});

test('Visual Line highlights the current line and copies or yanks complete lines', async t => {
  const {editor, page} = await openEditor(t);
  await page.locator('#vim-toggle').click();
  await page.locator('.cm-vim-panel').getByText(/NORMAL/).waitFor();
  await editor.press('g');
  await editor.press('g');
  await editor.press('j');
  await editor.press('Shift+V');
  await page.locator('.cm-vim-panel').getByText(/VISUAL LINE/i).waitFor();
  const line = page.locator('.cm-line').filter({hasText: lines[1]});
  await page.waitForFunction(() => document.querySelector('.cm-vim-visual-line .cm-vim-selected-line'));
  const normalBackground = await page.locator('.cm-line').first().evaluate(el => getComputedStyle(el).backgroundColor);
  const selectedBackground = await line.evaluate(el => getComputedStyle(el).backgroundColor);
  assert.notEqual(selectedBackground, normalBackground, 'Visual Line should visibly highlight the full row');
  assert.notEqual(selectedBackground, 'rgba(0, 0, 0, 0)');
  await assertCopies(page, lines[1] + '\n', () => editor.press('ControlOrMeta+c'));
  await editor.press('j');
  await assertCopies(page, lines.slice(1).join('\n') + '\n', () => editor.press('y'));
});

test('dragging over part of a code line copies exactly the selected text', async t => {
  const {editor, page} = await openEditor(t);
  for (const vim of [false, true]) {
    if (vim) {
      await page.locator('#vim-toggle').click();
      await page.locator('.cm-vim-panel').getByText(/NORMAL/).waitFor();
    }
    const bounds = await page.locator('.cm-line').nth(1).evaluate(line => {
      const word = line.firstChild.firstChild ?? line.firstChild;
      const range = document.createRange();
      range.setStart(word, 0);
      range.setEnd(word, 'second'.length);
      const r = range.getBoundingClientRect();
      return {start: r.left, end: r.right, y: (r.top + r.bottom) / 2};
    });
    await page.mouse.move(bounds.start + 0.2, bounds.y);
    await page.mouse.down();
    await page.mouse.move(bounds.end - 0.2, bounds.y, {steps: 10});
    await page.mouse.up();
    await assertCopies(page, 'second', () => editor.press('ControlOrMeta+c'));
  }
});

test('Python suggestions dismiss on outside presses and accept a clicked option', async t => {
  const {editor, page} = await openEditor(t);
  const menu = page.locator('.cm-tooltip-autocomplete');
  async function suggestions() {
    await editor.fill('');
    await editor.pressSequentially('pri');
    await menu.waitFor();
  }

  await suggestions();
  const caret = await editor.evaluate(el => {
    const rect = el.ownerDocument.getSelection().getRangeAt(0).getBoundingClientRect();
    return {x: rect.left, y: rect.top + rect.height / 2};
  });
  await page.mouse.click(caret.x, caret.y);
  await menu.waitFor({state: 'hidden'});

  await suggestions();
  await page.locator('#column-resize').click();
  await menu.waitFor({state: 'hidden'});

  await suggestions();
  await menu.getByRole('option', {name: 'print', exact: true}).click();
  assert.equal(await editor.innerText(), 'print');
});
