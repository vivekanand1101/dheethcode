// Three sizes per family exercise the same algorithmic pressure. The construction
// and its oracle are deterministic. Only the selected problem materializes inputs.
import { series, shuffled } from './family.js';

function randomNumbers(seed) {
  // Use the high bits so short output ranges do not inherit the LCG's low-bit cycle.
  return (limit) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * limit);
  };
}

function stockPrices(n) {
  const draw = randomNumbers(121 + n);
  const prices = series(n, () => 1200 + draw(7200));
  // The global high appears before the global low and cannot be sold after it.
  prices[0] = 10000;
  prices[n - 7] = 2;
  prices[n - 2] = 9999;
  return [[prices], 9997];
}

function moveZeroes(n) {
  const draw = randomNumbers(283 + n);
  const values = series(n, (i) => {
    if (i < Math.floor(n / 4) || draw(5) === 0) return 0;
    return (draw(99) + 1) * (draw(2) ? 1 : -1);
  });
  const nonzero = values.filter((x) => x !== 0);
  return [[values], nonzero.concat(Array(n - nonzero.length).fill(0))];
}

function longestUnique(n) {
  const draw = randomNumbers(3 + n);
  const letters = series(90, (i) => String.fromCharCode(33 + i));
  const prefix = series(n - letters.length, () => letters[draw(60)]);
  // No prefix window can use all 90 symbols. The shuffled final block can.
  return [[[...prefix, ...shuffled(letters, n)].join('')], letters.length];
}

function balancedBits(n) {
  const excess = 2 * Math.floor(n / 18);
  const length = n - excess;
  const suffix = shuffled(
    series(length, (i) => i % 2),
    n + 525,
  );
  // No balanced interval can contain more than twice the total number of zeros.
  return [[[...Array(excess).fill(1), ...suffix]], length];
}

function increasingSubsequence(n) {
  const draw = randomNumbers(n + 300);
  const sequence = [];
  let blocks = 0;
  while (sequence.length < n) {
    const start = sequence.length;
    const width = Math.min(n - start, 3 + draw(22));
    for (let j = width - 1; j >= 0; j--) sequence.push(start + j - Math.floor(n / 2));
    blocks++;
  }
  // Each decreasing block allows one pick. Every value in the next block is larger.
  return [[sequence], blocks];
}

function histogram(n) {
  const draw = randomNumbers(84 + n);
  const levels = [1, 2, 3, 31, 33, 36, 42, 64, 128, 1024, 8192];
  const heights = series(n, (i) => {
    if (i < n / 6 || i > (n * 4) / 5) return levels[draw(3)];
    return levels[3 + draw(levels.length - 3)];
  });
  // At each possible height, the widest legal rectangle is one full run of
  // bars at least that tall. This oracle has no monotonic stack.
  let best = 0;
  for (const level of levels) {
    let width = 0;
    for (const height of heights) {
      width = height >= level ? width + 1 : 0;
      best = Math.max(best, width * level);
    }
  }
  return [[heights], best];
}

function water(n) {
  const draw = randomNumbers(42 + n);
  const heights = series(n, (i) => {
    const width = 19 + Math.floor(Math.sqrt(n));
    if (i % width === 0) return 1 + draw(25);
    return 1 + draw((i % 7) + 1);
  });
  // At each horizontal layer all low cells between the leftmost and rightmost
  // occupied columns hold one unit. Neither exterior slope is enclosed.
  let volume = 0;
  for (let level = 2; level <= 25; level++) {
    const first = heights.findIndex((value) => value >= level);
    const last = heights.findLastIndex((value) => value >= level);
    for (let i = first + 1; i < last; i++) if (heights[i] < level) volume++;
  }
  return [[heights], volume];
}

function signedSums(n) {
  const draw = randomNumbers(560 + n);
  const first = [0, ...series(n / 2, () => draw(801) - 400)];
  const prefixes = [...first, ...first.slice(0, -1).reverse()];
  const k = 1 + draw(39);
  const values = prefixes.slice(1).map((value, i) => value - prefixes[i]);
  const counts = new Map();
  for (const value of prefixes) counts.set(value, (counts.get(value) ?? 0) + 1);
  let unordered = 0;
  for (const [value, count] of counts) unordered += count * (counts.get(value + k) ?? 0);
  // Reflection in the palindromic prefix sequence pairs each forward +k
  // interval with a forward -k interval. Half of the unordered pairs give +k.
  return [[values, k], unordered / 2];
}

function smallerToRight(n) {
  const draw = randomNumbers(315 + n);
  const values = series(n, (i) => (i % 7 === 0 ? 0 : draw(20001) - 10000));
  // A frequency tree counts seen ranks strictly below the current value.
  // This is independent of the reference's merge-counting strategy.
  const frequencies = new Int32Array(20002);
  const expected = Array(n);
  for (let i = n - 1; i >= 0; i--) {
    const rank = values[i] + 10001;
    let count = 0;
    for (let j = rank - 1; j > 0; j -= j & -j) count += frequencies[j];
    expected[i] = count;
    for (let j = rank; j < frequencies.length; j += j & -j) frequencies[j]++;
  }
  return [[values], expected];
}

function slidingMaxima(n) {
  const draw = randomNumbers(239 + n);
  const k = Math.floor(n / 13) + 1;
  const values = series(n, (i) => (i % 83 === 0 ? 101 + draw(9899) : draw(201) - 100));
  const leftMax = Array(n),
    rightMax = Array(n);
  // Every length-k window intersects at most two aligned k-sized blocks.
  // Combine the suffix of its first block with the prefix of its last.
  for (let i = 0; i < n; i++) leftMax[i] = i % k === 0 ? values[i] : Math.max(leftMax[i - 1], values[i]);
  for (let i = n - 1; i >= 0; i--)
    rightMax[i] = i === n - 1 || i % k === k - 1 ? values[i] : Math.max(rightMax[i + 1], values[i]);
  return [[values, k], series(n - k + 1, (i) => Math.max(rightMax[i], leftMax[i + k - 1]))];
}

function wordBreak(n) {
  // All matching dictionary entries have even length, but the goal has odd
  // length. Each shorter matching prefix has many different segmentations.
  const text = 'ab'.repeat((n - 1) / 2) + 'a';
  const words = series(10, (i) => 'ab'.repeat(i + 1));
  for (let i = 0; i < Math.min(990, n * 3); i++) {
    const suffix = series(3, (j) => String.fromCharCode(97 + (Math.floor(i / 26 ** j) % 26))).join('');
    words.push('bb' + suffix);
  }
  return [[text, words], false];
}

function bouquets(n) {
  const draw = randomNumbers(1482 + n);
  const day = 200000000 + draw(400000000);
  const flowers = series(n, (i) => (i % 5 === 4 ? day + 1 + draw(10000000) : 1 + draw(day - 1)));
  // Each row of four flowers is isolated by a late fifth flower. Put the
  // bottleneck in the penultimate row, so overcounting early groups is visible.
  flowers[n - 7] = day;
  return [[flowers, n / 5, 4], day];
}

function jobSchedule(n) {
  const draw = randomNumbers(1235 + n);
  const shortJobs = n / 2;
  const jobs = series(shortJobs, (i) => [2 + i, 3 + i, 1 + draw(40)]);
  const shortProfit = jobs.reduce((total, job) => total + job[2], 0);
  let bestLong = 0;
  for (let i = 0; i < shortJobs; i++) {
    const reward = 1 + draw(10000);
    jobs.push([1, shortJobs + 3 + draw(shortJobs), reward]);
    bestLong = Math.max(bestLong, reward);
  }
  // Long jobs are mutually exclusive and overlap every short job. All short
  // jobs are compatible even at touching endpoints.
  const unordered = shuffled(jobs, n);
  return [[0, 1, 2].map((column) => unordered.map((job) => job[column])), Math.max(shortProfit, bestLong)];
}

const families = {
  3: ['Distinct alphabet appears only at the far end', [256, 8192, 100000], longestUnique],
  42: ['Unequal interior ridges enclose basins at multiple levels', [128, 2048, 20000], water],
  84: ['Wide elevated region with irregular ties and troughs', [256, 8192, 100000], histogram],
  121: ['Early high before a better trade near the end', [256, 8192, 100000], stockPrices],
  139: ['Overlapping word choices end in an unsegmentable suffix', [31, 119, 299], wordBreak],
  239: ['Sparse peaks enter and leave overlapping wide windows', [260, 8192, 100000], slidingMaxima],
  283: ['A long zero prefix precedes mixed signed values', [128, 2048, 10000], moveZeroes],
  300: ['Descending groups force repeated tail replacements', [64, 512, 2500], increasingSubsequence],
  315: ['Permuted signed ranks with repeated zeros throughout', [256, 8192, 100000], smallerToRight],
  525: ['A shuffled balanced suffix after excess leading ones', [256, 8192, 100000], balancedBits],
  560: ['Irregular signed walks revisit prefix sums at different offsets', [128, 2048, 20000], signedSums],
  1235: ['Long overlapping jobs compete with a chain of short jobs', [256, 4096, 50000], jobSchedule],
  1482: ['The last required bouquet opens among scattered bloom dates', [250, 5000, 100000], bouquets],
};

export function scaleLadderCases(number) {
  const family = families[number];
  if (!family) return [];
  const [label, sizes, generate] = family;
  return sizes.map((scaleSize) => {
    const [input, expected] = generate(scaleSize);
    const fixture = { label: label + ' · size ' + scaleSize, input, expected, scaleSize };
    // The merge-count reference needs more than three seconds on a throttled mobile CPU.
    if (number === 315 && scaleSize === 100000) fixture.timeLimitMs = 10000;
    return fixture;
  });
}
