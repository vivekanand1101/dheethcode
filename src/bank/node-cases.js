import { treeCases } from './tree-cases.js';

const listLimits = new Map([
  [2,100], [19,30], [21,50], [25,5000], [82,300], [83,300], [86,200],
  [92,500], [138,1000], [141,10000], [142,10000], [143,50000], [160,30000],
  [202,2147483647], [206,5000], [234,100000], [287,100000], [328,10000], [876,100],
]);

function linkedCase(number, n, seed) {
  let state = 304637 + seed * 973;
  function pick(bound) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * bound);
  }
  if (number === 202) {
    // Every positive integer eventually reaches 1 or the decimal unhappy-number cycle through 4.
    let digitSum = n;
    while (digitSum !== 1 && digitSum !== 4) {
      digitSum = [...String(digitSum)].reduce((sum, digit) => sum + Number(digit) ** 2, 0);
    }
    return { input: [n], expected: digitSum === 1 };
  }
  const nums = Array.from({length: n}, () => 1 + pick(9));
  const single = expected => ({ input: [nums], expected });
  const ascending = (left, right) => left - right;
  switch (number) {
    case 2: {
      const other = Array.from({length: 1 + pick(n)}, () => pick(10));
      if (seed % 3 === 0) { nums.fill(9); other.fill(0); other.length = 1; other[0] = 1; }
      else other[other.length-1] ||= 1;
      const asInt = digits => BigInt(digits.slice().reverse().join(''));
      const output = [...String(asInt(nums) + asInt(other))].reverse().map(Number);
      return { input: [nums, other], expected: output };
    }
    case 19: {
      const k = 1 + pick(n);
      return { input: [nums, k], expected: nums.filter((_, i) => i !== n - k) };
    }
    case 21: {
      nums.sort(ascending);
      const other = Array.from({length: seed % 3 ? 1 + pick(n) : n}, () => pick(10)).sort(ascending);
      return { input: [nums, other], expected: [...nums, ...other].sort(ascending) };
    }
    case 25: {
      const k = 1 + pick(n);
      const output = nums.map((v,i) => {
        const start = i - i % k;
        return start + k <= n ? nums[start + k - 1 - i % k] : v;
      });
      return { input: [nums, k], expected: output };
    }
    case 82: case 83: {
      nums.forEach((_, i) => { nums[i] = pick(Math.min(201, n+2)) - Math.min(100, n >> 1); });
      nums.sort(ascending);
      return single(nums.filter((v, i) => v !== nums[i-1] && (number === 83 || v !== nums[i+1])));
    }
    case 86: {
      const pivot = 1 + pick(10);
      return { input: [nums, pivot], expected: [...nums.filter(x => x < pivot), ...nums.filter(x => x >= pivot)] };
    }
    case 92: {
      const left = 1 + pick(n), right = left + pick(n-left+1);
      return { input: [nums, left, right], expected: [...nums.slice(0,left-1), ...nums.slice(left-1,right).reverse(), ...nums.slice(right)] };
    }
    case 138: {
      const pairs = nums.map((v,i) => [v, [null, i, 0, n-1, pick(n)][pick(5)]]);
      return { input: [pairs], expected: pairs };
    }
    case 141: case 142: {
      const pos = [-1, 0, n-1, pick(n)][seed % 4];
      return { input: [nums, pos], expected: number === 141 ? pos !== -1 : pos === -1 ? null : pos };
    }
    case 143: return single(nums.map((_,i) => nums[i % 2 ? n-1-(i >> 1) : (i >> 1)]));
    case 160: {
      const a = seed % 3 === 0 ? n : pick(n);
      const b = seed % 3 === 0 ? n : pick(a+1);
      const other = [...Array.from({length: b}, () => 1 + pick(9)), ...nums.slice(a)];
      return { input: [nums, other, a, b], expected: nums[a] ?? null };
    }
    case 206: return single(nums.slice().reverse());
    case 234: {
      for (let i = 0; i < (n >> 1); i++) nums[n-1-i] = nums[i];
      if (seed % 2 && n > 1) nums[(n >> 1)-1] = (nums[(n >> 1)-1] + 1) % 10;
      return single(nums.every((v,i) => v === nums[n-1-i]));
    }
    case 287: {
      const duplicate = 1 + pick(n);
      for (let i = 0; i < n; i++) nums[i] = i + 1;
      nums.push(duplicate);
      for (let i = n; i > 0; i--) {
        const j = pick(i+1);
        [nums[i], nums[j]] = [nums[j], nums[i]];
      }
      return single(duplicate);
    }
    case 328: return single([...nums.filter((_,i) => i % 2 === 0), ...nums.filter((_,i) => i % 2 === 1)]);
    case 876: return single(nums.slice(n >> 1));
  }
}

export function nodeCases(number) {
  const limit = listLimits.get(number);
  if (!limit) return treeCases(number);
  const cases = Array.from({length: 40}, (_, seed) => {
    const n = number === 202 ? 1 + (16790737 * (seed+1)) % limit : 1 + (seed * 17 + 3) % Math.min(47, limit);
    return { label: 'List pattern ' + (seed+1), ...linkedCase(number, n, seed) };
  });
  cases.push({ label: 'Published size bound of ' + limit, ...linkedCase(number, limit, 88) });
  return cases;
}
