import { series, fill, grid, triangle, choose, MOD, familyCases } from './family.js';
const rules = {};
function rule(ids, name, limit, make) {
  for (const id of [].concat(ids)) rules[id] = [name, limit, make];
}
const alt = (n, a, b) => series(n, (i) => (i % 2 ? b : a));
const star = (n) => series(n - 1, (i) => [0, i + 1]);
const runs = (n, a) => series(n, (i) => (i % 2 ? a + 1 : a));
const fib = (n) => {
  let x = 0,
    y = 1;
  for (let i = 0; i < n; i++) [x, y] = [y, x + y];
  return x;
};
const modpow = (x, n) => Number(BigInt(x) ** BigInt(n) % 1000000007n);
rule([121, 2016], 'Repeated buying and selling opportunities', 1000, (n, a) => [[alt(n, a, 3 * a)], 2 * a]);
rule(122, 'Separated rises with identical gain', 30000, (n, a) => [
  [alt(n, a, 3 * a)],
  Math.floor(n / 2) * 2 * a,
]);
rule(123, 'Best two of repeated independent trades', 5000, (n, a) => [
  [alt(n, a, 3 * a)],
  Math.min(2, Math.floor(n / 2)) * 2 * a,
]);
rule(714, 'Trade gain just exceeds the fee', 5000, (n, a) => [
  [alt(n, a, 3 * a), 2 * a - 1],
  Math.floor(n / 2),
]);
rule(188, 'Transaction cap versus alternating prices', 1000, (n, a) => [
  [a, alt(n, a, 3 * a)],
  Math.min(a, Math.floor(n / 2)) * 2 * a,
]);
rule(309, 'A cooldown consumes every other entry opportunity', 2000, (n, a) => [
  [alt(n, a, 3 * a)],
  Math.floor((n + 2) / 4) * 2 * a,
]);
rule(124, 'Uniform complete binary tree, leaf-to-leaf path', 12, (n, a) => [
  [fill(2 ** n - 1, a)],
  (2 * n - 1) * a,
]);
rule(337, 'Uniform complete tree, alternating levels selected', 12, (n, a) => [
  [fill(2 ** n - 1, a)],
  series(Math.ceil(n / 2), (i) => 2 ** (n - 1 - 2 * i) * a).reduce((x, y) => x + y),
]);
rule(968, 'Cameras below each third level of a complete tree', 9, (n) => [
  [fill(2 ** n - 1, 0)],
  series(Math.floor((n + 1) / 3), (i) => 2 ** (n - 2 - 3 * i)).reduce((x, y) => x + y, 0) +
    (n % 3 === 1 ? 1 : 0),
]);
rule(152, 'Zero separates independent negative pairs', 18000, (n, a) => {
  const b = 1 + (a % 9);
  return [[series(n, (i) => (i % 3 === 2 ? 0 : -b))], b * b];
});
rule(32, 'Discard unmatched closers before a nested suffix', 12000, (n, a) => [
  [')'.repeat(a) + '('.repeat(n) + ')'.repeat(n)],
  2 * n,
]);
rule([1696, 1425], 'Profits separated by one bad landing', 50000, (n, a) => [
  [series(2 * n - 1, (i) => (i % 2 ? -3 * a : a)), 2],
  n * a,
]);
rule(139, 'Overlapping dictionary prefixes leave an uncovered suffix', 280, (n, a) => [
  ['a'.repeat(n) + (a % 2 ? 'b' : ''), series(12, (i) => 'a'.repeat(i + 1))],
  a % 2 === 0,
]);
rule(5, 'Unique central palindrome', 490, (n, a) => {
  const c = String.fromCharCode(97 + a);
  const s = 'a'.repeat(n) + c + 'a'.repeat(n);
  return [[s], s];
});
rule(647, 'Two disjoint homogeneous runs', 500, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a)],
  triangle(n) + triangle(a),
]);
rule(198, 'Linear street of equal houses', 100, (n, a) => [[fill(n, a)], Math.ceil(n / 2) * a]);
rule(213, 'Circular street of equal houses', 100, (n, a) => [[fill(n, a)], Math.floor(n / 2) * a]);
rule(70, 'Count step sequences by number of double steps', 45, (n) => [
  [n],
  series(Math.floor(n / 2) + 1, (k) => choose(n - k, k)).reduce((x, y) => x + y),
]);
rule(2874, 'A low interior value separates two equal peaks', 50000, (n, a) => [
  [[3 * a, ...fill(n, 1), 3 * a]],
  (3 * a - 1) * 3 * a,
]);
rule(1014, 'Best-distance penalty across equal attractions', 50000, (n, a) => [[fill(n, a)], 2 * a - 1]);
rule(413, 'Every length-three-or-longer interval is arithmetic', 5000, (n, a) => [
  [fill(n, a)],
  triangle(n - 2),
]);
rule(983, 'Weekly and monthly passes priced above single tickets', 365, (n, a) => [
  [series(n, (i) => i + 1), [a, 7 * a + 1, 30 * a + 1]],
  n * a,
]);
rule(91, 'Forced two-digit tokens separated by zeros', 50, (n, a) => [[(a % 2 ? '10' : '20').repeat(n)], 1]);
rule(978, 'A final tie stops a turbulent run', 30000, (n, a) => [[[...runs(n, a), runs(n, a).at(-1)]], n]);
rule(3101, 'An equal midpoint splits two alternating runs', 40000, (n, a) => {
  const first = alt(n, 0, 1),
    m = a + 1;
  return [[[...first, ...alt(m, first.at(-1), 1 - first.at(-1))]], triangle(n) + triangle(m)];
});
rule(1759, 'Two homogeneous runs separated by one character', 40000, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a) + 'a'.repeat(n)],
  (2 * triangle(n) + triangle(a)) % MOD,
]);
rule(1186, 'Deleting the solitary loss joins both profit runs', 20000, (n, a) => [
  [[...fill(n, a), -a * 3, ...fill(n, a)]],
  2 * n * a,
]);
rule(1567, 'The solitary negative separates two positive runs', 35000, (n, a) => [
  [[...fill(n, a), -a, ...fill(n - 1, a)]],
  n,
]);
rule(221, 'Full rectangle with shorter side limiting the square', 140, (n, a) => [
  [grid(n, n + a, () => '1')],
  n * n,
]);
rule(120, 'Each row has a cheap left edge', 170, (n, a) => [
  [series(n, (r) => series(r + 1, (c) => (c ? a + 1 : a)))],
  n * a,
]);
rule(64, 'Paths of fixed length through equal nonnegative weights', 150, (n, a) => [
  [grid(n, n + a, () => a)],
  (2 * n + a - 1) * a,
]);
rule(63, 'Only a boundary corridor is open', 100, (n, a) => [
  [grid(n, n, (r, c) => Number(r !== 0 && c !== n - 1) || (a % 2 && r === 0 && c === n - 1 ? 1 : 0))],
  a % 2 ? 0 : 1,
]);
rule(62, 'Narrow grid with two vertical moves', 100, (n) => [[3, n], choose(n + 1, 2)]);
rule(376, 'Alternating high and low values', 1000, (n, a) => [[alt(n, a, 2 * a)], n]);
rule(1911, 'Alternate troughs and peaks, choose peak first', 80000, (n, a) => [
  [alt(n, 2 * a, a)],
  (Math.ceil(n / 2) + 1) * a,
]);
rule(1749, 'Same-sign array maximizes full-range magnitude', 70000, (n, a) => [
  [fill(n, a % 2 ? a : -a)],
  n * a,
]);
rule(416, 'Equal weights split exactly at even counts', 200, (n, a) => [[fill(n, a)], n % 2 === 0]);
rule(518, 'Count allocations between a unit and larger denomination', 5000, (n, a) => [
  [n, [1, a + 1]],
  1 + Math.floor(n / (a + 1)),
]);
rule(322, 'Optimal change uses the maximum count of large coins', 9000, (n, a) => [
  [[1, a + 1], n],
  Math.floor(n / (a + 1)) + (n % (a + 1)),
]);
rule(174, 'Every cell drains a fixed quantity of health', 100, (n, a) => [
  [grid(n, n, () => -a)],
  1 + (2 * n - 1) * a,
]);
rule(879, 'Capacity permits at most two equally profitable jobs', 100, (n, a) => [
  [2, 1, fill(n, 1), fill(n, a)],
  n + choose(n, 2),
]);
rule(474, 'Each selected string consumes both budgets equally', 500, (n, a) => [
  [fill(n, '01'), a, 2 * a],
  Math.min(a, n),
]);
rule(377, 'A single denomination must divide the target', 1000, (n, a) => [[[a], n], Number(n % a === 0)]);
rule(1049, 'Equal stones cancel in pairs', 30, (n, a) => [[fill(n, a)], (n % 2) * a]);
rule(494, 'Each zero doubles the sign choices', 20, (n, a) => [[[a, ...fill(n - 1, 0)], a], 2 ** (n - 1)]);
rule(1043, 'Constant partitions have the same contribution', 500, (n, a) => [
  [fill(n, a), Math.min(a, n)],
  n * a,
]);
rule(1335, 'Daily maximum is fixed independently of cut positions', 260, (n, a) => {
  const d = 1 + (a % Math.min(n, 10));
  return [[fill(n, 3 * a), d], 3 * a * d];
});
rule(1105, 'Equal-width books force fixed shelf capacity', 1000, (n, a) => [
  [fill(n, [1, a]), a],
  Math.ceil(n / a) * a,
]);
rule(300, 'Descending list followed by one higher value', 2000, (n, a) => [
  [[...series(n, (i) => n - i + a), n + a + 1]],
  2,
]);
rule(1278, 'Each alternating odd-length piece is palindromic', 99, (n, a) => {
  const len = n % 2 ? n : n - 1;
  return [[alt(len, 'a', 'b').join(''), 1], 0];
});
rule(1143, 'Two reversed blocks compete in the common subsequence', 400, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a), 'b'.repeat(a) + 'a'.repeat(n)],
  Math.max(n, a),
]);
rule(354, 'Shared widths force a single envelope', 30000, (n, a) => [[series(n, (i) => [a, i + 1])], 1]);
rule(1035, 'Reversed blocks of equal labels', 400, (n, a) => [
  [
    [...fill(n, 1), ...fill(a, 2)],
    [...fill(a, 2), ...fill(n, 1)],
  ],
  Math.max(n, a),
]);
rule(115, 'Choose two positions among repeated characters', 850, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a), 'aa'],
  choose(n, 2),
]);
rule(1218, 'Repeated blocks of an arithmetic progression', 8000, (n, a) => [
  [[...series(n, (i) => i), ...series(n, (i) => i)], 1],
  n,
]);
rule(1048, 'Each insertion lengthens one shared root', 16, (n, a) => {
  const c = String.fromCharCode(97 + a);
  return [[series(n, (i) => c.repeat(i + 1)).reverse()], n];
});
rule(1027, 'Repeated equal terms form a zero-difference progression', 800, (n, a) => [[fill(n, a)], n]);
rule(873, 'All entries exceed half the maximum, so none can sum to another', 800, (n, a) => [
  [series(n + 1, (i) => n + i + a)],
  0,
]);
rule(673, 'Equal entries each form a distinct maximal subsequence', 1600, (n, a) => [[fill(n, a)], n]);
rule(72, 'Replace every character and insert the excess', 350, (n, a) => [
  ['a'.repeat(n), 'b'.repeat(n + a)],
  n + a,
]);
rule(583, 'Disjoint alphabets require deleting both texts', 350, (n, a) => [
  ['a'.repeat(n), 'b'.repeat(n + a)],
  2 * n + a,
]);
rule(97, 'Repeated sources with one optional unexpected character', 100, (n, a) => [
  ['a'.repeat(n), 'b'.repeat(n), 'ab'.repeat(n - 1) + (a % 2 ? 'ac' : 'ba')],
  a % 2 === 0,
]);
rule(392, 'Last required character lies after a long unrelated prefix', 9000, (n, a) => [
  ['ab', 'c'.repeat(n) + (a % 2 ? 'ba' : 'ab')],
  a % 2 === 0,
]);
rule(646, 'Touching intervals cannot both appear in the strict chain', 800, (n, a) => [
  [series(n, (i) => [i - a, i - a + 1])],
  Math.ceil(n / 2),
]);
rule(2501, 'Fixed square chain surrounded by equal distractors', 50000, (n, a) => [
  [[...fill(n, 3), 2, 4, 16, 256, ...(a % 2 ? [65536] : [])]],
  4 + (a % 2),
]);
rule(368, 'No two distinct integers in this interval divide one another', 500, (n, a) => [
  [series(n, (i) => n + i + a)],
  [n + a],
]);
rule(2367, 'Arithmetic triplets in consecutive integers', 180, (n, a) => [
  [series(n + 1, (i) => i), a],
  Math.max(n + 1 - 2 * a, 0),
]);
rule(44, 'Mandatory suffix following a wildcard', 900, (n, a) => [
  ['a'.repeat(n) + 'b', 'a*' + (a % 2 ? 'b' : 'c')],
  a % 2 === 1,
]);
rule(10, 'Starred prefix followed by a mandatory final token', 19, (n, a) => [
  ['a'.repeat(n) + 'b', 'a*' + (a % 2 ? 'b' : 'a')],
  a % 2 === 1,
]);
rule(132, 'Two homogeneous blocks use exactly one cut', 470, (n, a) => [['a'.repeat(n) + 'b'.repeat(a)], 1]);
rule(516, 'A complete palindrome is its longest subsequence', 390, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a) + 'a'.repeat(n)],
  2 * n + a,
]);
rule('GFG-mcm', 'Equal square matrices have constant cost per multiplication', 34, (n, a) => [
  [fill(n + 1, a)],
  (n - 1) * a ** 3,
]);
rule(1039, 'Congruent triangle weights for every triangulation', 50, (n, a) => [
  [fill(n + 1 > 50 ? 50 : n + 1, a)],
  (Math.min(n + 1, 50) - 2) * a ** 3,
]);
rule(1547, 'Every equally spaced cut level splits its segment in half', 6, (n, a) => {
  const m = 2 ** n;
  return [[m * a, series(m - 1, (i) => (i + 1) * a)], m * a * n];
});
rule(312, 'Only the final two bursts touch outside neighbors', 90, (n, a) => [
  [fill(n, a)],
  (n - 2) * a ** 3 + a * a + a,
]);
rule(1130, 'All n-1 internal nodes have the same product', 40, (n, a) => [[fill(n, a)], (n - 1) * a * a]);
rule(664, 'Two separated letter runs need exactly two turns', 80, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a)],
  2,
]);
rule(1000, 'Only one legal merge size consumes the entire pile array', 30, (n, a) => [
  [fill(n, a), n],
  n * a,
]);
rule(546, 'A single color yields a quadratic reward', 100, (n, a) => [[fill(n, a)], n * n]);
rule(740, 'A gap between two values keeps both earnings', 10000, (n, a) => [
  [alt(n, a, a + 2)],
  n * a + 2 * Math.floor(n / 2),
]);
rule(2008, 'Trips share endpoints without losing any passenger', 10000, (n, a) => [
  [n + 1, series(n, (i) => [i + 1, i + 2, a])],
  n * (1 + a),
]);
rule(1235, 'A set of jobs shares the exact same interval', 20000, (n, a) => [
  [fill(n, 1), fill(n, 2), series(n, (i) => 1 + (i % a))],
  Math.min(a, n),
]);
rule(2054, 'Every event overlaps the others', 20000, (n, a) => [
  [series(n, (i) => [1, 2, 1 + (i % a)])],
  Math.min(a, n),
]);
rule(943, 'A unique directed overlap chain', 12, (n, a) => {
  const letters = 'abcdefghijklmnopqrstuvwxyz'.slice(a - 1, a + n);
  return [[series(n, (i) => letters.slice(i, i + 2)).reverse()], letters];
});
rule(698, 'Four permutations of a complete, equally weighted group', 4, (n, a) => [
  [series(n * 4, (i) => a + (i % n)), 4],
  true,
]);
rule(1155, 'Only one way to reach the minimum die total', 30, (n, a) => [
  [n, a + 1, n - (a % 2)],
  a % 2 ? 0 : 1,
]);
rule(1289, 'Each row minimum alternates between columns', 150, (n, a) => [
  [grid(n, n, (r, c) => (c === r % 2 ? -a : a))],
  -n * a,
]);
rule(464, 'Parity determines the winner when all numbers are needed', 20, (n, a) => [
  [n, triangle(n) + (a % 2)],
  a % 2 ? false : n % 2 === 1,
]);
rule(473, 'Four equal pairs make identical side lengths', 13, (n, a) => [[[n, a, n, a, n, a, n, a]], true]);
rule(847, 'A star walk revisits the center between leaves', 12, (n) => [
  [[series(n - 1, (i) => i + 1), ...series(n - 1, () => [0])]],
  Math.max(1, 2 * n - 4),
]);
rule(1125, 'One singleton specialist per required skill', 14, (n, a) => {
  const s = series(n, (i) => String.fromCharCode(97 + i));
  return [[s, [...fill(a, []), ...s.map((x) => [x])]], series(n, (i) => a + i)];
});
rule(486, 'Even-length symmetric piles permit a tie', 10, (n, a) => [[fill(2 * n, a)], true]);
rule(877, 'A dominant end pile exceeds the rest combined', 200, (n, a) => [
  [[2 * n, ...fill(2 * n - 1, 1)]],
  true,
]);
rule(741, 'Only one open path through the blocked square', 45, (n, a) => [
  [grid(n, n, (r, c) => (r === 0 || c === n - 1 ? 1 : -1))],
  2 * n - 1,
]);
rule(931, 'Each row has one connected low-cost diagonal cell', 100, (n, a) => [
  [grid(n, n, (r, c) => (r === c ? -a : a))],
  -n * a,
]);
rule(1690, 'Equal stones cancel in alternating turns', 350, (n, a) => [[fill(n, a)], Math.floor(n / 2) * a]);
rule(1406, 'Every move scores zero except the first stone', 5000, (n, a) => [
  [[a, ...fill(n - 1, 0)]],
  'Alice',
]);
rule(329, 'Strict ascent can move only down or right', 130, (n, a) => [
  [grid(n, n, (r, c) => a * (r + c))],
  2 * n - 1,
]);
rule(1463, 'Positive reward only on the two outside columns', 60, (n, a) => [
  [grid(n, n, (r, c) => (c === 0 || c === n - 1 ? a : 0))],
  2 * n * a,
]);
rule(1857, 'A star DAG has paths of at most two nodes', 12000, (n, a) => [
  ['a' + (a % 2 ? 'a' : 'b').repeat(n - 1), star(n)],
  a % 2 ? 2 : 1,
]);
rule(2581, 'Every guessed edge faces out from the star center', 8000, (n, a) => [
  [star(n), star(n), n - 1],
  1,
]);
rule(2858, 'Only the incoming edge to a leaf root needs reversing', 8000, (n) => [
  [n, star(n)],
  [0, ...fill(n - 1, 1)],
]);
rule(834, 'Paths between star leaves pass through the center', 8000, (n) => [
  [n, star(n)],
  [n - 1, ...fill(n - 1, 2 * n - 3)],
]);
rule(1269, 'Two positions allow two choices except the forced final position', 450, (n) => [
  [n, 2],
  modpow(2, n - 1),
]);
rule(576, 'Every exit from a one-cell grid occurs on the first move', 50, (n, a) => [[1, 1, n, 0, 0], 4]);
rule(3241, 'Arrival time on a star depends on destination parity', 8000, (n) => {
  const leaves = series(n - 1, (i) => i + 1);
  return [[star(n)], [n > 2 ? 2 : 1, ...leaves.map((i) => (n === 2 ? 2 : 2 + (i === 2 && n < 5 ? 1 : 2)))]];
});
rule(688, 'One-move knight probability by direct destination enumeration', 25, (n, a) => {
  const r = a % n,
    c = (3 * a) % n;
  const moves = [
    [1, 2],
    [2, 1],
    [-1, 2],
    [2, -1],
    [-1, -2],
    [-2, -1],
    [1, -2],
    [-2, 1],
  ];
  return [
    [n, 1, r, c],
    moves.filter(([x, y]) => x + r >= 0 && x + r < n && y + c >= 0 && y + c < n).length / 8,
  ];
});
rule(837, 'One draw from zero makes winning scores a uniform interval', 9900, (n, a) => [
  [n, 1, Math.min(10000, n + a)],
  n / Math.min(10000, n + a),
]);

// Counting and minimax families use small independent models or structural identities.
rule(787, 'A transfer cap cuts off the only cheap flight chain', 85, (n, a) => {
  const edges = series(n - 1, (i) => [i, i + 1, a]);
  if (n === 2) return [[n, edges, 0, 1, 0], a];
  edges.push([0, n - 1, 10000]);
  const k = a % 2 ? n - 3 : n - 2;
  return [[n, edges, 0, n - 1, k], a % 2 ? 10000 : (n - 1) * a];
});
rule(375, 'Affordable guessing strategies enumerated by first guess', 115, (n) => {
  const cache = new Map();
  function guarantee(lo, hi) {
    if (lo >= hi) return 0;
    const key = lo * (n + 1) + hi;
    if (cache.has(key)) return cache.get(key);
    let best = Infinity;
    for (let i = lo; i <= hi; i++)
      best = Math.min(best, i + Math.max(guarantee(lo, i - 1), guarantee(i + 1, hi)));
    cache.set(key, best);
    return best;
  }
  return [[n], guarantee(1, n)];
});
rule(552, 'Place zero or one absence between independent late-limited records', 8000, (n) => {
  const m = 1000000007n,
    ways = [1n, 2n, 4n];
  for (let i = 3; i <= n; i++) ways[i] = (ways[i - 1] + ways[i - 2] + ways[i - 3]) % m;
  let total = ways[n];
  for (let i = 0; i < n; i++) total = (total + ways[i] * ways[n - 1 - i]) % m;
  return [[n], Number(total)];
});
rule(790, 'First complete vertical cut separates the primitive tilings', 1000, (n) => {
  let ways = [1, 1, 2];
  for (let i = 3; i <= n; i++) ways.push((2 * ways[i - 1] + ways[i - 3]) % MOD);
  return [[n], ways[n]];
});
rule(1140, 'Optimal alternating play across a repeated pile pattern', 70, (n, a) => {
  const piles = series(n, (i) => 1 + ((i * 7 + a) % 11)),
    memo = new Map();
  const sums = [0];
  for (const x of piles) sums.push(sums.at(-1) + x);
  function difference(start, m) {
    if (start === n) return 0;
    const key = start * (n + 1) + m;
    if (memo.has(key)) return memo.get(key);
    let best = -Infinity;
    for (let size = 1; size <= Math.min(2 * m, n - start); size++)
      best = Math.max(best, sums[start + size] - sums[start] - difference(start + size, Math.max(size, m)));
    memo.set(key, best);
    return best;
  }
  return [[piles], (sums[n] + difference(0, 1)) / 2];
});
rule(600, 'All bitstrings through a complete bit width', 29, (n) => [[2 ** n - 1], fib(n + 2)]);
rule(935, 'Count keypad walks by reflection-equivalent starting digits', 5000, (n) => {
  // 1,3,7,9 share a count, as do 2,8 and 4,6; 0 is its own group. 5 is isolated.
  let corner = 1,
    edge = 1,
    side = 1,
    zero = 1;
  for (let i = 1; i < n; i++)
    [corner, edge, side, zero] = [
      (side + edge) % MOD,
      (2 * corner) % MOD,
      (2 * corner + zero) % MOD,
      (2 * side) % MOD,
    ];
  return [[n], (4 * corner + 2 * edge + 2 * side + zero) % MOD];
});
rule(1220, 'Count legal vowel walks by extending the last letter', 17000, (n) => {
  let a = 1,
    e = 1,
    i = 1,
    o = 1,
    u = 1;
  for (let k = 1; k < n; k++)
    [a, e, i, o, u] = [(e + i + u) % MOD, (a + i) % MOD, (e + o) % MOD, i, (i + o) % MOD];
  return [[n], (a + e + i + o + u) % MOD];
});
rule(808, 'Propagate soup-serving probability forward until one pot empties', 80, (n, a) => {
  const ml = (n - 1) * 25 + a;
  let live = new Map([[n * 512 + n, 1]]),
    win = 0;
  while (live.size) {
    const next = new Map();
    for (const [state, chance] of live) {
      const x = Math.floor(state / 512),
        y = state % 512;
      for (let da = 1; da <= 4; da++) {
        const xx = x - da,
          yy = y - 4 + da,
          p = chance / 4;
        if (xx <= 0) win += yy <= 0 ? p / 2 : p;
        else if (yy > 0) {
          const key = xx * 512 + yy;
          next.set(key, (next.get(key) ?? 0) + p);
        }
      }
    }
    live = next;
  }
  return [[ml], win];
});
for (const id of [2376, 1012])
  rule(id, 'All positive integers through a complete decimal width', 9, (n) => {
    let count = 0,
      term = 9;
    for (let len = 1; len <= n; len++) {
      count += term;
      term *= 10 - len;
    }
    const limit = 10 ** n - 1;
    return [[limit], id === 2376 ? count : limit - count];
  });
rule(902, 'All supported digit strings through a complete decimal width', 9, (n, a) => {
  const digits = series(1 + (a % 9), (i) => String(i + 1)),
    limit = 10 ** n - 1;
  return [[digits, limit], series(n, (i) => digits.length ** (i + 1)).reduce((x, y) => x + y)];
});

// Motzkin paths count nonnegative walks that end at zero. Choosing 2j
// nonstationary steps leaves a Catalan-number choice of up/down paths.
function motzkin(steps) {
  let evenChoices = 1n,
    catalan = 1n,
    total = 0n;
  for (let pairs = 0; pairs <= Math.floor(steps / 2); pairs++) {
    total += evenChoices * catalan;
    const k = 2 * pairs;
    evenChoices = (evenChoices * BigInt(steps - k) * BigInt(steps - k - 1)) / BigInt((k + 1) * (k + 2));
    catalan = (catalan * BigInt(4 * pairs + 2)) / BigInt(pairs + 2);
  }
  return Number(total % 1000000007n);
}

function knightWalks(n, steps, row, column) {
  let alive = grid(n, n, (r, c) => Number(r === row && c === column));
  const moves = [
    [1, 2],
    [2, 1],
    [-1, 2],
    [2, -1],
    [-1, -2],
    [-2, -1],
    [1, -2],
    [-2, 1],
  ];
  for (let step = 0; step < steps; step++) {
    const next = grid(n, n, () => 0);
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        for (const [dr, dc] of moves) {
          const rr = r + dr,
            cc = c + dc;
          if (rr >= 0 && rr < n && cc >= 0 && cc < n) next[rr][cc] += alive[r][c] / 8;
        }
      }
    alive = next;
  }
  return alive.flat().reduce((a, b) => a + b, 0);
}

function pathsOut(n, steps, row, column) {
  // Accumulate the first exits at each step. Paths outside are never propagated.
  let ways = grid(n, n, (r, c) => Number(r === row && c === column)),
    exits = 0;
  for (let step = 0; step < steps; step++) {
    const next = grid(n, n, () => 0);
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        for (const [rr, cc] of [
          [r - 1, c],
          [r + 1, c],
          [r, c - 1],
          [r, c + 1],
        ]) {
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) exits = (exits + ways[r][c]) % MOD;
          else next[rr][cc] = (next[rr][cc] + ways[r][c]) % MOD;
        }
      }
    ways = next;
  }
  return exits;
}

export function dpCases(number) {
  const cases = familyCases(rules[number]);
  switch (number) {
    case 1269:
      cases.push({
        label: 'Only 250 positions to the right are reachable on a round trip of 500 steps',
        input: [500, 1000000],
        expected: motzkin(500),
      });
      break;
    case 473:
      cases.push({
        label: 'Fifteen equal-parity lengths sum to four times an odd side',
        input: [fill(15, 4)],
        expected: false,
      });
      break;
    case 576:
      cases.push({
        label: 'Fifty moves from the center of the largest board',
        input: [50, 50, 50, 24, 25],
        expected: pathsOut(50, 50, 24, 25),
      });
      break;
    case 688:
      cases.push({
        label: 'A hundred moves can reach corners and return to the center',
        input: [25, 100, 12, 12],
        expected: knightWalks(25, 100, 12, 12),
      });
      break;
    case 808:
      cases.push({
        label: 'At one billion milliliters the limiting probability is within the stated tolerance of one',
        input: [1000000000],
        expected: 1,
      });
      break;
  }
  return cases;
}
