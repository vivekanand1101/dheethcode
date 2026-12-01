function randomInt(seed) {
  return (limit) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor((seed / 0x100000000) * limit);
  };
}

function integers(length, generate) {
  return Array.from({ length }, (_, index) => generate(index));
}

function word(length, alphabet, draw) {
  return integers(length, () => alphabet[draw(alphabet.length)]).join('');
}

function sortedWord(s) {
  return [...s].sort().join('');
}

function shuffled(values, draw) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.join('');
}

function twoSumCase(draw) {
  const nums = integers(2 + draw(30), () => draw(71) - 35);
  const pairs = new Map();
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      const sum = nums[i] + nums[j];
      pairs.set(sum, pairs.has(sum) ? null : [i, j]);
    }
  }
  const unique = [...pairs].filter(([, pair]) => pair);
  if (!unique.length) return;
  const [target, expected] = unique[draw(unique.length)];
  return { input: [nums, target], expected };
}

function uniqueSubstringCase(draw) {
  const s = word(draw(50), 'abAB 09#xyZ', draw);
  let expected = 0;
  for (let start = 0; start < s.length; start++) {
    const seen = new Set();
    for (let i = start; i < s.length && !seen.has(s[i]); i++) seen.add(s[i]);
    expected = Math.max(expected, seen.size);
  }
  return { input: [s], expected };
}

function minimumWindowCase(draw) {
  const s = word(1 + draw(36), 'abBCc', draw);
  const start = draw(s.length);
  const t = draw(2) ? shuffled(s.slice(start, start + 1 + draw(8)), draw) : word(1 + draw(8), 'abBCc', draw);
  let bestLength = Infinity;
  const best = new Set();
  // Remove each occurrence required by t. Keep only cases with a unique answer.
  for (let left = 0; left < s.length; left++) {
    const missing = [...t];
    for (let right = left; right < s.length; right++) {
      const index = missing.indexOf(s[right]);
      if (index !== -1) missing.splice(index, 1);
      if (missing.length) continue;
      const candidate = s.slice(left, right + 1);
      if (candidate.length < bestLength) {
        bestLength = candidate.length;
        best.clear();
      }
      if (candidate.length === bestLength) best.add(candidate);
      break;
    }
  }
  if (best.size <= 1) return { input: [s, t], expected: [...best][0] ?? '' };
}

function windowStatistic(draw, median) {
  const nums = integers(1 + draw(42), () => draw(29) - 14);
  const k = 1 + draw(nums.length);
  const expected = integers(nums.length - k + 1, left => {
    const window = nums.slice(left, left + k).sort((a, b) => a - b);
    if (!median) return window[k - 1];
    return (window[Math.floor((k - 1) / 2)] + window[Math.floor(k / 2)]) / 2;
  });
  return { input: [nums, k], expected };
}

function anagramCase(draw, includeIndices) {
  const text = word(1 + draw(42), 'abacde', draw);
  const start = draw(text.length);
  const pattern = draw(2) ? shuffled(text.slice(start, start + 1 + draw(10)), draw) : word(1 + draw(10), 'abcde', draw);
  const signature = sortedWord(pattern);
  const matches = [];
  for (let left = 0; left <= text.length - pattern.length; left++) {
    if (sortedWord(text.slice(left, left + pattern.length)) === signature) matches.push(left);
  }
  return includeIndices ? { input: [text, pattern], expected: matches } : { input: [pattern, text], expected: matches.length > 0 };
}

function divisibleCase(draw) {
  const nums = integers(1 + draw(40), () => draw(39) - 19);
  const k = 2 + draw(18);
  let expected = 0;
  for (let left = 0; left < nums.length; left++) {
    let sum = 0;
    for (let right = left; right < nums.length; right++) {
      sum += nums[right];
      if (sum % k === 0) expected++;
    }
  }
  return { input: [nums, k], expected };
}

function deleteOneCase(draw) {
  const nums = integers(1 + draw(50), () => Number(draw(4) !== 0));
  let expected = 0;
  for (let remove = 0; remove < nums.length; remove++) {
    let run = 0;
    for (let i = 0; i < nums.length; i++) {
      if (i === remove) continue;
      run = nums[i] === 1 ? run + 1 : 0;
      expected = Math.max(expected, run);
    }
  }
  return { input: [nums], expected };
}

function robotsCase(draw) {
  const length = 1 + draw(30);
  const charges = integers(length, () => 1 + draw(40));
  const costs = integers(length, () => 1 + draw(20));
  const left = draw(length);
  const right = left + 1 + draw(length - left);
  const cost = (a, b) => Math.max(...charges.slice(a, b)) + (b - a) * costs.slice(a, b).reduce((sum, n) => sum + n, 0);
  const budget = cost(left, right) - draw(2);
  let expected = 0;
  for (let a = 0; a < length; a++) {
    for (let b = a + 1; b <= length; b++) {
      if (cost(a, b) <= budget) expected = Math.max(expected, b - a);
    }
  }
  return { input: [charges, costs, budget], expected };
}

// Small expected answers use enumeration. Large expected answers use the shape of each input.
const families = {
  1: ['Unique target pair', twoSumCase, () => {
    const nums = integers(10_000, i => 1 + (i * 73) % 10_000);
    nums[5000] = nums[9999] = -500_000_000;
    return { label: 'Repeated half-target across distant indices', input: [nums, -1_000_000_000], expected: [5000, 9999] };
  }],
  3: ['Mixed symbols and repeated characters', uniqueSubstringCase, () => {
    const alphabet = integers(95, i => String.fromCharCode(32 + i)).join('');
    const text = (alphabet + alphabet.slice(0, 63)).repeat(317).slice(0, 50_000);
    return { label: '50,000 printable characters with overlapping distinct runs', input: [text], expected: alphabet.length };
  }],
  76: ['Unique minimum covering window', minimumWindowCase, () => {
    const a = 'a'.repeat(20_000), b = 'b'.repeat(15_000);
    return { label: 'One window satisfies all 35,000 repeated letters', input: ['b'.repeat(50_000) + a + 'x'.repeat(30_000), a + b], expected: b + a };
  }],
  239: ['Expiring maxima', draw => windowStatistic(draw, false), () => {
    const nums = integers(100_000, i => Math.floor(Math.abs(i - 50_000) / 5));
    const k = 50_001;
    const expected = integers(nums.length - k + 1, i => Math.max(nums[i], nums[i + k - 1]));
    return { label: '50,000 overlapping windows across a valley of tied values', input: [nums, k], expected };
  }],
  438: ['Anagram start positions', draw => anagramCase(draw, true), () => {
    const pattern = 'a'.repeat(7501) + 'b'.repeat(7500);
    return { label: 'Every second 15,001-letter window is an anagram', input: ['ab'.repeat(15_000), pattern], expected: integers(7500, i => 2 * i) };
  }],
  480: ['Window medians', draw => windowStatistic(draw, true), () => {
    const nums = integers(100_000, i => i % 2 ? 2147483647 : -2147483648);
    return { label: '50,001 even windows combine both integer extremes', input: [nums, 50_000], expected: Array(50_001).fill(-0.5) };
  }],
  567: ['Permutation window', draw => anagramCase(draw, false), () => ({
    label: 'Only the last 5,000-character window qualifies',
    input: ['z' + 'a'.repeat(4999), 'a'.repeat(9999) + 'z'], expected: true,
  })],
  974: ['Subarrays divisible by the modulus', divisibleCase, () => {
    const nums = integers(30_000, i => i % 2 ? 10_000 : -10_000);
    // Every even-length interval sums to zero. Odd intervals sum to ±10,000.
    return { label: 'Every even interval qualifies with two opposite extremes', input: [nums, 9999], expected: 15_000 ** 2 };
  }],
  1493: ['Mandatory deletion', deleteOneCase, () => {
    const nums = Array(100_000).fill(1);
    nums[20_000] = nums[75_000] = 0;
    return { label: 'Deleting the later zero joins the longest two runs', input: [nums], expected: 79_998 };
  }],
  2398: ['Budgets at or below exact operating costs', robotsCase, () => {
    const charges = integers(50_000, i => i % 2 ? 1 : 100_000);
    const costs = integers(50_000, i => i % 2 ? 99_999 : 1);
    return { label: '25,000 alternating robots exactly exhaust the budget', input: [charges, costs, 100_000 + 25_000 * 12_500 * 100_000], expected: 25_000 };
  }],
};

export function windowCases(number) {
  const family = families[number];
  if (!family) return [];
  const [label, generate, large] = family;
  const draw = randomInt(number);
  const inputs = new Set();
  const cases = [];
  while (cases.length < 128) {
    const item = generate(draw);
    if (!item) continue;
    const key = JSON.stringify(item.input);
    if (inputs.has(key)) continue;
    inputs.add(key);
    cases.push({ ...item, label: label + ' ' + (cases.length + 1) });
  }
  return [...cases, large()];
}
