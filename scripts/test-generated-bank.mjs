import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { appendGenerated, generatedCases } from '../src/bank/generated.js';
import { problems } from '../src/problems.js';

const key = (input) => JSON.stringify(input);

test('every problem has reproducible generated coverage in its real Submit suite', (t) => {
  let generatedCount = 0,
    submitCount = 0;
  for (const problem of problems) {
    const generated = generatedCases(problem.number);
    assert.ok(generated.length, 'No generator for ' + problem.title);
    const serialize = (rows) => createHash('sha256').update(JSON.stringify(rows)).digest('hex');
    assert.equal(serialize(generated), serialize(generatedCases(problem.number)), problem.title);
    const suite = [...problem.examples, ...problem.tests];
    const byInput = new Map();
    for (const row of suite) {
      const k = key(row.input);
      const existing = byInput.get(k) ?? [];
      existing.push(row.label);
      byInput.set(k, existing);
    }
    const included = new Set();
    for (const row of generated) {
      assert.ok(row.label && Array.isArray(row.input) && Object.hasOwn(row, 'expected'), problem.title);
      const k = key(row.input);
      const labels = byInput.get(k);
      assert.ok(labels, 'Generated case missing from Submit: ' + problem.title + ' ' + row.label);
      if (labels.includes(row.label)) {
        assert.equal(
          labels.length,
          1,
          'Generated case duplicates another Submit case: ' + problem.title + ' ' + row.label,
        );
        included.add(k);
      }
    }
    generatedCount += included.size;
    submitCount += suite.length;
  }
  t.diagnostic(
    generatedCount +
      ' generated fixtures retained after deduplication, ' +
      submitCount +
      ' total Submit cases',
  );
});

test('a pre-existing sample takes precedence over an identical generated input', () => {
  const generated = generatedCases(75);
  const first = generated[0],
    second = generated[1];
  const existing = [{ ...second, label: 'Earlier fixture', timeLimitMs: 1500 }];
  const result = appendGenerated(75, [first], existing);
  assert.equal(result.filter((row) => key(row.input) === key(first.input)).length, 0);
  assert.deepEqual(
    result.filter((row) => key(row.input) === key(second.input)),
    existing,
  );
});

test('finite catalogs enumerate all valid parameter choices', () => {
  for (const [number, cap] of [
    [22, 8],
    [51, 9],
    [52, 9],
  ]) {
    const values = generatedCases(number)
      .map((row) => row.input[0])
      .sort((a, b) => a - b);
    assert.deepEqual(
      values,
      Array.from({ length: cap }, (_, i) => i + 1),
    );
  }
  const safes = new Set(generatedCases(753).map((row) => key(row.input)));
  for (let n = 1; n <= 4; n++)
    for (let k = 1; k <= 10; k++) {
      assert.equal(safes.has(key([n, k])), k ** n <= 4096);
    }
});

test('generated inputs respect coupled bounds on sizes, sums, ranges and multiplicities', () => {
  for (const {
    input: [nums, k],
  } of generatedCases(698)) {
    assert.ok(1 <= k && k <= nums.length && nums.length <= 16);
    for (const value of nums)
      assert.ok(value >= 1 && value <= 10000 && nums.filter((x) => x === value).length <= 4);
  }
  for (const {
    input: [word],
    expected,
  } of generatedCases(140)) {
    assert.ok(word.length >= 1 && word.length <= 20);
    assert.ok(expected.reduce((total, sentence) => total + sentence.length, 0) <= 100000);
  }
  for (const {
    input: [values],
  } of generatedCases(47))
    assert.ok(values.every((value) => value >= -10 && value <= 10));
  for (const {
    input: [nums, k],
  } of generatedCases(410)) {
    assert.ok(nums.length <= 1000 && k >= 1 && k <= Math.min(50, nums.length));
  }
  for (const {
    input: [gas, cost],
    expected: start,
  } of generatedCases(134)) {
    assert.equal(gas.length, cost.length);
    assert.ok(gas.every((v) => v >= 0 && v <= 10000) && cost.every((v) => v >= 0 && v <= 10000));
    let balance = 0;
    for (let i = 0; i < gas.length; i++) {
      const station = (start + i) % gas.length;
      balance += gas[station] - cost[station];
      assert.ok(balance >= 0, 'Witness start must reach every station');
    }
  }
  for (const {
    input: [coords],
  } of generatedCases(1232)) {
    assert.ok(coords.length >= 2 && coords.length <= 1000);
    assert.equal(new Set(coords.map(key)).size, coords.length);
    assert.ok(coords.every((pair) => pair.every((v) => Math.abs(v) <= 10000)));
  }
  for (const {
    input: [names],
  } of generatedCases(943)) {
    assert.ok(names.length <= 12 && names.every((w) => /^[a-z]{1,20}$/.test(w)));
    assert.equal(new Set(names).size, names.length);
    assert.ok(names.every((w, i) => names.every((other, j) => i === j || !other.includes(w))));
  }
  for (const {
    input: [a, b, c, d, e, f, g, h],
  } of generatedCases(223)) {
    assert.ok([a, b, c, d, e, f, g, h].every((x) => Math.abs(x) <= 10000));
    assert.ok(a <= c && b <= d && e <= g && f <= h);
  }
  for (const {
    input: [n, steps, r, c],
  } of generatedCases(688)) {
    assert.ok(n >= 1 && n <= 25 && steps >= 0 && steps <= 100 && r >= 0 && r < n && c >= 0 && c < n);
  }
});

test('scale cases retain representative size and algorithmic difficulty characteristics', () => {
  const holds = (id, match) =>
    assert.ok(
      generatedCases(id).some((row) => match(...row.input)),
      String(id),
    );
  holds(239, (nums, k) => nums.length === 100000 && k >= 49000 && k <= 51000);
  holds(1269, (steps, length) => steps === 500 && length === 1000000);
  holds(688, (n, steps) => n === 25 && steps === 100);
  holds(576, (m, n, steps) => m === 50 && n === 50 && steps === 50);
  holds(1155, (dice, faces, target) => dice === 30 && faces > 1 && target > 1);
});

test('custom time limits apply only to the measured scale inputs', () => {
  for (const [number, length, milliseconds] of [[1, 10000, 1000], [315, 100000, 10000], [421, 85000, 10000], [2097, 100000, 10000]]) {
    const problem = problems.find(item => item.number === number);
    const limited = [...problem.examples, ...problem.tests].filter(row => row.timeLimitMs !== undefined);
    assert.deepEqual(limited.map(row => [row.input[0].length, row.timeLimitMs]), [[length, milliseconds]]);
  }
});

test('rotated searches grow within the advertised range and grade hits on both sides of the pivot', () => {
  for (const number of [33,153]) {
    const p = problems.find(problem => problem.number === number);
    const large = p.tests.filter(row => row.inputReadLimit);
    const sizes = new Set();
    for (const { input: [nums, target], expected, inputReadLimit } of large) {
      sizes.add(nums.length);
      assert.equal(new Set(nums).size, nums.length);
      assert.ok(nums.every(x => Number.isInteger(x) && Math.abs(x) <= 5000));
      assert.equal(nums.filter((x,i) => x < nums[(i+nums.length-1) % nums.length]).length, 1);
      assert.equal(expected, number === 33 ? nums.indexOf(target) : Math.min(...nums));
      assert.equal(inputReadLimit, 8 * Math.ceil(Math.log2(nums.length+1)));
    }
    assert.deepEqual([...sizes], [257,1024,4097,5000]);
  }
});

test('scale ladders exercise the intended increasing input sizes', () => {
  const largestSizes = new Map([
    [3, 100000],
    [42, 20000],
    [84, 100000],
    [121, 100000],
    [139, 299],
    [239, 100000],
    [283, 10000],
    [300, 2500],
    [315, 100000],
    [525, 100000],
    [560, 20000],
    [1235, 50000],
    [1482, 100000],
  ]);
  for (const [number, max] of largestSizes) {
    const problem = problems.find((p) => p.number === number);
    const rows = problem.tests.filter((row) => row.scaleSize !== undefined);
    const sizes = rows.map((row) => row.input[0].length);
    assert.equal(sizes.length, 3, problem.title);
    assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2], problem.title);
    assert.equal(sizes[2], max, problem.title);
    assert.deepEqual(
      rows.map((row) => row.scaleSize),
      sizes,
      problem.title,
    );
  }
});

test('independent small enumerations check histogram thresholds, prefix symmetry and inversion counts', () => {
  const first = (number) => problems.find((p) => p.number === number).tests.find((row) => row.scaleSize);
  const histogram = first(84);
  const bars = histogram.input[0];
  let area = 0;
  for (let i = 0; i < bars.length; i++) {
    let low = Infinity;
    for (let j = i; j < bars.length; j++) {
      low = Math.min(low, bars[j]);
      area = Math.max(area, low * (j - i + 1));
    }
  }
  assert.equal(histogram.expected, area);

  const sums = first(560);
  const [nums, k] = sums.input;
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum === k) count++;
    }
  }
  assert.equal(sums.expected, count);

  const ranks = first(315);
  const values = ranks.input[0];
  assert.deepEqual(
    ranks.expected,
    values.map((v, i) => values.slice(i + 1).filter((other) => other < v).length),
  );
});

test('every bank entry exposes its reviewed algorithm and has calibrated Submit cases', async () => {
  const {complexityFor} = await import('../src/bank/complexity.js');
  for (const p of problems) {
    const {approach, time, notes} = complexityFor(p.number);
    assert.ok([approach,time,notes].every(field => typeof field === 'string' && field.trim().length), p.title);
    const marked = p.tests.filter(row => Number.isSafeInteger(row.workLimit) && row.workLimit > 0);
    assert.equal(marked.length, 3, p.title + ' needs recalibration if a selected input changes');
    assert.ok(p.examples.every(row => row.workLimit === undefined), p.title);
  }
});
