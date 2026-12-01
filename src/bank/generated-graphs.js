import { familyCases, grid, series, shuffled } from './family.js';

const indices = n => series(n, i => i);
const sortedPair = (a, b) => a < b ? [a, b] : [b, a];
const chain = nodes => nodes.slice(1).map((v, i) => [nodes[i], v]);

// Islands are rectangles separated by complete rows and columns of water.
function bands(n, step, shift) {
  const cells = Array(n).fill(null), runs = [];
  for (let start = 0; start < n;) {
    if ((start + shift) % step === 0) { start++; continue; }
    let end = start + 1;
    while (end < n && (end + shift) % step !== 0) end++;
    const run = { length: end - start, border: start === 0 || end === n };
    cells.fill(run, start, end);
    runs.push(run);
    start = end;
  }
  return { cells, runs };
}
function islands(number, n, a, seed) {
  const rows = bands(n, 2 + a % 4, seed), cols = bands(n, 2 + seed % 5, a);
  const land = (r, c) => rows.cells[r] !== null && cols.cells[c] !== null;
  if (number === 130) {
    const board = grid(n, n, (r, c) => land(r, c) ? 'O' : 'X');
    return [[board], grid(n, n, (r, c) => land(r, c) && (rows.cells[r].border || cols.cells[c].border) ? 'O' : 'X')];
  }
  if (number === 200) return [[grid(n, n, (r, c) => land(r, c) ? '1' : '0')], rows.runs.length * cols.runs.length];
  if (number === 695) {
    const longest = runs => Math.max(0, ...runs.map(item => item.length));
    return [[grid(n, n, (r, c) => Number(land(r, c)))], longest(rows.runs) * longest(cols.runs)];
  }
  return [[grid(n, n, (r, c) => Number(!land(r, c)))], rows.runs.filter(run => !run.border).length * cols.runs.filter(run => !run.border).length];
}

function distances(n, a, seed) {
  const sources = [[a % n, seed % n], [(2 * seed + 1) % n, (3 * a + 1) % n]];
  return grid(n, n, (r, c) => Math.min(...sources.map(([y, x]) => Math.abs(y - r) + Math.abs(x - c))));
}
function adjacency(n, edges) {
  const graph = series(n, () => []);
  for (const [u, v] of edges) { graph[u].push(v); graph[v].push(u); }
  return graph.map(row => row.sort((a, b) => a - b));
}
function courses(number, n, a, seed) {
  const order = shuffled(indices(n), seed);
  const prereqs = order.slice(1).map((id, i) => [id, order[Math.floor(i / (1 + a % 4))]]);
  const cycle = seed % 3 === 0;
  if (cycle) prereqs.push([order[0], order.at(-1)]);
  return [[n, shuffled(prereqs, seed)], number === 207 ? !cycle : cycle ? [] : order];
}
function colorable(number, size, a, seed) {
  const n = Math.max(3, size), order = shuffled(indices(n), seed);
  const edges = order.slice(1).map(v => [order[0], v]);
  const triangle = a % 3 === 1;
  if (triangle) edges.push([order[1], order[2]]);
  return [number === 785 ? [adjacency(n, edges)] : [n, edges.map(([u, v]) => sortedPair(u + 1, v + 1))], !triangle];
}
function ladder(number, n, a, seed) {
  const width = 5, letters = Array(width).fill('a');
  const order = shuffled(indices(width), seed);
  const count = 2 + a % 4, begin = letters.join('');
  function steps(order) {
    const word = [...letters], path = [begin];
    for (const index of order.slice(0, count)) { word[index] = 'b'; path.push(word.join('')); }
    return path;
  }
  const path = steps(order), other = steps([order[1], order[0], ...order.slice(2)]);
  const end = path.at(-1), unreachable = seed % 4 === 0;
  const words = new Set([...path.slice(1), ...other.slice(1)]);
  if (unreachable) words.delete(end);
  // Two leading z's isolate the distractors from both shortest paths.
  for (let i = 0; i < n - 7; i++) words.add('zz' + series(3, j => String.fromCharCode(97 + Math.floor(i / 26 ** j) % 26)).join(''));
  return [[begin, end, shuffled([...words], seed)], number === 127 ? (unreachable ? 0 : count + 1) : (unreachable ? [] : [path, other])];
}

const rules = {
  733: ['Fill one horizontal band', 50, (n, a, seed) => {
    const image = grid(n, n, r => a + Math.floor(r / 2));
    const sr = seed % n, sc = a % n, color = seed % 4 ? 99 + a : image[sr][sc];
    return [[image, sr, sc, color], grid(n, n, (r, c) => image[r][c] === image[sr][sc] ? color : image[r][c])];
  }],
  200: ['Separated rectangular islands', 300, (...args) => islands(200, ...args)],
  695: ['Different island areas', 50, (...args) => islands(695, ...args)],
  130: ['Only border components survive', 200, (...args) => islands(130, ...args)],
  417: ['Plateaus on a diagonal slope', 160, (n, a, seed) => {
    const step = 1 + a % 5, reversed = seed % 2 === 0;
    const level = i => Math.floor((reversed ? n - 1 - i : i) / step);
    const high = Math.floor((n - 1) / step);
    const expected = [];
    const heights = grid(n, n, (r, c) => {
      if (level(r) === high || level(c) === high) expected.push([r, c]);
      return level(r) + level(c);
    });
    return [[heights], expected];
  }],
  1254: ['Closed rectangles exclude the border', 100, (...args) => islands(1254, ...args)],
  994: ['Fresh cells reached from two sources or separated by a barrier', 10, (n, a, seed) => {
    const dist = distances(n, a, seed);
    if (n > 2 && a % 3 === 0) return [[grid(n, n, (r, c) => r === 1 ? 0 : r === 0 && c === 0 ? 2 : 1)], -1];
    return [[dist.map(row => row.map(d => d === 0 ? 2 : 1))], Math.max(...dist.flat())];
  }],
  542: ['Distance to the nearer of two zero cells', 100, (n, a, seed) => {
    const dist = distances(n, a, seed);
    return [[dist.map(row => row.map(d => Number(d > 0)))], dist];
  }],
  934: ['Bridge endpoints on opposite shores', 100, (n, a, seed) => {
    const left = a % n, right = n === 2 ? 1 - left : seed % n;
    return [[grid(n, n, (r, c) => Number(r === 0 && c === left || r === n - 1 && c === right))], n - 2 + Math.abs(left - right)];
  }],
  1162: ['Water at maximum Manhattan distance from two islands', 100, (n, a, seed) => {
    const dist = distances(n, a, seed);
    return [[dist.map(row => row.map(d => Number(d === 0)))], Math.max(...dist.flat())];
  }],
  547: ['Disjoint cliques with permuted cities', 200, (n, a, seed) => {
    const groups = 1 + a % n, labels = shuffled(indices(n), seed).map(i => i % groups);
    return [[grid(n, n, (r, c) => Number(labels[r] === labels[c]))], groups];
  }],
  133: ['Connected graph with a hub and selected leaf edges', 100, (n, a, seed) => {
    const order = shuffled(indices(n), seed), edges = order.slice(1).map(v => [order[0], v]);
    for (let i = 2; i < n; i++) if ((i + a) % 3 !== 1) edges.push([order[i - 1], order[i]]);
    const rows = adjacency(n, edges).map(row => row.map(i => i + 1));
    return [[rows], rows];
  }],
  841: ['Keys to a branching tree of rooms', 1000, (n, a, seed) => {
    const order = [0, ...shuffled(indices(n - 1).map(v => v + 1), seed)], rooms = series(n, () => []);
    const missing = seed % 3 === 0 ? 1 + a % (n - 1) : -1;
    for (let i = 1; i < n; i++) if (i !== missing) rooms[order[Math.floor((i - 1) / 3)]].push(order[i]);
    rooms[0].push(0);
    return [[rooms], missing === -1];
  }],
  207: ['Prerequisites with an optional return edge', 1900, (...args) => courses(207, ...args)],
  210: ['Permuted topological levels', 2000, (...args) => courses(210, ...args)],
  310: ['Centers of a permuted path', 20_000, (n, a, seed) => {
    const order = shuffled(indices(n), seed), edges = shuffled(chain(order), a);
    return [[n, edges], n % 2 ? [order[Math.floor(n / 2)]] : [order[n / 2 - 1], order[n / 2]]];
  }],
  802: ['Only ancestors of a self-loop are unsafe', 10_000, (n, a, seed) => {
    const graph = series(n, i => [2 * i + 1, 2 * i + 2].filter(x => x < n));
    const unsafe = new Set();
    if (seed % 4) {
      let v = (a * seed) % n;
      graph[v].push(v); graph[v].sort((x, y) => x - y);
      for (; v >= 0; v = Math.floor((v - 1) / 2)) unsafe.add(v);
    }
    return [[graph], indices(n).filter(i => !unsafe.has(i))];
  }],
  684: ['Last edge of a shuffled cycle', 1000, (size, a, seed) => {
    const n = Math.max(3, size), order = shuffled(indices(n).map(i => i + 1), seed);
    const edges = shuffled(series(n, i => sortedPair(order[i], order[(i + 1) % n])), a);
    return [[edges], edges.at(-1)];
  }],
  1559: ['Checkerboard with an optional four-cell cycle', 350, (n, a, seed) => {
    const board = grid(n, n, (r, c) => (r + c + a) % 2 ? 'a' : 'b');
    const cycle = seed % 2 === 1;
    if (cycle) {
      const r = seed % (n - 1), c = a % (n - 1);
      for (const y of [r, r + 1]) for (const x of [c, c + 1]) board[y][x] = 'z';
    }
    return [[board], cycle];
  }],
  1091: ['Diagonal path and a blocked row', 100, (n, a, seed) => {
    const cut = seed % 3 === 0 ? a % n : -1;
    return [[grid(n, n, (r, c) => Number(r === cut || r !== c && (Math.abs(r - c) !== 1 || (r + a) % 4 !== 1)))], cut === -1 ? n : -1];
  }],
  752: ['Digit rotations and an optional blocked start', 500, (n, a, seed) => {
    const digits = [1 + a % 4, seed % 3, Math.floor(seed / 3) % 3, a % 2];
    const blocked = seed % 7 === 0;
    const dead = blocked ? ['0000'] : series(n, i => '9' + String(i).padStart(3, '0'));
    return [[dead, digits.join('')], blocked ? -1 : digits.reduce((sum, x) => sum + x, 0)];
  }],
  1306: ['Zero reachable only on a matching residue', 50_000, (n, a, seed) => {
    const step = 1 + a % Math.min(8, n - 1), zero = seed % n, start = (13 * a) % n;
    return [[series(n, i => i === zero ? 0 : step), start], (start - zero) % step === 0];
  }],
  127: ['A ladder with distractors and two shortest routes', 5000, (...args) => ladder(127, ...args)],
  126: ['Both shortest ladders through a diamond', 500, (...args) => ladder(126, ...args)],
  815: ['Transfers across a chain of bus lines', 500, (n, a, seed) => {
    const stops = shuffled(indices(n + 1), seed), routes = shuffled(chain(stops), a);
    const start = a % n, end = seed % (n + 1), missing = seed % 5 === 0;
    return [[routes, stops[start], missing ? 999999 : stops[end]], missing ? -1 : Math.abs(start - end)];
  }],
  785: ['A star with an optional odd cycle', 100, (...args) => colorable(785, ...args)],
  886: ['Dislike components with an optional triangle', 2000, (...args) => colorable(886, ...args)],
  797: ['Paths through a permuted branching DAG', 15, (n, a, seed) => {
    const order = [0, ...shuffled(indices(n - 2).map(i => i + 1), seed), n - 1];
    const rows = series(n, () => []);
    for (let i = 0; i < n - 1; i++) {
      rows[order[i]].push(order[i + 1]);
      if (i + 2 < n && (a + i) % 3 !== 0) rows[order[i]].push(order[i + 2]);
    }
    const paths = [[0]], expected = [];
    for (let i = 0; i < paths.length; i++) {
      const path = paths[i], end = path.at(-1);
      if (end === n - 1) expected.push(path);
      else for (const next of rows[end]) paths.push([...path, next]);
    }
    return [[rows], expected];
  }],
  332: ['Lexical order across shuffled round-trip tickets', 150, (n, a, seed) => {
    const airports = series(n - 1, i => 'A' + String.fromCharCode(65 + (i + a) % 26, 65 + Math.floor(i / 26)));
    const expected = ['JFK', ...airports.sort().flatMap(city => [city, 'JFK']), 'ZZZ'];
    return [[shuffled(chain(expected), seed)], expected];
  }],
  2097: ['Shuffled directed trail with unique endpoints', 100_000, (n, a, seed) => {
    const path = shuffled(indices(n + 1), seed).map(v => v * a), pairs = chain(path);
    return [[shuffled(pairs, seed + 1)], pairs];
  }, 10_000],
  743: ['Travel times around a directed cycle', 100, (n, a, seed) => {
    const order = shuffled(indices(n).map(i => i + 1), seed);
    const weights = series(n, i => 1 + (i + seed) % 17);
    const graph = series(n, i => [order[i], order[(i + 1) % n], weights[i]]);
    const start = a % n, cut = seed % 4 === 0;
    if (cut) graph.splice(start, 1);
    return [[shuffled(graph, a), n, order[start]], cut ? -1 : weights.reduce((sum, w) => sum + w, 0) - weights[(start + n - 1) % n]];
  }],
  1631: ['A cliff crossing is unavoidable', 100, (n, a, seed) => {
    const boundary = 1 + seed % (n - 1), cliff = 10 + a, rise = seed % 6, step = 1 + a % 9;
    return [[grid(n, n, (r, c) => 1 + r * rise + c * step + (r >= boundary ? cliff : 0))], Math.max(step, rise + cliff)];
  }],
  1514: ['Competing direct and two-edge probabilities', 10_000, (size, a, seed) => {
    const n = Math.max(3, size), end = n - 1;
    const edges = [[0, end]], probs = [a / 20];
    let expected = probs[0];
    for (let i = 1; i < end; i++) {
      const p = ((i + seed) % 11) / 10, q = ((i * a) % 11) / 10;
      edges.push([0, i], [i, end]); probs.push(p, q);
      expected = Math.max(expected, p * q);
    }
    return [[n, edges, probs, 0, end], expected];
  }],
  778: ['A low-elevation corridor along the perimeter', 50, (n, a, seed) => {
    const cells = grid(n, n, () => -1), perimeter = [];
    for (let i = 0; i < n; i++) perimeter.push(a % 2 ? [0, i] : [i, 0]);
    for (let i = 1; i < n; i++) perimeter.push(a % 2 ? [i, n - 1] : [n - 1, i]);
    // The finish is the largest elevation on this path, independently bounding the answer.
    const last = perimeter.length - 1;
    const low = shuffled(indices(last), seed);
    perimeter.forEach(([r, c], i) => { cells[r][c] = i === last ? last : low[i]; });
    let value = last + 1;
    for (const row of cells) for (let c = 0; c < n; c++) if (row[c] === -1) row[c] = value++;
    return [[cells], last];
  }],
  1368: ['Horizontal sign rows that require a downward change', 100, (n, a, seed) => {
    const arrows = series(n, r => r === n - 1 || (r + seed) % (2 + a % 4) === 0 ? 1 : 3);
    return [[grid(n, n, r => arrows[r])], arrows.slice(0, -1).filter(x => x === 1).length];
  }],
  1334: ['Threshold neighbors on an equally weighted path', 100, (n, a, seed) => {
    const order = shuffled(indices(n), seed), weight = 2 + a;
    const threshold = 1 + seed % (weight * n), radius = Math.floor(threshold / weight);
    const city = radius === 0 || radius >= n - 1 ? n - 1 : Math.max(order[0], order.at(-1));
    return [[n, chain(order).map(([u, v]) => [...sortedPair(u, v), weight]), threshold], city];
  }],
  1928: ['Fee and time tradeoff on parallel routes', 160, (size, a, seed) => {
    const n = Math.max(4, size), end = n - 1, slow = [0, ...indices(n - 3).map(x => x + 2), end];
    const fees = series(n, i => i === 1 ? 1000 : 1 + (i + a) % 4);
    const edges = [[0, 1, 1], [1, end, 1], ...chain(slow).map(([u, v]) => [u, v, 2])];
    const slowTime = (slow.length - 1) * 2;
    const limit = [1, 2, slowTime - 1, slowTime][seed % 4];
    const expected = limit < 2 ? -1 : limit < slowTime ? fees[0] + fees[1] + fees[end] : slow.reduce((sum, i) => sum + fees[i], 0);
    return [[limit, shuffled(edges, seed), fees], expected];
  }],
  2290: ['Complete obstacle bands between free endpoints', 300, (n, a, seed) => {
    const walls = series(n, i => Number(i !== 0 && i !== n - 1 && (i + a) % (2 + seed % 7) === 0));
    return [[grid(n, n, (r, c) => walls[a % 2 ? r : c])], walls.reduce((sum, v) => sum + v, 0)];
  }],
  1319: ['An isolated node and an optional spare cable', 50_000, (size, a, seed) => {
    const n = Math.max(4, size), order = shuffled(indices(n), seed);
    const edges = chain(order.slice(0, -1));
    const spare = a % 3 !== 0;
    if (spare) edges.push([order[0], order[2]]);
    return [[n, shuffled(edges, a)], spare ? 1 : -1];
  }],
  721: ['Accounts join through shared consecutive addresses', 1000, (n, a, seed) => {
    const emails = i => 'e' + i + '@mail.test';
    const accounts = [], expected = [], width = 1 + a;
    for (let i = 0; i < n; i += width) {
      const addresses = [];
      for (let j = i; j < Math.min(n, i + width); j++) {
        const first = emails(2 * j), second = emails(2 * j + 1);
        const row = ['Ada', first, second];
        if (j !== i) row.push(emails(2 * j - 1));
        accounts.push(row); addresses.push(first, second);
      }
      expected.push(['Ada', ...addresses.sort()]);
    }
    return [[shuffled(accounts, seed)], expected];
  }],
  947: ['Zigzag stones joined by alternating rows and columns', 1000, (n, a, seed) => {
    const split = a % 3 ? n : Math.floor(n / 2);
    const stones = series(n, i => {
      const offset = i < split ? seed % 50 : 1500;
      return [offset + Math.floor(i / 2), offset + Math.floor((i + 1) / 2)];
    });
    return [[shuffled(stones, seed)], n - (split === n ? 1 : 2)];
  }],
  990: ['Transitive equalities with an extra inequality', 500, (n, a, seed) => {
    const size = Math.min(26, n + 1), variables = shuffled(indices(size), seed).map(i => String.fromCharCode(97 + i));
    const split = 1 + a % (size - 1), equal = [];
    for (let i = 1; i < size; i++) if (i !== split) equal.push(variables[i - 1] + '==' + variables[i]);
    const possible = seed % 3 !== 0;
    const conflict = variables[0] + '!=' + variables[possible ? split : split - 1];
    const equations = [...equal, conflict];
    while (equations.length < n) equations.push(variables[equations.length % size] + '==' + variables[equations.length % size]);
    return [[shuffled(equations, seed)], possible];
  }],
  1202: ['Two parity components occasionally joined by a bridge', 100_000, (n, a, seed) => {
    const chars = series(n, i => String.fromCharCode(97 + (i * a + seed) % 26));
    const pairs = series(n - 2, i => [i % 2, i + 2]), bridge = seed % 3 === 0;
    if (bridge) pairs.push([0, 1]);
    const count = bridge ? 1 : 2;
    const lists = series(count, () => []), offsets = Array(count).fill(0);
    chars.forEach((c, i) => lists[i % count].push(c)); lists.forEach(list => list.sort());
    return [[chars.join(''), shuffled(pairs, seed)], chars.map((_, i) => lists[i % count][offsets[i % count]++]).join('')];
  }],
  399: ['Ratios along a chain, including missing variables', 20, (n, a, seed) => {
    const names = shuffled(indices(n), seed).map(i => 'v' + i), values = series(n, i => 1 + (i * a) % 11);
    const queries = [[names[0], names.at(-1)], [names.at(-1), names[0]], [names[a % n], names[a % n]], ['z', 'z'], [names[0], 'z']];
    return [[chain(names), series(n - 1, i => values[i] / values[i + 1]), queries], [values[0] / values.at(-1), values.at(-1) / values[0], 1, -1, -1]];
  }],
  1584: ['Manhattan distances on a shuffled monotone staircase', 1000, (n, a, seed) => {
    const points = series(n, i => [i * a, Math.floor((i + seed) / 3)]);
    const expected = points.at(-1)[0] + points.at(-1)[1] - points[0][0] - points[0][1];
    return [[shuffled(points, seed)], expected];
  }],
  1192: ['Cycles linked by single bridges', 48_000, (n, a, seed) => {
    const order = shuffled(indices(n), seed), edges = chain(order), expected = [];
    const group = 3 + a % 4;
    for (let first = 0; first < n; first += group) {
      const last = Math.min(first + group, n) - 1;
      if (last - first >= 2) edges.push([order[last], order[first]]);
      else if (last - first === 1) expected.push([order[first], order[last]]);
      if (last + 1 < n) expected.push([order[last], order[last + 1]]);
    }
    return [[n, shuffled(edges, a)], expected];
  }],
};

// Concatenating Lyndon words whose lengths divide n produces a de Bruijn cycle.
// This gives an independent witness for every legal safe configuration.
function safeSequence(n, k) {
  const word = Array(n + 1).fill(0), digits = [];
  function visit(t, period) {
    if (t > n) {
      if (n % period === 0) digits.push(...word.slice(1, period + 1));
      return;
    }
    word[t] = word[t - period];
    visit(t + 1, period);
    for (let d = word[t - period] + 1; d < k; d++) {
      word[t] = d; visit(t + 1, t);
    }
  }
  visit(1, 1);
  return digits.join('') + '0'.repeat(n - 1);
}

export function graphCases(number) {
  if (number !== 753) return familyCases(rules[number]);
  const cases = [];
  for (let n = 1; n <= 4; n++) {
    for (let k = 1; k <= 10 && k ** n <= 4096; k++) {
      cases.push({ label: `All ${k ** n} codes of width ${n}`, input: [n, k], expected: safeSequence(n, k) });
    }
  }
  return cases;
}
