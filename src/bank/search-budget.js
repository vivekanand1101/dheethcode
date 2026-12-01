// Allow several probes per binary-search step, including a separate pivot search.
export function inputReadLimit(length) {
  return 8 * Math.ceil(Math.log2(length + 1));
}

export function rotatedSearchCases(number) {
  if (number !== 33 && number !== 153) return [];
  const cases = [];
  for (const size of [257, 1024, 4097, 5000]) {
    for (const pivot of [1, Math.floor(size / 3), size - 1]) {
      // Keep distinct values within [-5000, 5000], with irregular, reproducible gaps.
      let state = size + pivot;
      let value = -4900 + pivot % 223;
      const sorted = Array.from({length: size}, () => {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        value += 1 + (state >>> 31);
        return value;
      });
      const nums = [...sorted.slice(pivot), ...sorted.slice(0, pivot)];
      const label = size + ' elements, rotation at ' + pivot;
      const limit = inputReadLimit(size);
      if (number === 153) {
        cases.push({label, input: [nums], expected: sorted[0], inputReadLimit: limit});
      } else {
        const index = size - 2;
        const gap = sorted.find((v,i) => i && v - sorted[i-1] > 1);
        cases.push(
          {label: label + ', late hit', input: [nums, nums[index]], expected: index, inputReadLimit: limit},
          {label: label + ', missing interior value', input: [nums, gap - 1], expected: -1, inputReadLimit: limit},
        );
      }
    }
  }
  return cases;
}
