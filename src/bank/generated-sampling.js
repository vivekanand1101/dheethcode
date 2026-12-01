import { fill, series, shuffled } from './family.js';
import { trace } from './state-trace.js';
export const samplingRules = {};
function rule(id, label, limit, make) {
  samplingRules[id] = [label, limit, make];
}

rule(398, 'Search repeated and unique targets at opposite ends', 7500, (n, a, seed) => {
  const nums = shuffled([...fill(n - 1, a), -a], seed);
  return trace('Solution', [nums], (call) => {
    for (const target of [-a, a, -a]) call('pick', [target], nums.indexOf(target));
  });
});
rule(382, 'Sample a signed linked-list population', 9500, (n, a, seed) => {
  const nums = shuffled(
    series(n, (i) => i - a),
    seed,
  );
  return trace('Solution', [nums], (call) => {
    for (let i = 0; i < 7; i++) call('getRandom', [], nums[0]);
  });
});
rule(528, 'Large unequal positive weights on the full index range', 9000, (n, a, seed) => {
  const weights = series(n, (i) => (i % a === 0 ? 100000 - seed : 1 + ((i * seed) % a)));
  return trace('Solution', [weights], (call) => {
    for (let i = 0; i < 9; i++) call('pickIndex', [], 0);
  });
});
rule(497, 'Translated disjoint rectangles with unequal integer areas', 100, (n, a) => {
  const rects = series(n, (i) => [12 * i - a, -a, 12 * i - a + 1 + (i % 5), -a + 1 + (i % 4)]);
  return trace('Solution', [rects], (call) => {
    for (let i = 0; i < 12; i++) call('pick', [], rects[0].slice(0, 2));
  });
});
rule(384, 'Alternating resets and permutations of nonconsecutive values', 50, (n, a, seed) => {
  const nums = shuffled(
    series(n, (i) => 2 * i - a),
    seed,
  );
  return trace('Solution', [nums], (call) => {
    for (let i = 0; i < 4; i++) {
      call('shuffle', [], nums);
      call('reset', [], nums);
    }
  });
});
rule(519, 'Every cell is flipped once before each reset', 40, (n, a, seed) => {
  const columns = 1 + (a % 7);
  return trace('Solution', [n, columns], (call) => {
    for (let cycle = 0; cycle < 2 + (seed % 2); cycle++) {
      for (let i = 0; i < columns * n; i++) call('flip', [], [Math.floor(i / columns), i % columns]);
      call('reset');
    }
  });
});
rule(470, 'Repeated draws remain within all ten legal outcomes', 8500, (n, a, seed) => {
  const count = 17 * seed + n + a;
  return [[count], fill(count, 1)];
});
rule(710, 'Shuffled blacklist with alternating excluded intervals', 8500, (n, a, seed) => {
  const blacklist = shuffled(
    series(n, (i) => 2 * i + a),
    seed,
  );
  return trace('Solution', [2 * n + a + 2, blacklist], (call) => {
    for (let i = 0; i < 11; i++) call('pick', [], 0);
  });
});
rule(478, 'Sample a translated disk with a fractional radius', 750, (n, a) => {
  const x = 13 * a - n,
    y = 3 * n + a,
    radius = n / (a + 1);
  return trace('Solution', [radius, x, y], (call) => {
    for (let i = 0; i < 11; i++) call('randPoint', [], [x, y]);
  });
});
rule(
  'Journal-reservoir',
  'Equal draws order items by descending weight with stable ties',
  35000,
  (n, a, seed) => {
    const values = shuffled(
        series(n, (i) => i - a),
        seed,
      ),
      weights = series(n, (i) => 1 + ((3 * i + a) % 11));
    const k = (seed + a) % (n + 1);
    const ordered = series(n, (i) => i)
      .sort((i, j) => weights[j] - weights[i] || i - j)
      .slice(0, k)
      .sort((i, j) => i - j);
    return [[values, weights, k, fill(n, 0.5)], ordered.map((i) => values[i])];
  },
);
