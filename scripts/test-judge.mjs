import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { problems } from '../src/problems.js';

let server, browser, page;

before(async () => {
  server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
  await server.listen();
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
  page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    await server?.close();
  }
});

async function run(problem, code, cases = [problem.examples[0]]) {
  return page.evaluate(async (submission) => {
    const { judge } = await import('/src/runner.js');
    return judge(submission);
  }, { problem, code, cases });
}

for (const problem of problems) {
  test(`${problem.title} reference solution passes every case`, async () => {
    const cases = [...problem.examples, ...problem.tests];
    assert.ok(problem.solution, 'Missing reference submission');
    const { results, error } = await run(problem, problem.solution, cases);
    assert.ifError(error);
    assert.equal(results.length, cases.length);
    for (const result of results) assert.equal(result.passed, true, JSON.stringify(result));
  });
}

const twoSum = problems.find((problem) => problem.id === 'two-sum');
const brackets = problems.find((problem) => problem.id === 'valid-parentheses');

test('Two Sum accepts either index order and rejects a repeated index', async () => {
  const repeatedValues = [{ input: [[3, 3], 6], expected: [0, 1] }];
  for (const [indices, passed] of [['[1, 0]', true], ['[0, 0]', false]]) {
    const code = `class Solution:\n    def twoSum(self, nums, target):\n        return ${indices}`;
    const { results, error } = await run(twoSum, code, repeatedValues);
    assert.ifError(error);
    assert.equal(results[0].passed, passed);
  }
});

test('a boolean answer cannot be replaced by its integer equivalent', async () => {
  const code = 'class Solution:\n    def isValid(self, s):\n        return 1';
  const { results } = await run(brackets, code, [{ input: ['()'], expected: true }]);
  assert.equal(results[0].passed, false);
  assert.equal(results[0].actual, 1);
});

test('syntax errors identify the submission file', async () => {
  const { results } = await run(twoSum, 'class Solution(:');
  assert.equal(results[0].passed, false);
  assert.match(results[0].error, /SyntaxError/);
  assert.match(results[0].error, /solution.py/);
});

test('a timeout terminates an infinite loop and another submission can run', async () => {
  const loop = 'class Solution:\n    def isValid(self, s):\n        while True: pass';
  const timeout = await run(brackets, loop);
  assert.match(timeout.error, /time limit exceeded/i);
  assert.equal(timeout.results[0].passed, false);

  const code = 'class Solution:\n    def isValid(self, s):\n        print(s)\n        return True';
  const { results, error } = await run(brackets, code, [{ input: ['()'], expected: true }]);
  assert.ifError(error);
  assert.equal(results[0].passed, true);
  assert.equal(results[0].output, '()\n');
});
