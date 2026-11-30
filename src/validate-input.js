// An empty error means the input satisfies the problem statement.
export function inputError(problemId, [values, target]) {
  if (problemId === 'daily-temperatures') {
    if (!Array.isArray(values) || values.length < 1 || values.length > 100_000) {
      return 'temperatures must contain 1 to 100,000 integers.';
    }
    return values.every(value => Number.isInteger(value) && value >= 30 && value <= 100)
      ? '' : 'Each temperature must be an integer between 30 and 100.';
  }
  if (problemId === 'valid-parentheses') {
    if (typeof values !== 'string' || values.length < 1 || values.length > 10000) {
      return 's must be a string containing 1 to 10,000 characters.';
    }
    return /[^(){}\[\]]/.test(values) ? 's may contain only parentheses, square brackets, and braces.' : '';
  }

  const twoSum = problemId === 'two-sum';
  const minimum = twoSum ? 2 : 1;
  const bound = twoSum ? 1000000000 : 10000;
  if (!Array.isArray(values) || values.length < minimum || values.length > 10000) {
    return 'nums must contain ' + minimum + ' to 10,000 integers.';
  }
  const inRange = value => Number.isInteger(value) && Math.abs(value) <= bound;
  if (!inRange(target) || !values.every(inRange)) {
    return 'nums and target must contain integer values between ' + -bound + ' and ' + bound + '.';
  }

  if (twoSum) {
    const counts = new Map();
    let pairs = 0;
    for (const value of values) {
      pairs += counts.get(target - value) ?? 0;
      if (pairs > 1) break;
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return pairs === 1 ? '' : 'Exactly one pair of distinct indices must add up to target.';
  }
  return values.some((value, i) => i > 0 && value <= values[i - 1])
    ? 'nums must contain distinct integers in strictly increasing order.' : '';
}
