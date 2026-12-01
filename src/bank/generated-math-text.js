import { series, fill, grid, triangle, familyCases, shuffled } from './family.js';
const rules = {};
function rule(id, label, limit, make) {
  rules[id] = [label, limit, make];
}
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const bitcount = (n) => n.toString(2).split('1').length - 1;
rule(50, 'Sign and parity with large-magnitude integer exponents', 2147483647, (n, a) => [
  [-1, a % 2 ? -n : n],
  n % 2 ? -1 : 1,
]);
rule(136, 'Separated copies of every value except the negative outlier', 11000, (n, a, s) => {
  const vals = series(n, (i) => i + 1);
  return [[shuffled([...vals, ...vals, -a], s)], -a];
});
rule(137, 'Three copies of every value except a signed outlier', 8500, (n, a, s) => {
  const vals = series(n, (i) => i + 1);
  return [[shuffled([...vals, ...vals, ...vals, -a], s)], -a];
});
rule(260, 'Two signed singletons hidden inside paired values', 10000, (n, a, s) => {
  const vals = series(n, (i) => i + 1);
  return [[shuffled([...vals, ...vals, -a, -a - 1], s)], [-a, -a - 1]];
});
rule(191, 'One unset bit in a dense binary prefix', 31, (n, a) => [[2 ** n - 1 - 2 ** (a % n)], n - 1]);
rule(338, 'Compare all output positions to their binary digits', 90000, (n, a) => [
  [n],
  series(n + 1, bitcount),
]);
rule(268, 'Shuffled complete range minus one endpoint or interior value', 9900, (n, a, s) => {
  const miss = a % (n + 1);
  return [
    [
      shuffled(
        series(n + 1, (i) => i).filter((x) => x !== miss),
        s,
      ),
    ],
    miss,
  ];
});
rule(389, 'A repeated letter is inserted before a shuffled string', 1000, (n, a, s) => {
  const txt = series(n, (i) => alphabet[i % 9]),
    c = alphabet[a];
  return [[txt.join(''), shuffled([...txt, c], s).join('')], c];
});
rule(461, 'Complementary bit masks on a bounded bit width', 31, (n, a) => {
  const low = a % 2 ** n,
    high = 2 ** n - 1 - low;
  return [[low, high], n];
});
rule(190, 'Reverse the two set bits in the 32-bit representation', 30, (n, a) => {
  const second = 1 + (a % (n - 1));
  return [[2 ** n + 2 ** second], 2 ** (31 - n) + 2 ** (31 - second)];
});
rule(231, 'Numbers adjacent to exact powers of two', 30, (n, a) => [[2 ** n + ((a % 3) - 1)], a % 3 === 1]);
rule(201, 'A complete aligned block has no common low-order bits', 27, (n, a) => {
  const size = 2 ** n,
    lo = ((a % 9) + 1) * size;
  return [[lo, lo + size - 1], lo];
});
rule(318, 'Two disjoint alphabets and one blocker', 480, (n, a) => [
  [[...fill(n, 'a'.repeat(a)), ...fill(n, 'b'.repeat(a + 1)), 'ab']],
  a * (a + 1),
]);
rule(1239, 'A disjoint letter per word permits the entire alphabet prefix', 16, (n, a) => [
  [series(n, (i) => alphabet[(i + a) % 26])],
  n,
]);
rule(371, 'Carry across a block of set bits', 9, (n, a) => [[2 ** n - 1, a], 2 ** n - 1 + a]);
rule(242, 'A single substituted character changes one multiplicity', 40000, (n, a) => {
  const s = 'ab'.repeat(Math.floor(n / 2));
  return [[s, 'ba'.repeat(Math.floor(n / 2)).slice(0, -1) + (a % 2 ? 'z' : 'a')], a % 2 === 0];
});
rule(49, 'Shuffled anagrams in groups of deliberately different sizes', 2500, (n, a, s) => {
  const c = alphabet[a + 1];
  const first = series(n, (i) => (i % 2 ? 'ab' : 'ba')),
    next = series(n + 1, (i) => (i % 2 ? 'x' + c : c + 'x'));
  return [[shuffled([...first, ...next], s)], [first, next]];
});
rule(28, 'First complete match occurs at the final candidate start', 8500, (n, a) => [
  ['a'.repeat(n) + 'b', 'a'.repeat(Math.min(n, a)) + 'b'],
  n - Math.min(n, a),
]);
rule(459, 'One optional trailing letter breaks a repeated primitive period', 4900, (n, a) => [
  ['ab'.repeat(n) + (a % 2 ? 'a' : '')],
  a % 2 === 0,
]);
rule(8, 'Leading spaces, signed zeros, suffixes and the 32-bit clamp', 120, (n, a) => {
  const sign = a % 2 ? -1 : 1;
  const value = 2147483647 + (a - 7),
    str = ' '.repeat(n) + (sign === -1 ? '-' : '+') + '0'.repeat(a) + value + 'x';
  return [[str], Math.max(-2147483648, Math.min(2147483647, sign * value))];
});
rule(415, 'Carry propagation through an entire string of nines', 8500, (n, a) => [
  ['9'.repeat(n), String(a)],
  String(BigInt('9'.repeat(n)) + BigInt(a)),
]);
rule(43, 'Two decimal powers surround an exact small product', 185, (n, a) => {
  const digit = 1 + (a % 9);
  return [[digit + '0'.repeat(n), String(a)], String(a * digit) + '0'.repeat(n)];
});
rule(6, 'Reconstruct the zigzag by each character’s period and row', 950, (n, a) => {
  const text = series(n, (i) => alphabet[(i * 7 + a) % 26]).join(''),
    rows = 1 + a;
  const groups = series(rows, () => []);
  for (let i = 0; i < n; i++) {
    const p = i % (2 * rows - 2);
    groups[Math.min(p, 2 * rows - 2 - p)].push(text[i]);
  }
  return [[text, rows], groups.flat().join('')];
});
rule(38, 'Group the predecessor into maximal equal-digit runs', 30, (n) => {
  let s = '1';
  for (let i = 1; i < n; i++)
    s = Array.from(s.matchAll(/(.)\1*/g), (m) => String(m[0].length) + m[1]).join('');
  return [[n], s];
});
rule(1392, 'Border spans matching runs on both sides of a unique separator', 37000, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a) + 'a'.repeat(n)],
  'a'.repeat(n),
]);
rule(1044, 'Longest repeated run with an intervening separator', 9000, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a) + 'a'.repeat(n)],
  a > n + 1 ? 'b'.repeat(a - 1) : 'a'.repeat(n),
]);
rule(1316, 'Each equal-letter run contributes one echo word for every even length', 950, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a)],
  Math.floor(n / 2) + Math.floor(a / 2),
]);
rule(214, 'Only the leading homogeneous run is a palindromic prefix', 35000, (n, a) => [
  ['a'.repeat(n) + 'b'.repeat(a)],
  'b'.repeat(a) + 'a'.repeat(n) + 'b'.repeat(a),
]);
rule(686, 'Substring crosses both sides of the repeated unit', 3500, (n, a) => {
  const pattern = 'a' + alphabet[a + 1];
  return [[pattern, pattern[1] + pattern.repeat(n)], n + 1];
});
rule(54, 'Serialize a coordinate-labelled spiral', 10, (n, a) => {
  const matrix = grid(n, n, (r, c) => (r * n + c + a) % 101),
    order = [];
  for (let layer = 0; layer < Math.ceil(n / 2); layer++) {
    const last = n - 1 - layer;
    for (let c = layer; c <= last; c++) order.push(matrix[layer][c]);
    for (let r = layer + 1; r <= last; r++) order.push(matrix[r][last]);
    if (last > layer) {
      for (let c = last - 1; c >= layer; c--) order.push(matrix[last][c]);
      for (let r = last - 1; r > layer; r--) order.push(matrix[r][layer]);
    }
  }
  return [[matrix], order];
});
rule(59, 'Position is determined by ring and perimeter offsets', 20, (n) => {
  const result = grid(n, n, (r, c) => {
    const layer = Math.min(r, c, n - 1 - r, n - 1 - c),
      size = n - 2 * layer,
      last = n - 1 - layer;
    let offset;
    if (r === layer) offset = c - layer;
    else if (c === last) offset = size - 1 + r - layer;
    else if (r === last) offset = 2 * (size - 1) + last - c;
    else offset = 3 * (size - 1) + last - r;
    return n * n - size * size + offset + 1;
  });
  return [[n], result];
});
rule(73, 'One interior zero changes precisely its row and column', 165, (n, a) => {
  const row = a % n,
    col = (3 * a) % n;
  return [
    [grid(n, n, (r, c) => (r === row && c === col ? 0 : a))],
    grid(n, n, (r, c) => (r === row || c === col ? 0 : a)),
  ];
});
rule(289, 'One complete row evolves into a three-row band with clipped endpoints', 25, (n, a) => {
  const r = a % n;
  return [
    [grid(n, n, (i) => Number(i === r))],
    grid(n, n, (i, j) => Number(Math.abs(i - r) <= 1 && j > 0 && j < n - 1)),
  ];
});
rule(7, 'Trailing zeros disappear after signed decimal reversal', 8, (n, a) => {
  const digits = String(a * 7 + 3),
    power = Math.min(n, 7),
    x = Number(digits + '0'.repeat(power)) * (a % 2 ? -1 : 1);
  return [[x], Number([...digits].reverse().join('')) * (a % 2 ? -1 : 1)];
});
function column(n, a) {
  const text = series(n, (i) => alphabet[(a + i * 3) % 26].toUpperCase()).join('');
  let val = 0;
  for (const c of text) val = 26 * val + c.charCodeAt(0) - 64;
  return [text, val];
}
rule(171, 'Positional base-26 accumulation with one-based digits', 6, (n, a) => {
  const [name, num] = column(n, a);
  return [[name], num];
});
rule(168, 'Columns with varied nonzero base-26 digits', 6, (n, a) => {
  const [name, num] = column(n, a);
  return [[num], name];
});
const prime = (v) => {
  if (v < 2) return false;
  for (let d = 2; d * d <= v; d++) if (v % d === 0) return false;
  return true;
};
rule(204, 'Count trial-divided primes below the bound', 80000, (n, a) => {
  const limit = n + a;
  let count = 0;
  for (let i = 2; i < limit; i++) if (prime(i)) count++;
  return [[limit], count];
});
rule(2523, 'First closest pair, verified by trial division', 990000, (n, a) => {
  const hi = n + a + 35;
  let last,
    ans = [-1, -1],
    gap = Infinity;
  for (let i = n; i <= hi; i++)
    if (prime(i)) {
      if (last && i - last < gap) {
        gap = i - last;
        ans = [last, i];
      }
      last = i;
    }
  return [[n, hi], ans];
});
rule(1071, 'Both input strings repeat a two-letter primitive', 480, (n, a) => [
  ['AB'.repeat(n), 'AB'.repeat(a)],
  'AB'.repeat(gcd(n, a)),
]);
rule(365, 'Divisibility by the shared container unit', 70, (n, a) => {
  const x = n * a,
    y = (n + 1) * a,
    target = n * a + (n % 2);
  return [[x, y, target], target % a === 0];
});
rule(1250, 'Even entries permit exactly one odd coprime witness', 65000, (n, a) => [
  [[...fill(n, 2 * a), 2 * a + (n % 2)]],
  n % 2 === 1,
]);
rule(48, 'Coordinate rotation of a square of distinct values', 20, (n, a) => {
  const m = grid(n, n, (r, c) => n * r + c - a);
  return [[m], grid(n, n, (r, c) => m[n - c - 1][r])];
});
rule(172, 'Count the factors of five in each factorial multiplier', 9500, (n, a) => {
  const limit = n + a;
  let count = 0;
  for (let i = 5; i <= limit; i += 5) {
    let v = i;
    while (v % 5 === 0) {
      count++;
      v /= 5;
    }
  }
  return [[limit], count];
});
rule(263, 'Construct products of allowed factors with an optional foreign prime', 13, (n, a) => {
  const v = 2 ** n * 3 ** (a % 5) * 5 ** (a % 3);
  return [[v * (a % 2 ? 7 : 1)], a % 2 === 0];
});
rule(
  829,
  'Every odd divisor of the target yields one positive consecutive-sum representation',
  19,
  (n, a) => {
    const v = 2 ** n * 3 ** (a % 5);
    return [[v], 1 + (a % 5)];
  },
);
rule(441, 'Triangular boundaries and a one-coin deficit', 65000, (n, a) => [
  [triangle(n) - (a % 2)],
  n - (a % 2),
]);
rule(1232, 'One final point may break a rational-slope line', 750, (n, a) => [
  [series(n, (i) => [i, 3 * i + (i === n - 1 && n > 2 ? a % 2 : 0)])],
  n === 2 || a % 2 === 0,
]);
rule(593, 'Translated diamond with an optional stretched vertex', 3500, (n, a) => [
  [
    [a, n + a],
    [n + a, a],
    [a, a - n],
    [-n + a + (a % 2), a],
  ],
  a % 2 === 0,
]);
rule(149, 'Every point except one lies on the same diagonal', 290, (n, a, s) => [
  [shuffled([...series(n, (i) => [i, i + a]), [n, n + a + 1]], s)],
  n,
]);
rule(836, 'Shared boundary versus positive overlapping strip', 10000000, (n, a) => [
  [
    [-n, -a, n, a],
    [n - (a % 2), -a, n + 1, a],
  ],
  a % 2 === 1,
]);
rule(223, 'Two equal squares overlap in one known strip', 4900, (n, a) => {
  const overlap = a % n;
  return [[0, 0, n, n, n - overlap, 0, 2 * n - overlap, n], 2 * n * n - n * overlap];
});
rule(939, 'Two parallel rows provide the closest column pair', 240, (n, a, s) => [
  [
    shuffled(
      series(n, (i) => [
        [2 * i, 0],
        [2 * i, a],
      ]).flat(),
      s,
    ),
  ],
  2 * a,
]);
rule(1041, 'Translation persists only if the final orientation resets', 80, (n, a) => [
  ['G'.repeat(n) + (a % 2 ? 'L' : 'LLLL')],
  a % 2 === 1,
]);
rule(1610, 'Repeated points on opposite rays and at the observer', 40000, (n, a) => [
  [[...fill(n, [52, 50]), ...fill(n - 1, [48, 50]), ...fill(a, [50, 50])], 0, [50, 50]],
  n + a,
]);
rule(1344, 'Hour-hand motion at a nonzero minute', 59, (n, a) => {
  const hour = 1 + (a % 12),
    d = Math.abs((hour % 12) * 30 - 5.5 * n);
  return [[hour, n], Math.min(d, 360 - d)];
});
export const mathTextCases = (number) => familyCases(rules[number]);
