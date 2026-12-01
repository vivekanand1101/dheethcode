import { series, fill, grid, triangle, familyCases, shuffled, MOD } from './family.js';
const rules = {};
function rule(id, name, max, make) {
  rules[id] = [name, max, make];
}
const ascending = (n, a = 0) => series(n, (i) => i + a);
const at = (n, a) => a % n;
rule(75, 'Shuffled unequal color counts', 300, (n, a, s) => {
  const ordered = series(n, (i) => (i + a) % 3).sort();
  return [[shuffled(ordered, s)], ordered];
});
for (const [id, allowed] of [
  [26, 1],
  [80, 2],
])
  rule(id, 'Sorted runs straddle the retained duplicate count', 160, (n, a) => {
    const values = ascending(n, -80);
    return [
      [values.flatMap((v, i) => fill(1 + ((i + a) % 5), v))],
      values.flatMap((v, i) => fill(Math.min(allowed, 1 + ((i + a) % 5)), v)),
    ];
  });
rule(443, 'Alternating one- and multi-digit run counts', 120, (n, a) => {
  const chars = series(n, (i) => String.fromCharCode(97 + (i % 20)));
  const lens = chars.map((_, i) => 1 + ((i + a) % 15));
  return [
    [chars.flatMap((c, i) => fill(lens[i], c))],
    chars.flatMap((c, i) => [c, ...(lens[i] === 1 ? '' : String(lens[i]))]),
  ];
});
rule(88, 'Two sorted inputs with interleaved ranks', 100, (n, a) => {
  const x = series(n, (i) => 2 * i - a),
    y = series(n, (i) => 2 * i + 1 - a);
  return [[[...x, ...fill(n, 0)], n, y, n], ascending(2 * n, -a)];
});
rule(350, 'Shuffled multisets share only the shorter multiplicities', 900, (n, a, s) => {
  const x = series(n, (i) => i % a),
    y = series(n, (i) => i % (a + 1));
  return [
    [shuffled(x, s), shuffled(y, s + 1)],
    series(a, (k) =>
      fill(Math.min(x.filter((v) => v === k).length, y.filter((v) => v === k).length), k),
    ).flat(),
  ];
});
rule(53, 'Central run of gains excludes both losing endpoints', 80000, (n, a) => [
  [[-a, ...fill(n, a), -a]],
  n * a,
]);
rule(238, 'All signs except one zero', 65000, (n, a) => {
  const zeros = at(n, a);
  return [[series(n, (i) => (i === zeros ? 0 : -1))], series(n, (i) => (i === zeros ? (n % 2 ? 1 : -1) : 0))];
});
rule(135, 'Strictly ascending ratings force a staircase', 30000, (n, a) => [[ascending(n, a)], triangle(n)]);
rule('EPI-multiply', 'Signed power of ten shifts the nonzero digits', 90, (n, a) => {
  const digits = Array.from(String(137 * a), Number),
    sign = a % 2 ? -1 : 1;
  return [
    [[sign, ...fill(n, 0)], digits],
    [sign * digits[0], ...digits.slice(1), ...fill(n, 0)],
  ];
});
rule('EPI-advance', 'Compulsory unit steps encounter an interior gap', 8500, (n, a) => [
  [series(n, (i) => (i === n - 2 && a % 2 ? 0 : 1))],
  a % 2 === 0,
]);
rule('EPI-alternating', 'Shuffled pairs with duplicate valleys', 8500, (n, a, s) => {
  const nums = series(n, (i) => (i % 2 ? a : 0));
  return [[shuffled(nums, s)], nums];
});
rule(167, 'Only negative and positive endpoints cancel', 20000, (n, a) => [
  [[-a, ...fill(n, 0), 2 * a], a],
  [1, n + 2],
]);
rule(125, 'Punctuation and mixed case across a long palindrome', 50000, (n, a) => [
  ['a,'.repeat(n) + '!' + (a % 2 ? 'B' : 'A') + 'A'.repeat(n - 1)],
  a % 2 === 0,
]);
rule(11, 'Higher walls at each end bound a flat basin', 80000, (n, a) => [
  [[a + 2, ...fill(n, 1), a + 1]],
  (n + 1) * (a + 1),
]);
rule(15, 'Shuffled groups with three distinct values and duplicate zeros', 2800, (n, a, s) => [
  [shuffled([-a, a, ...fill(n, 0)], s)],
  n < 3
    ? [[-a, 0, a]]
    : [
        [-a, 0, a],
        [0, 0, 0],
      ],
]);
rule(1480, 'Alternating signs cancel in every even prefix', 1000, (n, a) => [
  [series(n, (i) => (i % 2 ? -a : a))],
  series(n, (i) => (i % 2 ? 0 : a)),
]);
rule(560, 'Repeated prefix sums of alternating signs', 18000, (n, a) => {
  const even = Math.floor(n / 2) + 1,
    odd = Math.ceil(n / 2);
  return [[series(n, (i) => (i % 2 ? -a : a)), 0], triangle(even - 1) + triangle(odd - 1)];
});
rule(525, 'One contiguous block of each bit', 45000, (n, a) => [[[...fill(n, 0), ...fill(n + a, 1)]], 2 * n]);
rule(523, 'The only multiple of a larger divisor is absent', 70000, (n, a) => [
  [fill(n, a), n * a + 1],
  false,
]);
rule(930, 'Only intervals of exact target length qualify', 30000, (n, a) => {
  const k = 1 + at(n, a);
  return [[fill(n, 1), k], n - k + 1];
});
rule(643, 'Only the final full window contains a single gain', 60000, (n, a) => {
  const k = 1 + at(n, a);
  return [[[...fill(n - 1, -a), a], k], (a - (k - 1) * a) / k];
});
rule(209, 'Ceiling division determines the shortest positive window', 70000, (n, a) => [
  [n * a - 1, fill(n, a)],
  Math.ceil((n * a - 1) / a),
]);
rule(704, 'Locate a gap in an arithmetic progression', 8500, (n, a) => {
  const x = series(n, (i) => 2 * i - n),
    i = at(n, a);
  return [[x, x[i] + (a % 2)], a % 2 ? -1 : i];
});
rule(278, 'Threshold near an endpoint of the version range', 2147483647, (n, a) => [
  [n, Math.max(1, n - a)],
  Math.max(1, n - a),
]);
rule(33, 'A rotated progression with alternating hit and miss', 4800, (n, a) => {
  const x = series(n, (i) => 2 * ((i + a) % n)),
    i = at(n, 3 * a);
  return [[x, x[i] + (a % 2)], a % 2 ? -1 : i];
});
rule(875, 'Equal piles with exactly a whole number of hours each', 9000, (n, a) => [
  [fill(n, 7 * a + 1), 7 * n],
  a + 1,
]);
rule(153, 'Minimum occurs strictly after the rotation boundary', 4900, (n, a) => [
  [series(n, (i) => ((i + a) % n) - a)],
  -a,
]);
rule(1011, 'All parcels weigh equally across limited shipping days', 45000, (n, a) => {
  const d = 1 + at(n, a);
  return [[fill(n, a), d], Math.ceil(n / d) * a];
});
rule(56, 'Shuffled intervals meet exactly at common endpoints', 9000, (n, a, s) => [
  [
    shuffled(
      series(n, (i) => [i, i + 1]),
      s,
    ),
  ],
  [[0, n]],
]);
rule(57, 'A single interval joins the entire sorted sequence', 8500, (n, a) => [
  [series(n, (i) => [3 * i + a, 3 * i + a + 1]), [a, 3 * n + a]],
  [[a, 3 * n + a]],
]);
rule(435, 'Equal-length intervals overlap only their neighbors', 45000, (n, a) => [
  [series(n, (i) => [i - a, i - a + 2])],
  Math.floor(n / 2),
]);
rule(986, 'Each interval intersects its partner at a single endpoint', 1000, (n, a) => [
  [series(n, (i) => [4 * i + a, 4 * i + a + 1]), series(n, (i) => [4 * i + a + 1, 4 * i + a + 2])],
  series(n, (i) => [4 * i + a + 1, 4 * i + a + 1]),
]);
rule(1482, 'Separated early flowers cannot form any adjacent pair', 80000, (n, a) => [
  [series(n, (i) => (i % 2 ? a + 5 : a)), Math.floor(n / 2), 2],
  a + 5,
]);
rule(1552, 'Equally spaced baskets, every position is occupied', 50000, (n, a, s) => [
  [
    shuffled(
      series(n, (i) => (i + 1) * a),
      s,
    ),
    n,
  ],
  a,
]);
rule(410, 'The largest bucket holds the ceiling average count', 1000, (n, a) => {
  const k = 1 + at(n, a);
  return [[fill(n, a), k], Math.ceil(n / k) * a];
});
rule(4, 'Interleaved every-other rank in two sorted arrays', 1000, (n, a) => [
  [series(n, (i) => 2 * i - a), series(n, (i) => 2 * i + 1 - a)],
  n - 0.5 - a,
]);
rule(1074, 'Every single cell and no larger rectangle hits the target', 35, (n, a) => [
  [grid(n, n, () => a), a],
  n * n,
]);
rule(283, 'Zero removal preserves the remaining signed sequence', 10000, (n, a) => {
  const x = series(n, (i) => (i % 3 === 0 ? 0 : i - a));
  const y = x.filter((v) => v !== 0);
  return [[x], [...y, ...fill(n - y.length, 0)]];
});
rule(42, 'Alternating columns retain known water between external walls', 17000, (n, a) => {
  const h = series(n, (i) => (i % 2 ? a : 0));
  return [[[a, ...h, a]], Math.ceil(n / 2) * a];
});
rule(496, 'Each next larger value lies just after its index', 980, (n, a, s) => {
  const all = ascending(n, a),
    subset = shuffled(all, s).slice(0, Math.ceil(n / 2));
  return [[subset, all], subset.map((x) => (x === a + n - 1 ? -1 : x + 1))];
});
rule(739, 'Multiple equal plateaus followed by periodic hot days', 70000, (n, a) => {
  const width = a + 1,
    temps = series(n, (i) => (i % width === width - 1 ? 90 : 40));
  return [
    [temps],
    temps.map((t, i) => (t === 90 || i + width - 1 - (i % width) >= n ? 0 : width - 1 - (i % width))),
  ];
});
rule(503, 'A single maximum dominates a circular plateau', 9000, (n, a) => {
  const p = at(n, a);
  return [[series(n, (i) => (i === p ? a + 1 : a))], series(n, (i) => (i === p ? -1 : a + 1))];
});
rule(907, 'Single lower value controls every interval crossing its position', 29000, (n, a) => {
  const p = at(n, a);
  return [[series(n, (i) => (i === p ? 1 : a + 1))], ((a + 1) * triangle(n) - a * (p + 1) * (n - p)) % MOD];
});
rule(84, 'One zero divides two flat rectangles', 49000, (n, a) => [
  [[...fill(n, a), 0, ...fill(n - 1, a + 1)]],
  Math.max(n * a, (n - 1) * (a + 1)),
]);
rule(85, 'One empty column splits two full rectangular regions', 145, (n, a) => [
  [grid(n, n, (r, c) => (c === at(n, a) ? '0' : '1'))],
  n * Math.max(at(n, a), n - 1 - at(n, a)),
]);
rule(402, 'Remove a high prefix before identical low digits', 45000, (n, a) => [
  ['9'.repeat(n) + '1'.repeat(a), n],
  '1'.repeat(a),
]);
rule(455, 'Only the smaller children can eat these cookies', 15000, (n, a) => [
  [[...fill(n, a), ...fill(n, a + 1)], fill(2 * n, a)],
  n,
]);
rule(860, 'A final expensive bill probes the remaining change', 30000, (n, a) => [
  [[...series(2 * n, (i) => (i % 2 ? 10 : 5)), ...(a % 2 ? [20] : [5, 5, 5, 20])]],
  a % 2 === 0,
]);
rule(55, 'A single zero blocks compulsory unit jumps', 9500, (n, a) => [
  [series(n, (i) => (i === Math.min(n - 2, a) && a % 2 ? 0 : 1))],
  a % 2 === 0,
]);
rule(45, 'Uniform jump length gives an exact ceiling', 9900, (n, a) => [
  [fill(n, a)],
  Math.ceil((n - 1) / a),
]);
rule(134, 'Exactly one station funds the complete circuit', 50000, (n, a) => {
  const p = at(n, a);
  return [[series(n, (i) => (i === p ? a : 0)), series(n, (i) => (i === (p + n - 1) % n ? a : 0))], p];
});
rule(23, 'Disjoint sorted runs interleave across lists', 300, (n, a) => [
  [series(n, (i) => [i - a, n + i - a])],
  ascending(2 * n, -a),
]);
rule(215, 'Shuffled ranks including repeated equal values', 40000, (n, a, s) => {
  const x = series(n, (i) => Math.floor(i / 4) - 2000),
    k = 1 + at(n, a * 3);
  return [[shuffled(x, s), k], x[n - k]];
});
rule(347, 'There is one strictly most-frequent item', 25000, (n, a, s) => [
  [shuffled([...fill(n, a), ...fill(n - 1, -a)], s), 1],
  [a],
]);
rule(973, 'Distinct distances remove all boundary ties', 6200, (n, a, s) => {
  const points = series(n, (i) => [i, a]),
    k = 1 + at(n, a);
  return [[shuffled(points, s), k], points.slice(0, k)];
});
rule(1046, 'Equal stones cancel in pairs', 30, (n, a) => [[fill(n, a)], (n % 2) * a]);
rule(373, 'All lowest pairs use the unique smallest element of the second array', 8000, (n, a) => {
  const x = ascending(n, a),
    k = 1 + at(n, a);
  return [[x, [0, 100000], k], x.slice(0, k).map((v) => [v, 0])];
});
rule(378, 'Distinct sorted row-major ranks', 180, (n, a) => {
  const k = 1 + at(n * n, a * 7);
  return [[grid(n, n, (r, c) => a + r * n + c), k], a + k - 1];
});
rule(692, 'Frequency ties require lexical ordering', 220, (n, a) => [
  [[...fill(n, 'zed'), ...fill(n, 'ant'), ...fill(a, 'dog')], 3],
  ['ant', 'dog', 'zed'].sort((x, y) => (y === 'dog' ? a : n) - (x === 'dog' ? a : n) || x.localeCompare(y)),
]);
rule(621, 'Cooling down after repeated identical tasks', 10000, (n, a) => [
  [fill(n, 'A'), a],
  1 + (n - 1) * (a + 1),
]);
rule(767, 'Exact alternation forced by the extra copy', 245, (n, a) => {
  const c = String.fromCharCode(98 + a);
  return [['a'.repeat(n) + c.repeat(n - 1)], ('a' + c).repeat(n - 1) + 'a'];
});
rule(871, 'Every stop is required at its exact arrival distance', 500, (n, a) => [
  [(n + 1) * a, a, series(n, (i) => [(i + 1) * a, a])],
  n,
]);
rule(502, 'The current profit unlocks exactly one new project', 45000, (n, a) => [
  [n, 0, fill(n, a), series(n, (i) => i * a)],
  n * a,
]);
rule(632, 'A common right endpoint gives a zero-width range', 2500, (n, a) => [
  [series(n, (i) => [-n - i, a])],
  [a, a],
]);
rule(20, 'Late incorrect closer after repeated nested pairs', 4900, (n, a) => [
  ['('.repeat(n) + ')'.repeat(n - 1) + (a % 2 ? ']' : ')')],
  a % 2 === 0,
]);
rule(150, 'Left-associative subtraction in postfix notation', 4500, (n, a) => [
  [[String(a), ...series(n, () => ['1', '-']).flat()]],
  a - n,
]);
rule(735, 'One equal-sized opposing asteroid cancels each arrival', 4900, (n, a) => [
  [[...fill(n, a), ...fill(n, -a)]],
  [],
]);
rule(921, 'Only unmatched outer closers require additions', 450, (n, a) => [
  [')'.repeat(a) + '('.repeat(n) + ')'.repeat(n)],
  a,
]);
rule(946, 'A late inversion violates stack access order', 950, (n, a) => {
  const x = ascending(n);
  return [[x, n < 3 || a % 2 === 0 ? [...x].reverse() : [2, 0, 1, ...x.slice(3)]], n < 3 || a % 2 === 0];
});
rule(71, 'Parent segments cancel repeated directory components', 400, (n, a) => [
  ['/' + 'a/../'.repeat(n) + 'z'.repeat(a)],
  '/' + 'z'.repeat(a),
]);
rule(394, 'Repeated text inside nested encoded groups', 90, (n, a) => [
  [n + '[' + a + '[ab]]'],
  'ab'.repeat(n * a),
]);
rule(636, 'Repeated calls of the same function each last one inclusive timestamp', 245, (n, a) => [
  [1, series(n, (i) => ['0:start:' + i * a, '0:end:' + i * a]).flat()],
  [n],
]);
rule(227, 'Repeated products with a trailing subtraction', 18000, (n, a) => [
  [('2*' + a + '+').repeat(n) + '0-1'],
  2 * a * n - 1,
]);
rule(224, 'Repeated subtraction of a grouped negative', 17000, (n, a) => [
  ['0' + ('-(' + a + '-' + (a + 1) + ')').repeat(n)],
  n,
]);
rule(862, 'A single positive suffix follows a negative plateau', 80000, (n, a) => [
  [[...fill(n, -a), a + 1], a + 1],
  1,
]);
rule(1438, 'The high outlier splits two flat windows', 45000, (n, a) => [
  [[...fill(n, a), 3 * a, ...fill(n - 1, a)], a],
  n,
]);
rule(649, 'Each alternating senator bans the opposite party next', 4900, (n, a) => [
  [(a % 2 ? 'RD' : 'DR').repeat(n)],
  a % 2 ? 'Radiant' : 'Dire',
]);
rule(912, 'Shuffled signed values retain all duplicate counts', 30000, (n, a, s) => {
  const x = series(n, (i) => Math.floor(i / 3) - a);
  return [[shuffled(x, s)], x];
});
rule(148, 'Shuffled linked nodes retain all duplicate counts', 22000, (n, a, s) => {
  const x = series(n, (i) => Math.floor(i / 3) - a);
  return [[shuffled(x, s)], x];
});
rule(24, 'Swap every complete pair and leave the odd tail', 100, (n, a) => {
  const x = series(n, (i) => (i + a) % 100);
  return [[x], x.map((v, i) => (i % 2 ? x[i - 1] : (x[i + 1] ?? v)))];
});
rule(451, 'Two different frequencies force the output order', 80000, (n, a) => [
  ['ab'.repeat(n) + 'b'.repeat(a)],
  'b'.repeat(n + a) + 'a'.repeat(n),
]);
rule(179, 'A common prefix needs concatenation order, not numeric order', 98, (n, a, s) => {
  const x = (a % 9) + 1;
  return [
    [shuffled([...fill(n, x), 10 * x + 1, 10 * x], s)],
    String(x).repeat(n) + String(10 * x + 1) + String(10 * x),
  ];
});
rule(448, 'A permutation with one replaced by another value', 70000, (n, a, s) => {
  const miss = 1 + at(n, a),
    dup = (miss % n) + 1,
    x = ascending(n, 1);
  x[miss - 1] = dup;
  return [[shuffled(x, s)], [miss]];
});
rule(41, 'Decorated positive prefix with one missing interior slot', 72000, (n, a, s) => {
  const miss = 1 + at(n, a);
  return [[shuffled([...ascending(n, 1).filter((x) => x !== miss), -a, 0], s)], miss];
});
rule(324, 'Only strict alternation separates the two value groups', 24000, (n, a, s) => {
  const x = series(2 * n - 1, (i) => (i % 2 ? a + 1 : a));
  return [[shuffled(x, s)], x];
});
rule(315, 'Strictly smaller counts on grouped descending values', 30000, (n, a) => {
  const x = series(n, (i) => Math.floor((n - 1 - i) / 4) - a);
  return [[x], x.map((v) => 4 * (v + a))];
});
rule(493, 'Every pair of equal negative numbers is a reverse pair', 45000, (n, a) => [
  [fill(n, -a)],
  triangle(n - 1),
]);
rule(327, 'Enumerate the intervals of a single exact length', 75000, (n, a) => {
  const k = 1 + at(n, a);
  return [[fill(n, a), k * a, k * a], n - k + 1];
});
export const arrayCases = (id) => familyCases(rules[id]);
