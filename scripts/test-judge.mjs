import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { problems } from '../src/problems.js';

let server, browser, page;

before(async () => {
  server = await createServer({
    server: { host: '127.0.0.1', port: 0, hmr: false },
    optimizeDeps: { noDiscovery: true },
    logLevel: 'error',
  });
  await server.listen();
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
  page = await browser.newPage();
  await page.route('**/judge-test', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/judge-test`);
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
  }, { problem: { method: problem.method, checker: problem.checker }, code, cases });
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

const binarySearch = problems.find((problem) => problem.id === 'binary-search');

// These oracles deliberately use different algorithms from the reference submissions.
function pairsSummingTo(nums, target) {
  const pairs = [];
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) pairs.push([i, j]);
    }
  }
  return pairs;
}

function removesAllBrackets(input) {
  let prior;
  do {
    prior = input;
    input = input.replace(/\(\)|\[\]|\{\}/g, '');
  } while (input !== prior);
  return input.length === 0;
}

test('all published fixtures agree with independent oracles', () => {
  for (const { input: [nums, target], expected } of [...twoSum.examples, ...twoSum.tests]) {
    assert.deepEqual(pairsSummingTo(nums, target), [expected]);
  }
  for (const { input: [s], expected } of [...brackets.examples, ...brackets.tests]) {
    assert.equal(removesAllBrackets(s), expected);
  }
  for (const { input: [nums, target], expected } of [...binarySearch.examples, ...binarySearch.tests]) {
    assert.equal(new Set(nums).size, nums.length);
    assert.ok(nums.every((n, i) => i === 0 || nums[i - 1] < n));
    assert.equal(nums.indexOf(target), expected);
  }
});

function* sequences(alphabet, length) {
  if (length === 0) {
    yield [];
    return;
  }
  for (const prefix of sequences(alphabet, length - 1)) {
    for (const value of alphabet) yield [...prefix, value];
  }
}

async function checkGenerated(problem, cases) {
  // Only a counterexample needs to cross back from the browser.
  const summary = await page.evaluate(async ({ method, checker, code, fixtures }) => {
    const { judge } = await import('/src/runner.js');
    const { results, error } = await judge({ problem: { method, checker }, code, cases: JSON.parse(fixtures) });
    const failure = results.find(({ passed, actual, expected }) => {
      if (!passed) return true;
      if (checker === 'twoSum') {
        const [i, j] = actual;
        return Math.min(i, j) !== expected[0] || Math.max(i, j) !== expected[1];
      }
      return actual !== expected;
    });
    return { error, count: results.length, failure };
  }, { method: problem.method, checker: problem.checker, code: problem.solution, fixtures: JSON.stringify(cases) });
  assert.ifError(summary.error);
  assert.equal(summary.count, cases.length);
  assert.equal(summary.failure, undefined, JSON.stringify(summary.failure));
}

test('Two Sum over every length 2–4 list from −2 through 2 with exactly one valid pair', async () => {
  const cases = [];
  for (let length = 2; length <= 4; length++) {
    for (const nums of sequences([-2, -1, 0, 1, 2], length)) {
      for (let target = -4; target <= 4; target++) {
        const pairs = pairsSummingTo(nums, target);
        if (pairs.length === 1) cases.push({ input: [nums, target], expected: pairs[0] });
      }
    }
  }
  assert.equal(cases.length, 1585);
  await checkGenerated(twoSum, cases);
});

test('Valid Parentheses over every bracket string of length 1–6', async () => {
  const cases = [];
  for (let length = 1; length <= 6; length++) {
    for (const chars of sequences('()[]{}', length)) {
      const s = chars.join('');
      cases.push({ input: [s], expected: removesAllBrackets(s) });
    }
  }
  assert.equal(cases.length, 55986);
  await checkGenerated(brackets, cases);
});

test('Binary Search over every nonempty subset of −3 through 3, for targets −4 through 4', async () => {
  const cases = [];
  for (let mask = 1; mask < 128; mask++) {
    const nums = [-3, -2, -1, 0, 1, 2, 3].filter((_, index) => mask & (1 << index));
    for (let target = -4; target <= 4; target++) {
      cases.push({ input: [nums, target], expected: nums.indexOf(target) });
    }
  }
  assert.equal(cases.length, 1143);
  await checkGenerated(binarySearch, cases);
});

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
