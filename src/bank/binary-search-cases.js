import { inputReadLimit } from './search-budget.js';

export function binarySearchCases(number) {
  if (number !== 704) return [];
  return [1024, 4097, 10_000].map((length, i) => {
    let seed = 103 + i;
    let value = -10_000;
    const index = i === 2 ? length - 2 : Math.floor(length * 0.87);
    const nums = Array.from({ length }, (_, j) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      value += (i === 1 && j === index) ? 2 : 1 + (seed >>> 31);
      return value;
    });
    const target = i === 1 ? nums[index] - 1 : nums[index];
    return {
      label: 'Logarithmic search in ' + length.toLocaleString('en-US') + ' irregularly spaced values',
      input: [nums, target], expected: nums.indexOf(target), inputReadLimit: inputReadLimit(length),
    };
  });
}
