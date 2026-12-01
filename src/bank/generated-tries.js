import { series, shuffled } from './family.js';
import { trace, letters } from './state-trace.js';

export const trieRules = {};
function rule(id, label, limit, make, scaleTimeLimitMs) {
  trieRules[id] = [label, limit, make, scaleTimeLimitMs];
}
function wordId(i) {
  return String.fromCharCode(97 + (Math.floor(i / 676) % 26), 97 + (Math.floor(i / 26) % 26), 97 + (i % 26));
}
rule(208, 'Shared prefixes with independent terminal markers', 3200, (n, a) =>
  trace('Trie', [], (call) => {
    const prefix = 'p' + letters(a);
    for (let i = 0; i < n; i++) call('insert', [prefix + wordId(i)]);
    call('startsWith', [prefix], true);
    call('search', [prefix], false);
    for (let i = n - 1; i >= 0; i--) call('search', [prefix + wordId(i)], true);
    call('search', [prefix + wordId(n)], false);
  }),
);
rule(211, 'Two wildcards with overlapping branches and missing words', 1800, (n, a) =>
  trace('WordDictionary', [], (call) => {
    const stem = letters(a);
    for (let i = 0; i < n; i++) call('addWord', [stem + wordId(i) + 'x']);
    for (let i = 0; i < n; i++) {
      const code = wordId(i);
      call('search', [stem + '.' + code[1] + '.x'], true);
      call('search', [stem + code[0] + '..z'], false);
    }
  }),
);
rule(14, 'A common stem followed by conflicting branches', 180, (n, a, seed) => {
  const stem = letters(a).repeat(Math.min(n, 90));
  const words = series(n, (i) => stem + (i % 2 ? 'x' : 'y') + letters((i + seed) % 26));
  return [[shuffled(words, seed)], stem];
});
rule(212, 'One-row paths in both directions with impossible dictionary entries', 7500, (n, a) => {
  const row = series(12, (i) => String.fromCharCode(97 + ((i + a) % 25))).join('');
  const paths = new Set();
  for (let start = 0; start < row.length; start++)
    for (let end = start + 1; end <= Math.min(start + 10, row.length); end++) {
      const path = row.slice(start, end);
      paths.add(path);
      paths.add([...path].reverse().join(''));
    }
  const words = [...paths, ...series(n, (i) => 'z' + wordId(i))];
  return [[[[...row]], words], [...paths]];
});
rule(1268, 'Suggested names change at each branch of a shared prefix', 980, (n, a, seed) => {
  const prefix = 'p' + letters(a),
    products = series(n, (i) => prefix + wordId(i)),
    search = products[(a + seed) % n] + 'z';
  const expected = series(search.length, (i) =>
    products.filter((word) => word.startsWith(search.slice(0, i + 1))).slice(0, 3),
  );
  return [[shuffled(products, seed), search], expected];
});
rule(648, 'Choose the shortest dictionary root and preserve unmatched words', 900, (n, a) => {
  const root = 'p' + letters(a);
  const dictionary = [root + 'x', root, root + 'xy', 'k'];
  const words = series(n, (i) => (i % 3 === 0 ? root + 'xyz' : i % 3 === 1 ? 'kelp' : 's' + letters(i)));
  const expected = words.map((word, i) => (i % 3 === 0 ? root : i % 3 === 1 ? 'k' : word)).join(' ');
  return [[dictionary, words.join(' ')], expected];
});
rule(677, 'Overwrite prefix totals after inserting descendant keys', 11, (n, a) =>
  trace('MapSum', [], (call) => {
    const stem = letters(a);
    for (let i = 0; i < n; i++) {
      const key = stem + wordId(i);
      call('insert', [key, i + 1]);
      call('insert', [key, i + 2]);
      call('sum', [key], i + 2);
      call('sum', [stem], ((i + 1) * (i + 4)) / 2);
    }
  }),
);
rule(421, 'A complementary pair reaches the highest possible XOR', 85000, (n, a, seed) => {
  const bits = 10 + a,
    mask = 2 ** bits - 1,
    first = (31 * seed + a) & mask;
  return [[shuffled([first, mask ^ first, ...series(n - 2, (i) => (i * 17 + a) & mask)], seed)], mask];
}, 10_000);
rule(2416, 'Duplicate and diverging words share every stem score', 950, (n, a) => {
  const depth = 1 + ((n + a) % 79),
    stem = 'a'.repeat(depth);
  const words = series(n, (i) => stem + (i % 3 ? 'b' : 'c')),
    c = Math.ceil(n / 3);
  return [[words], series(n, (i) => depth * n + (i % 3 ? n - c : c))];
});
rule(1032, 'Repeated suffix queries across overlapping word boundaries', 11500, (n, a) => {
  const c = letters(a),
    words = [c + 'b', 'ba' + c, c + c + 'a', 'abc'];
  const pattern = c + 'ba' + c + 'xyzabc' + c;
  return trace('StreamChecker', [words], (call) => {
    let tail = '';
    for (let i = 0; i < n; i++) {
      const ch = pattern[(i + a) % pattern.length];
      tail = (tail + ch).slice(-4);
      call(
        'query',
        [ch],
        words.some((w) => tail.endsWith(w)),
      );
    }
  });
});
rule(1707, 'Limit thresholds between neighboring eligible values', 19000, (n, a, seed) => {
  const nums = series(n, (i) => 2 * i + 2),
    queries = [],
    expected = [];
  for (let i = 0; i < n; i++) {
    const highBit = 2 ** (16 + (seed % 8)),
      x = i % 2 ? highBit : highBit - 1;
    const threshold = i % 5 === 0 ? 0 : 2 * ((i + a) % n) + 3;
    const maximum = Math.min(2 * n, threshold - (threshold % 2));
    queries.push([x, threshold]);
    expected.push(threshold < 2 ? -1 : i % 2 ? x ^ maximum : x ^ 2);
  }
  return [[shuffled(nums, seed), queries], expected];
});
rule(472, 'Composite words consist of exactly two atomic dictionary entries', 4300, (n, a, seed) => {
  const roots = series(n, (i) => 'q' + wordId(i + a));
  const combined = roots.map((root, i) => root + roots[(i + a) % n]);
  return [[shuffled([...combined, ...roots], seed)], combined];
});
rule(1803, 'Interleaved equal values leave only cross-group XOR pairs', 17500, (n, a, seed) => {
  const left = 1 + a,
    right = 512 + a;
  const nums = series(n, (i) => (i % 3 ? left : right));
  const diff = left ^ right,
    inRange = seed % 3 !== 1;
  return [
    [shuffled(nums, seed), inRange ? diff : diff + 1, diff + 1],
    inRange ? Math.ceil(n / 3) * (n - Math.ceil(n / 3)) : 0,
  ];
});
rule(1938, 'The maximum ranges over a small known ancestor path', 27000, (n, a, seed) => {
  const root = a % n,
    rotate = (i) => (i + root) % n;
  const parents = Array(n),
    queries = [],
    expected = [];
  for (let i = 0; i < n; i++) {
    const node = rotate(i);
    parents[node] = i === 0 ? -1 : i % 2 === 0 ? rotate(i - 1) : root;
    const x = (i * 37 + seed) % 200001;
    queries.push([node, x]);
    const parent = parents[node];
    expected.push(Math.max(x ^ node, x ^ root, parent === -1 ? 0 : x ^ parent));
  }
  return [[parents, queries], expected];
});
rule(1829, 'Successively removing the last value exposes prefix XOR complements', 75000, (n, a) => {
  const bits = 4 + a,
    mask = 2 ** bits - 1;
  const nums = series(n, (i) => Math.floor((i * mask) / n));
  let prefix = 0;
  const expected = nums.map((value) => mask ^ (prefix ^= value)).reverse();
  return [[nums, bits], expected];
});
