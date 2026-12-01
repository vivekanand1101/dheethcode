// Each fixture starts with a known tree. Its shape supplies traversal, path and ancestor oracles.
const limits = new Map(Object.entries({
  94: 100, 98: 10000, 100: 100, 102: 2000, 103: 2000, 104: 10000,
  105: 3000, 106: 3000, 107: 2000, 108: 10000, 110: 5000, 112: 5000,
  113: 5000, 144: 100, 145: 100, 199: 100, 226: 100, 230: 10000,
  235: 100000, 236: 100000, 257: 100, 297: 10000, 437: 1000, 450: 10000,
  543: 10000, 637: 10000, 662: 3000, 687: 10000, 700: 5000, 701: 10000,
  889: 30, 958: 100, 979: 100, 987: 1000,
}).map(([number, size]) => [Number(number), size]));

const ordered = new Set([98, 230, 235, 450, 700, 701]);
const unique = new Set([105, 106, 236, 889]);

function traversal(root, left = 'left', right = 'right') {
  const pre = [], inOrder = [], post = [];
  function walk(node) {
    if (!node) return;
    pre.push(node);
    walk(node[left]);
    inOrder.push(node);
    walk(node[right]);
    post.push(node);
  }
  walk(root);
  return { pre, inOrder, post };
}

function encode(root, mirror = false) {
  const queue = [root], out = [];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    out.push(node?.val ?? null);
    if (node) queue.push(mirror ? node.right : node.left, mirror ? node.left : node.right);
  }
  while (out.length && out.at(-1) === null) out.pop();
  return out;
}

function balancedTree(keys, lo = 0, hi = keys.length) {
  if (lo >= hi) return null;
  const mid = Math.floor((lo + hi) / 2);
  return { val: keys[mid], left: balancedTree(keys, lo, mid), right: balancedTree(keys, mid + 1, hi) };
}

function treeCase(number, n, seed, scale) {
  let state = seed + 1;
  function pick(bound) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 0x100000000 * bound);
  }
  if (number === 108) {
    const keys = Array.from({length: n}, (_, i) => 2 * i - n + seed % 2);
    return { input: [keys], expected: encode(balancedTree(keys)) };
  }
  const nodes = [], slots = [];
  // Irregular branching, complete levels, and single-child chains require different traversals.
  const shape = scale ? 0 : seed % 4;
  for (let i = 0; i < n; i++) {
    const node = { val: 0, left: null, right: null, parent: null };
    if (i) {
      let parent, side;
      if (shape === 0) {
        parent = nodes[(i - 1) >> 1];
        side = i % 2 ? 'left' : 'right';
      } else if (shape === 1) {
        parent = nodes[i - 1];
        side = pick(2) ? 'left' : 'right';
      } else {
        const j = pick(slots.length);
        [parent, side] = slots[j];
        slots[j] = slots.at(-1);
        slots.pop();
      }
      node.parent = parent;
      parent[side] = node;
    }
    nodes.push(node);
    if (shape >= 2) slots.push([node, 'left'], [node, 'right']);
    if (unique.has(number)) node.val = i + 1;
    else if (number === 958 || number === 987) node.val = 1 + pick(9);
    else node.val = seed % 5 === 0 ? 0 : pick(9) - 4;
  }
  const root = nodes[0];
  const { pre, inOrder, post } = traversal(root);
  if (ordered.has(number)) {
    const step = number === 230 && scale ? 1 : 2;
    inOrder.forEach((node, i) => { node.val = step * i + 1; });
  }
  if (number === 98 && seed % 3 && n >= 3) {
    inOrder.at(-1).val = inOrder[seed % 3 - 1].val;
  }
  if (number === 979) {
    nodes.forEach(node => { node.val = 0; });
    for (let i = 0; i < n; i++) nodes[pick(seed % 2 ? n : 1)].val++;
  }
  const values = arr => arr.map(node => node.val);
  const encoded = encode(root);
  const input = [encoded];
  const single = expected => ({ input, expected });
  const leaf = nodes.at(-1);
  switch (number) {
    case 94: return single(values(inOrder));
    case 144: return single(values(pre));
    case 145: return single(values(post));
    case 98: return single(inOrder.every((node, i) => !i || node.val > inOrder[i-1].val));
    case 100: {
      const other = encoded.slice();
      if (seed % 3 === 1) other[other.length-1]++;
      if (seed % 3 === 2) other.push(1);
      return { input: [encoded, other], expected: seed % 3 === 0 };
    }
    case 105: return { input: [values(pre), values(inOrder)], expected: encoded };
    case 106: return { input: [values(inOrder), values(post)], expected: encoded };
    case 889: return { input: [values(pre), values(post)], expected: encoded };
    case 226: return single(encode(root, true));
    case 230: {
      const k = 1 + pick(n);
      return { input: [encoded, k], expected: inOrder[k-1].val };
    }
    case 235: case 236: {
      const a = nodes[pick(n - 1)], b = leaf;
      const ancestors = new Set();
      for (let cur = a; cur; cur = cur.parent) ancestors.add(cur);
      let common = b;
      while (!ancestors.has(common)) common = common.parent;
      return { input: [encoded, a.val, b.val], expected: common.val };
    }
    case 297: return single(encoded);
    case 450: case 701: {
      const keys = values(inOrder);
      const key = number === 701 || seed % 3 === 0 ? 2 + 2 * pick(n) : nodes[pick(n)].val;
      const remaining = number === 701 ? [...keys, key].sort((a,b) => a-b) : keys.filter(val => val !== key);
      return { input: [encoded, key], expected: encode(balancedTree(remaining)) };
    }
    case 700: {
      const found = seed % 3 ? nodes[pick(n)] : null;
      return { input: [encoded, found?.val ?? 2], expected: encode(found) };
    }
    case 958: return single(!encoded.includes(null));
  }

  let diameter = 0, balanced = true, longest = 0, moves = 0;
  if ([104, 110, 543, 687, 979].includes(number)) {
    for (const node of post) {
      const left = node.left?.height ?? 0, right = node.right?.height ?? 0;
      node.height = 1 + Math.max(left, right);
      diameter = Math.max(diameter, left + right);
      balanced &&= Math.abs(left - right) <= 1;
      const leftRun = node.left?.val === node.val ? node.left.run + 1 : 0;
      const rightRun = node.right?.val === node.val ? node.right.run + 1 : 0;
      node.run = Math.max(leftRun, rightRun);
      longest = Math.max(longest, leftRun + rightRun);
      node.surplus = node.val - 1 + (node.left?.surplus ?? 0) + (node.right?.surplus ?? 0);
      moves += Math.abs(node.surplus);
    }
    return single(({104: root.height, 110: balanced, 543: diameter, 687: longest, 979: moves})[number]);
  }

  if ([112, 113, 257, 437].includes(number)) {
    function path(node) {
      const result = [];
      while (node) { result.push(node.val); node = node.parent; }
      return result.reverse();
    }
    const sum = path => path.reduce((a,b) => a+b, 0);
    const target = seed % 3 === 0 ? 997 : seed % 3 === 1 ? 0 : sum(path(leaf));
    if (number === 437) {
      let count = 0;
      for (const node of nodes) {
        let total = 0;
        for (let p = node; p; p = p.parent) { total += p.val; if (total === target) count++; }
      }
      return { input: [encoded, target], expected: count };
    }
    const paths = pre.filter(node => !node.left && !node.right).map(path);
    if (number === 257) return single(paths.map(p => p.join('->')));
    const matches = paths.filter(p => sum(p) === target);
    return { input: [encoded, target], expected: number === 112 ? matches.length > 0 : matches };
  }

  const levels = [], columns = new Map();
  for (const node of pre) {
    const p = node.parent;
    node.depth = p ? p.depth + 1 : 0;
    node.column = p ? p.column + (p.left === node ? -1 : 1) : 0;
    node.slot = p ? 2 * p.slot + (p.left === node ? 0 : 1) : 0;
    (levels[node.depth] ??= []).push(node);
    if (number === 987) {
      if (!columns.has(node.column)) columns.set(node.column, []);
      columns.get(node.column).push(node);
    }
  }
  switch (number) {
    case 102: return single(levels.map(values));
    case 103: return single(levels.map((row, i) => values(i % 2 ? row.reverse() : row)));
    case 107: return single(levels.reverse().map(values));
    case 199: return single(levels.map(row => row.at(-1).val));
    case 637: return single(levels.map(row => row.reduce((s, node) => s + node.val, 0) / row.length));
    case 662: return single(Math.max(...levels.map(row => row.at(-1).slot - row[0].slot + 1)));
    case 987: return single([...columns.keys()].sort((a,b) => a-b).map(x =>
      values(columns.get(x).sort((a,b) => a.depth-b.depth || a.val-b.val))));
  }
}

export function treeCases(number) {
  const limit = limits.get(number);
  if (!limit) return [];
  const cases = Array.from({length: 40}, (_, seed) => {
    const n = 2 + (7 * seed) % Math.min(29, limit-1);
    return { label: 'Branching and value pattern ' + (seed + 1), ...treeCase(number, n, seed, false) };
  });
  // Comparing trees may add a node to the second tree. Use identical maximum trees here.
  cases.push({ label: 'Published size bound, ' + limit + ' nodes', ...treeCase(number, limit, 0, true) });
  return cases;
}
