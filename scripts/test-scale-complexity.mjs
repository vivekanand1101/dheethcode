import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { build, preview } from 'vite';
import { problems } from '../src/problems.js';

// Exercise the shipped Pyodide worker, WASM, Python harness and wall-clock limits.
// A temporary build exposes the runner directly so each submission receives the exact same fixture.
let browser, server, page, output;
before(async () => {
  output = await mkdtemp(path.join(tmpdir(), 'local-code-scale-tests-'));
  await build({
    logLevel: 'error',
    build: {
      outDir: output,
      rollupOptions: {
        input: fileURLToPath(new URL('../src/runner.js', import.meta.url)),
        preserveEntrySignatures: 'strict',
        output: { entryFileNames: 'judge.js' },
      },
    },
  });
  server = await preview({
    logLevel: 'error',
    build: { outDir: output },
    preview: { host: '127.0.0.1', port: 0 },
  });
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
  page = await browser.newPage();
  await page.route('**/scale-test', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  );
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/scale-test');
});
after(async () => {
  try {
    await browser?.close();
  } finally {
    await server?.close();
    if (output) await rm(output, { recursive: true, force: true });
  }
});

const comparisons = [
  {
    number: 121,
    length: 100_000,
    strategy: 'enumerating every buy/sell pair',
    slow: `class Solution:
    def maxProfit(self, prices):
        best = 0
        for buy in range(len(prices)):
            for sell in range(buy + 1, len(prices)):
                best = max(best, prices[sell] - prices[buy])
        return best`,
    fast: `class Solution:
    def maxProfit(self, prices):
        sell_price = prices[-1]
        best = 0
        for price in reversed(prices):
            best = max(best, sell_price - price)
            sell_price = max(sell_price, price)
        return best`,
  },
  {
    number: 84,
    length: 100_000,
    strategy: 'expanding every candidate rectangle',
    slow: `class Solution:
    def largestRectangleArea(self, heights):
        best = 0
        for left in range(len(heights)):
            lowest = heights[left]
            for right in range(left, len(heights)):
                lowest = min(lowest, heights[right])
                best = max(best, lowest * (right - left + 1))
        return best`,
    fast: `class Solution:
    def largestRectangleArea(self, heights):
        left = [-1] * len(heights)
        right = [len(heights)] * len(heights)
        for positions, bounds in ((range(len(heights)), left), (reversed(range(len(heights))), right)):
            stack = []
            for i in positions:
                while stack and heights[stack[-1]] >= heights[i]:
                    stack.pop()
                if stack:
                    bounds[i] = stack[-1]
                stack.append(i)
        return max((right[i] - left[i] - 1) * h for i, h in enumerate(heights))`,
  },
  {
    number: 560,
    length: 20_000,
    strategy: 'accumulating every subarray sum separately',
    slow: `class Solution:
    def subarraySum(self, nums, k):
        count = 0
        for start in range(len(nums)):
            total = 0
            for end in range(start, len(nums)):
                total += nums[end]
                count += total == k
        return count`,
    fast: `from bisect import bisect_right
from collections import defaultdict
from itertools import accumulate

class Solution:
    def subarraySum(self, nums, k):
        prefix = list(accumulate(nums, initial=0))
        positions = defaultdict(list)
        for end, total in enumerate(prefix):
            positions[total].append(end)
        count = 0
        for start, total in enumerate(prefix[:-1]):
            ends = positions[total + k]
            count += len(ends) - bisect_right(ends, start)
        return count`,
  },
  {
    number: 315,
    length: 100_000,
    strategy: 'counting smaller successors with a scan per element',
    slow: `class Solution:
    def countSmaller(self, nums):
        counts = []
        for i, value in enumerate(nums):
            smaller = sum(nums[j] < value for j in range(i + 1, len(nums)))
            counts.append(smaller)
        return counts`,
    fast: `class Solution:
    def countSmaller(self, nums):
        rank = {value: i for i, value in enumerate(sorted(set(nums)), 1)}
        tree = [0] * (len(rank) + 1)
        counts = []
        for value in reversed(nums):
            pos = rank[value] - 1
            smaller = 0
            while pos > 0:
                smaller += tree[pos]
                pos -= pos & -pos
            counts.append(smaller)
            pos = rank[value]
            while pos < len(tree):
                tree[pos] += 1
                pos += pos & -pos
        return counts[::-1]`,
  },
];

async function measure(problem, cases, code) {
  const { number, method, checker } = problem;
  return page.evaluate(
    async (submission) => {
      const { judge } = await import('/judge.js');
      let started;
      const { error, results } = await judge({
        ...submission,
        onProgress(message) {
          if (started === undefined && message.startsWith('Running case')) started = performance.now();
        },
      });
      return {
        measuredMs: Math.round(performance.now() - started),
        passed: results.filter((row) => row.passed).length,
        error,
        caseError: results.find((row) => !row.passed)?.error,
      };
    },
    { problem: { number, method, checker }, cases, code },
  );
}

for (const { number, length, strategy, slow, fast } of comparisons) {
  test('#' + number + ' times out on ' + strategy + ' at the published maximum', async (t) => {
    const problem = problems.find((p) => p.number === number);
    const suite = [...problem.examples, ...problem.tests];
    const scales = suite.filter((row) => Number.isSafeInteger(row.scaleSize));
    const largest = scales.find((row) => row.scaleSize === length);
    assert.ok(largest && scales.length > 1, 'Submit must include the published-size case and smaller steps');
    assert.equal(largest.input[0].length, length);
    const small = suite.filter((row) => row.input[0].length <= 256);
    assert.ok(small.some((row) => row.scaleSize), 'The slow solution must pass the first step of this ladder');
    const bounded = await measure(problem, small, slow);
    assert.ifError(bounded.error);
    assert.equal(bounded.passed, small.length, 'The quadratic solution must be correct on bounded inputs');

    const efficient = await measure(problem, scales, fast);
    assert.ifError(efficient.error);
    assert.equal(efficient.passed, scales.length, 'An independent efficient solution must pass every scale');
    const reference = await measure(problem, [largest], problem.solution);
    assert.ifError(reference.error);
    assert.equal(reference.passed, 1);

    const quadratic = await measure(problem, [largest], slow);
    assert.equal(quadratic.passed, 0);
    assert.match(quadratic.error || '', /^Time limit exceeded \(/);
    assert.equal(quadratic.caseError, quadratic.error);
    t.diagnostic(`${small.length} bounded cases passed. At n=${length}, reference took ${reference.measuredMs} ms, quadratic timed out in ${quadratic.measuredMs} ms. The efficient alternative passed all ${scales.length} sizes in ${efficient.measuredMs} ms.`);
  });
}
