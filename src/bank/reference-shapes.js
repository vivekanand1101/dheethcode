// Cases with independent answers for traversal shape and partition boundaries.
function chain(length, valueAt, left) {
  const tree = [valueAt(0)];
  for (let i = 1; i < length; i++) {
    if (left) tree.push(valueAt(i), null);
    else tree.push(null, valueAt(i));
  }
  if (left) tree.pop();
  return tree;
}

function balancedTree(height) {
  // A height-h Fibonacci tree has children of heights h-1 and h-2.
  // Every node is balanced although the two child heights usually differ.
  const pending = [height];
  const tree = [];
  for (let i = 0; i < pending.length; i++) {
    const h = pending[i];
    tree.push(h > 0 ? h : null);
    if (h > 0) pending.push(h - 1, Math.max(0, h - 2));
  }
  while (tree.at(-1) === null) tree.pop();
  return tree;
}

export function referenceShapeCases(number) {
  switch (number) {
    case 139: {
      const dict = Array.from({length: 20}, (_, i) => 'a'.repeat(i + 1));
      for (let i = 0; dict.length < 1000; i++) {
        const letters = String.fromCharCode(99 + i % 23, 99 + Math.floor(i / 23) % 23, 99 + Math.floor(i / 529));
        dict.push('a'.repeat(17) + letters);
      }
      const s = 'a'.repeat(299) + 'b';
      return [
        {label: '1,000 overlapping dictionary words miss the final character', input: [s, dict], expected: false},
        {label: 'One 20-letter dictionary word completes the final segment', input: [s, [...dict.slice(0, -1), 'a'.repeat(19) + 'b']], expected: true},
      ];
    }
    case 1316:
      return [
        {label: '2,000 equal characters yield one distinct echo per half-length', input: ['a'.repeat(2000)], expected: 1000},
        {label: 'Echoes start on either letter in a full-length alternating string', input: ['ab'.repeat(1000)], expected: 999},
      ];
    case 110:
      return [{
        label: 'Every internal node of a 4,180-node Fibonacci tree needs a height check',
        input: [balancedTree(17)], expected: true,
      }];
    case 113: {
      const length = 5000;
      return [{
        label: 'Only one root-to-leaf path in a maximum-depth tree, and its sum misses by one',
        input: [chain(length, i => i % 2 ? -1 : 1, false), 1], expected: [],
      }];
    }
    case 230: {
      const length = 10000;
      return [{
        label: 'The minimum lies at the end of a maximum-depth descending BST',
        input: [chain(length, i => length - i, true), 1], expected: 1,
      }];
    }
    case 410: {
      // Each 20-value group sums to 10,000 before the adjustment. No legal
      // 21-value group can fit under 10,010, since every entry is at least 490.
      const values = Array.from({ length: 1000 }, (_, i) => {
        const shift = (Math.floor(i / 2) * 17) % 21 - 10;
        return 500 + (i % 2 ? -shift : shift);
      });
      values[713] += 10;
      return [{
        label: 'Exactly 50 groups of 20 are needed at the maximum input length',
        input: [values, 50], expected: 10010,
      }];
    }
    case 815: {
      // Every one of the first 499 routes visits every hub. The final route
      // contains the target and has no stops in common with those routes.
      const hubs = Array.from({ length: 198 }, (_, i) => 10 + i);
      const routes = Array.from({ length: 499 }, (_, i) => [1000 + 2 * i, ...hubs, 1001 + 2 * i]);
      routes.push([7000, 7001]);
      return [{
        label: '499 bus routes share 198 transfer hubs and the target route is isolated',
        input: [routes, 1000, 7001], expected: -1,
      }];
    }
    default:
      return [];
  }
}
