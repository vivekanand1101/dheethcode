import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { problems } from '../src/problems.js';
import { complexityFor } from '../src/bank/complexity.js';
import standard from './work-alternatives.mjs';
import extra from './work-alternatives-extra.mjs';
import { complexitySubmissions } from './complexity-submissions.mjs';

let server, browser, page;

before(async () => {
  server = await createServer({
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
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
    const { judge } = await import('/src/judge/runner.js');
    return judge(submission);
  }, { problem: { number: problem.number, method: problem.method, checker: problem.checker }, code, cases });
}

test('library follows first practice dates and the same-day journal sequence', () => {
  assert.deepEqual(problems.slice(0, 8).map(p => p.number), [75, 26, 80, 443, 88, 350, 121, 53]);
  const journal = problems.filter(p => p.provenance?.firstPractice);
  const dates = journal.map(p => p.provenance.firstPractice.date);
  assert.deepEqual(dates, [...dates].sort());
  assert.ok(journal.find(p => p.number === 2290), 'Daily-log additions belong inside the dated sequence');
  assert.deepEqual(problems.slice(journal.length).map(p => p.id), ['two-sum']);
});

test('cached recursion passes all bookcase shelves cases', async () => {
  const problem = problems.find(item => item.number === 1105);
  const solution = `class Solution:
    def minHeightShelves(self, books, shelfWidth):
        @cache
        def solve(i):
            if i == len(books):
                return 0
            width = height = 0
            best = float("inf")
            for j in range(i, len(books)):
                width += books[j][0]
                if width > shelfWidth:
                    break
                height = max(height, books[j][1])
                best = min(best, height + solve(j + 1))
            return best
        return solve(0)`;
  await checkReference({ ...problem, solution }, [...problem.examples, ...problem.tests]);
});

for (const problem of problems) {
  test(`${problem.title} reference solution passes every case`, async () => {
    const cases = [...problem.examples, ...problem.tests];
    assert.ok(problem.solution, 'Missing reference submission');
    await checkReference(problem, cases);
  });
}

for (const [number, variants] of Object.entries({...standard,...extra})) {
  const p = problems.find(item => String(item.number) === number);
  for (const [index, code] of variants.entries()) {
    test(p.title + ' accepted alternative ' + (index + 1) + ' passes Submit', async () => {
      await checkReference({...p,solution:code}, [...p.examples,...p.tests]);
    });
  }
}

for (const submission of complexitySubmissions) {
  test(`complexity check #${submission.number}: ${submission.algorithm}`, async t => {
    const stats = await page.evaluate(async ({ number, source, length, label, alternative }) => {
      const { judge } = await import('/src/judge/runner.js');
      const { problems } = await import('/src/problems.js');
      const problem = problems.find(item => item.number === number);
      const suite = [...problem.examples, ...problem.tests];
      const small = suite.filter(item => item.input[0].length <= 64);
      const stress = suite.find(item => item.input[0].length === length && (!label || item.label === label));
      if (!stress) throw new Error('Missing complexity case in the Submit suite for ' + problem.title);

      async function measure(code, cases) {
        let start;
        const result = await judge({ code, problem, cases, onProgress: message => {
          if (start === undefined && message.startsWith('Running case')) start = performance.now();
        } });
        return {
          elapsed: Math.round(performance.now() - start),
          passed: result.results.filter(item => item.passed).length,
          error: result.error,
          caseError: result.results.find(item => !item.passed)?.error,
        };
      }
      return {
        count: small.length,
        small: await measure(source, small),
        fast: await measure(problem.solution, [stress]),
        alternate: alternative ? await measure(alternative, [stress]) : undefined,
        slow: await measure(source, [stress]),
      };
    }, submission);
    assert.ok(stats.count > 0);
    assert.ifError(stats.small.error);
    assert.equal(stats.small.passed, stats.count, 'Slow submission must solve the bounded cases');
    assert.ifError(stats.fast.error);
    assert.equal(stats.fast.passed, 1, 'Reference must solve the identical large case');
    if (stats.alternate) {
      assert.ifError(stats.alternate.error);
      assert.equal(stats.alternate.passed, 1);
      t.diagnostic(`Sorting and two pointers passed in ${stats.alternate.elapsed} ms`);
    }
    assert.equal(stats.slow.passed, 0);
    assert.match(stats.slow.error, /^Time limit exceeded \(/);
    assert.equal(stats.slow.caseError, stats.slow.error);
    t.diagnostic(`${stats.count} bounded cases passed; n=${submission.length}: reference ${stats.fast.elapsed} ms, slow submission ${stats.slow.elapsed} ms (TLE)`);
  });
}

const twoSum = problems.find((problem) => problem.id === 'two-sum');
const brackets = problems.find((problem) => problem.id === 'valid-parentheses');

const binarySearch = problems.find((problem) => problem.id === 'binary-search');
const temperatures = problems.find((problem) => problem.id === 'daily-temperatures');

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

function bruteTemperatureWaits(days) {
  return days.map((temperature, i) => {
    for (let j = i + 1; j < days.length; j++) {
      if (days[j] > temperature) return j - i;
    }
    return 0;
  });
}

function temperatureWaitsByValue(days) {
  // Track the nearest occurrence of each possible temperature, scanning backward.
  const next = Array(101).fill(Infinity);
  const waits = Array(days.length);
  for (let i = days.length - 1; i >= 0; i--) {
    let nearest = Infinity;
    for (let temp = days[i] + 1; temp <= 100; temp++) nearest = Math.min(nearest, next[temp]);
    waits[i] = Number.isFinite(nearest) ? nearest - i : 0;
    next[days[i]] = i;
  }
  return waits;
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
  const fixtures = [...temperatures.examples, ...temperatures.tests];
  for (const { input: [days], expected } of fixtures) {
    assert.ok(days.length >= 1 && days.length <= 100_000);
    assert.ok(days.every(day => Number.isInteger(day) && day >= 30 && day <= 100));
    const waits = days.length <= 128 ? bruteTemperatureWaits(days) : temperatureWaitsByValue(days);
    assert.equal(waits.length, expected.length);
    assert.equal(waits.findIndex((n, i) => n !== expected[i]), -1, 'Incorrect daily wait');
  }
  assert.ok(fixtures.some(({ input: [days], expected }) => days.length === 100_000 && expected.every(n => n === 0)));
  assert.ok(fixtures.some(({ input: [days], expected }) => days.length === 100_000 && expected[0] === 99_999));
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

async function checkReference(problem, cases) {
  // Return only the failing index and error, even for 100,000-element fixtures.
  const summary = await page.evaluate(async ({ number, method, checker, code, fixtures }) => {
    const { judge } = await import('/src/judge/runner.js');
    const { results, error } = await judge({ problem: { number, method, checker }, code, cases: JSON.parse(fixtures) });
    const index = results.findIndex(({ passed, actual, expected }) => {
      if (!passed) return true;
      if (checker !== 'twoSum') return false;
      const [i, j] = actual;
      return Math.min(i, j) !== expected[0] || Math.max(i, j) !== expected[1];
    });
    return { error, count: results.length, index, message: results[index]?.error };
  }, { number: problem.number, method: problem.method, checker: problem.checker, code: problem.solution, fixtures: JSON.stringify(cases) });
  assert.ifError(summary.error);
  assert.equal(summary.count, cases.length);
  assert.equal(summary.index, -1, `Failed fixture ${summary.index}: ${summary.message ?? 'wrong answer'}`);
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
  await checkReference(twoSum, cases);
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
  await checkReference(brackets, cases);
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
  await checkReference(binarySearch, cases);
});

test('Daily Temperatures over every 1–8 day sequence at 30, 65 and 100 degrees', async () => {
  const cases = [];
  for (let length = 1; length <= 8; length++) {
    for (const days of sequences([30, 65, 100], length)) {
      const expected = bruteTemperatureWaits(days);
      assert.deepEqual(temperatureWaitsByValue(days), expected);
      cases.push({ input: [days], expected });
    }
  }
  assert.equal(cases.length, 9840);
  await checkReference(temperatures, cases);
});

test('Daily Temperatures fixtures reject three common monotonic-stack mistakes', async () => {
  const cases = temperatures.tests.filter(({ input: [days] }) => days.length <= 128);
  const mutations = [
    ['t[stack[-1]] <= t[i]', 'i - earlier'],  // Treats an equal day as warmer.
    ['stack[-1] < t[i]', 'i - earlier'],     // Compares an index to a temperature.
    ['t[stack[-1]] < t[i]', 'i'],            // Returns a day index instead of a wait.
  ];
  for (const [condition, distance] of mutations) {
    const code = `class Solution:
    def dailyTemperatures(self, t):
        stack, waits = [], [0] * len(t)
        for i in range(len(t)):
            while stack and ${condition}:
                earlier = stack.pop()
                waits[earlier] = ${distance}
            stack.append(i)
        return waits`;
    const { results, error } = await run(temperatures, code, cases);
    assert.ifError(error);
    assert.ok(results.every(result => !result.error));
    assert.ok(results.some(result => !result.passed), `Missed mutant with ${condition}, ${distance}`);
  }
});

test('Daily Temperatures requires integer elements, including inside a returned list', async () => {
  const cases = [{ input: [[30, 100]], expected: [1, 0] }];
  for (const values of ['[True, False]', '[1.0, 0.0]']) {
    const code = `class Solution:\n    def dailyTemperatures(self, t): return ${values}`;
    const { results } = await run(temperatures, code, cases);
    assert.equal(results[0].error, null);
    assert.equal(results[0].passed, false);
  }
});

test('problem navigation offers the description and personal submissions and preserves the fallback license', async () => {
  const workspace = await browser.newPage();
  try {
    await workspace.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
    await workspace.getByRole('button', { name: /^704\. Binary Search\b/ }).click();
    const tabs = workspace.locator('.problem-tabs');
    assert.deepEqual(await tabs.getByRole('button').allTextContents(), ['Description', 'Submissions']);
    const body = workspace.locator('#problem');
    assert.deepEqual(await body.locator('.tags summary').allTextContents(), ['Topics', 'Hint']);
    assert.equal(await body.getByText('Local judge limits', {exact: true}).count(), 0);
    const {time, approach} = complexityFor(704);
    for (const [label, answer] of [['Time complexity', time], ['Approach and analysis', approach]]) {
      const section = body.locator('.problem-spoiler').filter({hasText: label});
      const summary = section.locator('summary');
      assert.equal(await summary.textContent(), label);
      assert.equal(await section.locator('.spoiler-answer').count(), 0);
      await summary.press('Enter');
      const paragraph = section.getByText(answer, {exact: true});
      await paragraph.waitFor();
      assert.ok((await section.ariaSnapshot()).includes(answer));
      await summary.click();
      await paragraph.waitFor({state: 'detached'});
    }
    assert.match(await workspace.content(), /MIT License[\s\S]*Copyright \(c\) 2022 Peng-Yu Chen/);
    assert.ok(!(await body.textContent()).includes(binarySearch.solution.trim()));
    await tabs.getByRole('button', { name: 'Submissions' }).click();
    assert.match(await body.innerText(), /Your submissions for this problem will appear here/);
    await tabs.getByRole('button', { name: 'Description' }).click();
    await body.getByRole('heading', { name: '704. Binary Search', exact: true }).waitFor();
  } finally {
    await workspace.close();
  }
});

function caseOutput(workspace, label) {
  return workspace.locator('.result-case[open] .data-row')
    .filter({has: workspace.getByText(label, {exact: true})}).locator('pre');
}

test('numeric mismatches show exact whole values above the failing input', async () => {
  const workspace = await browser.newPage();
  try {
    await workspace.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
    await workspace.getByRole('button', {name: /^1584\. Min Cost to Connect All Points\b/}).click();
    // The longer value exceeds both JS integer precision and the excerpt radius for text diffs.
    const examples = [['0', '0'], ['10**120 + 27', (10n**120n + 27n).toString()], ['20.0', '20.0']];
    for (const [expression, digits] of examples) {
      await workspace.getByRole('textbox', {name: 'Python solution'}).fill(
        'class Solution:\n    def minCostConnectPoints(self, points):\n        return ' + expression
      );
      await workspace.locator('#run').click();
      await workspace.locator('.summary').getByText('Wrong Answer', {exact: true}).waitFor();
      const failed = workspace.locator('.result-case[open]');
      assert.deepEqual(await failed.locator('.numeric-comparison pre').allTextContents(), ['20', digits]);
      assert.equal(await failed.locator('mark, .diff-gap').count(), 0);
      assert.equal(await failed.locator('.numeric-comparison + .data-row > .data-label').textContent(), 'Input');
    }
  } finally {
    await workspace.close();
  }
});

test('TimeMap shows each missing substring at its position in the failing example', async () => {
  const workspace = await browser.newPage();
  try {
    await workspace.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
    await workspace.getByRole('button', {name: /^981\. Time Based Key-Value Store\b/}).click();
    const editor = workspace.getByRole('textbox', {name: 'Python solution'});
    await editor.fill(`class TimeMap:
    def set(self, key, value, timestamp):
        pass

    def get(self, key, timestamp):
        return ""`);
    await workspace.locator('#submit').click();
    await workspace.locator('.summary').getByText('Wrong Answer', {exact: true}).waitFor();
    const expected = caseOutput(workspace, 'Expected');
    const returned = caseOutput(workspace, 'Returned');
    assert.equal(await expected.textContent(), '[None, None, "bar", "bar", None, "bar2", "bar2"]');
    assert.deepEqual(await expected.locator('mark').allTextContents(), ['bar', 'bar', 'bar2', 'bar2']);
    assert.equal(await returned.textContent(), '[None, None, "", "", None, "", ""]');
    const markedPositions = await returned.evaluate(pre => [...pre.querySelectorAll('.diff-gap')].map(gap => {
      const rect = gap.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) throw new Error('A missing string has an invisible marker');
      const prefix = document.createRange();
      prefix.selectNodeContents(pre);
      prefix.setEndBefore(gap);
      return prefix.toString().length;
    }));
    const emptyStringPositions = [...(await returned.textContent()).matchAll(/""/g)].map(match => match.index + 1);
    assert.deepEqual(markedPositions, emptyStringPositions);
  } finally {
    await workspace.close();
  }
});

test('Run checks visible testcases while only Submit grades the full suite and records progress', async () => {
  const workspace = await browser.newPage();
  try {
    await workspace.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
    await workspace.getByRole('button', {name: /^1\. Two Sum\b/}).click();
    await workspace.getByRole('textbox', {name: 'Python solution'}).fill(twoSum.solution);
    const nums = workspace.locator('textarea[name=nums]');
    const target = workspace.locator('textarea[name=target]');
    await nums.fill('[1, 4, 6]');
    await target.fill('7');
    await workspace.getByRole('button', {name: 'Add testcase'}).click();
    await nums.fill('[2, 5, 8]');
    await target.fill('13');

    const timer = workspace.getByRole('button', {name: /Practice timer/});
    await timer.click();
    await workspace.getByRole('button', {name: 'Start', exact: true}).click();
    await workspace.getByRole('button', {name: 'Run', exact: true}).click();
    await workspace.locator('.summary').getByText('4 / 4 passed', {exact: true}).waitFor();
    const results = workspace.locator('.result-case');
    const inputs = [
      'nums = [1, 4, 6]\ntarget = 7',
      'nums = [3, 2, 4]\ntarget = 6',
      'nums = [3, 3]\ntarget = 6',
      'nums = [2, 5, 8]\ntarget = 13',
    ];
    assert.equal(await results.count(), inputs.length);
    for (const [i, input] of inputs.entries()) {
      const row = results.nth(i);
      await row.locator('summary').click();
      await row.getByText(input, {exact: true}).waitFor();
    }
    await timer.click();
    assert.ok(await workspace.getByRole('button', {name: 'Pause', exact: true}).isVisible());
    await workspace.getByRole('button', {name: 'Submissions', exact: true}).click();
    assert.equal(await workspace.locator('.submission-entry').count(), 0);
    assert.equal(await workspace.locator('#progress-label').innerText(), '0 / ' + problems.length + ' solved');

    await workspace.getByRole('button', {name: 'Submit', exact: true}).click();
    const total = twoSum.examples.length + twoSum.tests.length;
    await workspace.locator('.summary').getByText(total + ' / ' + total + ' passed', {exact: true}).waitFor();
    assert.equal(await results.count(), total);
    assert.equal(await workspace.locator('.submission-entry').count(), 1);
    assert.equal(await workspace.locator('.submission-entry strong').innerText(), 'Accepted');
    assert.equal(await workspace.locator('#progress-label').innerText(), '1 / ' + problems.length + ' solved');
    await timer.click();
    assert.ok(await workspace.getByRole('button', {name: 'Resume', exact: true}).isVisible());
  } finally { await workspace.close(); }
});

test('removing original examples persists for Run while Submit still grades them', async () => {
  const workspace = await browser.newPage();
  try {
    await workspace.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
    const problem = workspace.getByRole('button', {name: /^1\. Two Sum\b/});
    await problem.click();
    const removeButtons = workspace.getByRole('button', {name: /^Remove Case \d+$/});
    const caseButton = number => workspace.getByRole('button', {name: 'Case ' + number, exact: true});
    const nums = workspace.locator('textarea[name=nums]');
    assert.equal(await removeButtons.count(), 3);
    await workspace.getByRole('button', {name: 'Remove Case 2', exact: true}).click();
    assert.equal(await caseButton(1).getAttribute('aria-pressed'), 'true');
    assert.deepEqual(JSON.parse(await nums.inputValue()), [2, 7, 11, 15]);
    await caseButton(2).click();
    await workspace.getByRole('button', {name: 'Remove Case 1', exact: true}).click();
    assert.equal(await caseButton(1).getAttribute('aria-pressed'), 'true');
    assert.deepEqual(JSON.parse(await nums.inputValue()), [3, 3]);
    assert.equal(await workspace.locator('.case-chip').count(), 1);
    assert.equal(await removeButtons.count(), 0);

    await workspace.reload();
    await problem.click();
    assert.equal(await workspace.locator('.case-chip').count(), 1);
    assert.deepEqual(JSON.parse(await workspace.locator('textarea[name=nums]').inputValue()), [3, 3]);
    assert.equal(await workspace.locator('textarea[name=target]').inputValue(), '6');
    await workspace.getByRole('textbox', {name: 'Python solution'}).fill(
      'class Solution:\n    def twoSum(self, nums, target):\n        return [0, 1]'
    );
    await workspace.getByRole('button', {name: 'Run', exact: true}).click();
    const summary = workspace.locator('.summary');
    await summary.getByText('1 / 1 passed', {exact: true}).waitFor();
    const results = workspace.locator('.result-case');
    assert.equal(await results.count(), 1);
    await results.locator('summary').click();
    assert.equal(await caseOutput(workspace, 'Input').textContent(), 'nums = [3, 3]\ntarget = 6');

    await workspace.getByRole('button', {name: 'Submit', exact: true}).click();
    await summary.getByText('Wrong Answer', {exact: true}).waitFor();
    assert.equal(await results.count(), twoSum.examples.length + twoSum.tests.length);
    const cases = await results.locator('summary > span:first-child').allTextContents();
    const numbers = cases.map(label => Number(label.match(/^Case (\d+)/)[1]));
    assert.deepEqual(numbers, [2, 1, ...Array.from({length: cases.length - 2}, (_, i) => i + 3)]);
    assert.equal(await workspace.locator('.summary + .result-case[open]').count(), 1);
    assert.equal(await caseOutput(workspace, 'Input').textContent(), 'nums = [3, 2, 4]\ntarget = 6');
  } finally { await workspace.close(); }
});

test('Run checks a 100,000-element custom case while Submit ignores custom inputs, including invalid ones', async () => {
  const workspace = await browser.newPage();
  try {
    await workspace.goto(`http://127.0.0.1:${server.httpServer.address().port}`);
    await workspace.getByRole('button', { name: /739\. Daily Temperatures/ }).click();
    await workspace.evaluate(() => {
      window.referenceRuns = 0;
      const postMessage = Worker.prototype.postMessage;
      Worker.prototype.postMessage = function(message, ...rest) {
        if (message.referenceOutput) window.referenceRuns++;
        return postMessage.call(this, message, ...rest);
      };
    });
    const editor = workspace.locator('.cm-content');
    await editor.click();
    await workspace.keyboard.press('ControlOrMeta+a');
    await workspace.keyboard.insertText(temperatures.solution);
    await workspace.locator('#cases-tab').click();
    await workspace.getByRole('button', { name: 'Add testcase' }).click();
    const days = Array(100_000).fill(45);
    days[days.length - 1] = 70;
    await workspace.locator('.case-field textarea').fill(JSON.stringify(days));
    await workspace.locator('#run').click();
    const summary = workspace.locator('.summary');
    await summary.waitFor();
    assert.equal(await summary.locator('strong').innerText(), 'Passed');

    assert.equal(await workspace.evaluate(() => window.referenceRuns), 1);
    const incorrect = temperatures.solution + `
class Solution(Solution):
    def dailyTemperatures(self, temperatures):
        waits = super().dailyTemperatures(temperatures)
        if len(waits) == 100_000 and temperatures[-2:] == [45, 70]:
            waits[-2] = 0
        return waits`;
    await editor.click();
    await workspace.keyboard.press('ControlOrMeta+a');
    await workspace.keyboard.insertText(incorrect);
    await workspace.locator('#run').click();
    await summary.waitFor();
    assert.equal(await summary.locator('strong').innerText(), 'Wrong Answer');
    assert.deepEqual(await caseOutput(workspace, 'Expected').locator('mark').allTextContents(), ['1']);
    assert.deepEqual(await caseOutput(workspace, 'Returned').locator('mark').allTextContents(), ['0']);
    const returned = caseOutput(workspace, 'Returned');
    const excerpt = await returned.textContent();
    await workspace.getByRole('button', {name: 'Show full comparison'}).click();
    const full = await returned.textContent();
    assert.ok(full.length > 100_000 && full.endsWith(', 2, 0, 0]'));
    await workspace.getByRole('button', {name: 'Show less'}).click();
    assert.equal(await returned.textContent(), excerpt);
    const examples = (temperatures.publishedExamples ?? temperatures.examples).length;
    assert.match(await summary.innerText(), new RegExp(`${examples} / ${examples + 1} passed`));

    assert.equal(await workspace.evaluate(() => window.referenceRuns), 1, 'Editing source must reuse the testcase answer');
    await workspace.locator('#cases-tab').click();
    await workspace.locator('.case-field textarea').fill('[40,41,40]');
    await workspace.locator('#run').click();
    await summary.waitFor();
    assert.equal(await summary.locator('strong').innerText(), 'Passed');
    assert.equal(await workspace.evaluate(() => window.referenceRuns), 2, 'Editing testcase input must recompute its answer');

    await workspace.locator('#cases-tab').click();
    await workspace.locator('.case-field textarea').fill('[broken');
    await workspace.locator('#run').click();
    await summary.getByText('Invalid Testcase', {exact: true}).waitFor();
    await workspace.locator('#submit').click();
    const total = temperatures.examples.length + temperatures.tests.length;
    await summary.getByText(total + ' / ' + total + ' passed', {exact: true}).waitFor();
    assert.equal(await summary.locator('strong').innerText(), 'Accepted');
    assert.equal(await workspace.evaluate(() => window.referenceRuns), 2);
    await workspace.locator('#cases-tab').click();
    assert.equal(await workspace.locator('.case-field textarea').inputValue(), '[broken');
  } finally {
    await workspace.close();
  }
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

test('syntax errors identify the submitted source line', async () => {
  const { results } = await run(twoSum, '\nclass Solution(:');
  assert.equal(results[0].passed, false);
  assert.equal(results[0].errorType, 'SyntaxError');
  assert.equal(results[0].errorMessage, 'invalid syntax');
  assert.equal(results[0].errorLine, 2);
  assert.match(results[0].error, /solution\.py", line 2/);
});

test('runtime errors identify the innermost submitted line and the triggering case', async () => {
  const code = `class Solution:
    def isValid(self, s):
        def first(text):
            return text[0]
        return first(s) == '('`;
  const { results } = await run(brackets, code, [
    {input: ['()'], expected: true, label: 'Nonempty'},
    {input: [''], expected: false, label: 'Empty'},
    {input: [')'], expected: true, label: 'Wrong answer'},
  ]);
  assert.equal(results[0].passed, true);
  assert.equal(results[1].label, 'Empty');
  assert.equal(results[1].errorType, 'IndexError');
  assert.equal(results[1].errorMessage, 'string index out of range');
  assert.equal(results[1].errorLine, 4);
  assert.match(results[1].error, /line 4, in first\n\s+return text\[0\]/);
  assert.equal(results[2].passed, false);
  assert.equal(results[2].error, null);
  assert.equal(results[2].errorLine, undefined);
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

test('repeated warm runs start with clean Python builtins and files', async () => {
  await page.evaluate(async () => (await import('/src/judge/runner.js')).warmPython());
  const code = `class Solution:
    def isValid(self, s):
        import builtins, os
        print(random.getrandbits(52))
        clean = not hasattr(builtins, 'practice_marker') and not os.path.exists('/tmp/practice-marker')
        builtins.practice_marker = True
        with open('/tmp/practice-marker', 'w') as marker:
            marker.write('run')
        return clean`;
  const draws = new Set();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { results, error } = await run(brackets, code, [{ input: ['()'], expected: true }]);
    assert.ifError(error);
    assert.equal(results[0].passed, true, JSON.stringify(results[0]));
    draws.add(results[0].output);
  }
  assert.ok(draws.size > 1, 'Snapshot reuse must not replay the same random sequence');
});

test('linear searches solve the examples and exceed the read budget on large Submit inputs', async t => {
  for (const [number, methodBody] of [
    [704, 'def search(self, nums, target):\n        return next((i for i, v in enumerate(nums) if v == target), -1)'],
    [33, 'def search(self, nums, target):\n        return nums.index(target) if target in nums else -1'],
    [153, 'def findMin(self, nums):\n        return min(nums)'],
  ]) {
    const p = problems.find(item => item.number === number);
    const code = 'class Solution:\n    ' + methodBody;
    const ordinary = await run(p, code, p.examples);
    assert.ok(ordinary.results.length === p.examples.length && ordinary.results.every(r => r.passed));
    const large = p.tests.filter(row => row.inputReadLimit).at(-1);
    const { results: [scan] } = await run(p, code, [large]);
    assert.equal(scan.reason, 'input-read-limit');
    assert.ok(scan.inputReads > scan.inputReadLimit);
    const { results: [search] } = await run(p, p.solution, [large]);
    assert.equal(search.passed, true);
    assert.ok(search.inputReads <= search.inputReadLimit);
    t.diagnostic(p.title + ' on ' + large.input[0].length + ' elements: reference ' + search.inputReads + ' reads, linear attempt ' + scan.inputReads + ', limit ' + scan.inputReadLimit);
  }
});

test('the same correct quadratic submission passes ordinary cases and hits TLE under the calibrated work budget', async t => {
  const p = problems.find(row => row.number === 53);
  const code = `class Solution:
    def maxSubArray(self, nums):
        best = nums[0]
        for i in range(len(nums)):
            total = 0
            for j in range(i, len(nums)):
                total += nums[j]
                if total > best:
                    best = total
        return best`;
  const marked = p.tests.find(row => row.workLimit && row.input[0].length > 500);
  assert.ok(marked);
  const {workLimit, ...ordinary} = marked;
  assert.equal((await run(p,code,[ordinary])).results[0].passed,true);
  const [optimal] = (await run(p,p.solution,[marked])).results;
  const [quadratic] = (await run(p,code,[marked])).results;
  assert.equal(optimal.passed,true);
  assert.equal(quadratic.reason,'work-limit');
  assert.equal(quadratic.workSteps,workLimit+1);
  t.diagnostic(p.title + ' at n=' + marked.input[0].length + ': reference used ' + optimal.workSteps + ' of ' + workLimit + ' steps; quadratic exhausted the budget.');
});

test('repeated prefix slicing and a full median merge exceed the published array read budgets', async () => {
  for (const [id, body] of [
    [1480, 'def runningSum(self, nums):\n        return [sum(nums[:i+1]) for i in range(len(nums))]'],
    [4, 'def findMedianSortedArrays(self, a, b):\n        from statistics import median\n        return median(a + b)'],
  ]) {
    const p = problems.find(row => row.number === id);
    const row = p.tests.find(r => r.inputReadLimit);
    const code = 'class Solution:\n    ' + body;
    assert.equal((await run(p,code,p.examples)).results.every(r=>r.passed),true);
    assert.equal((await run(p,code,[row])).results[0].reason,'input-read-limit');
    assert.equal((await run(p,p.solution,[row])).results[0].passed,true);
  }
});
