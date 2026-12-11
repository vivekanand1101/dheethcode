// An empty error means the input satisfies the problem statement.
function matchesType(value, type) {
  if (type.endsWith('[]') || type.startsWith('list<')) {
    const element = type.endsWith('[]') ? type.slice(0, -2) : type.slice(5, -1);
    return Array.isArray(value) && value.every(item => matchesType(item, element));
  }
  switch (type) {
    case 'integer': case 'long': return Number.isSafeInteger(value);
    case 'double': return Number.isFinite(value);
    case 'character': return typeof value === 'string' && Array.from(value).length === 1;
    case 'string': return typeof value === 'string';
    case 'ListNode': return matchesType(value, 'integer[]');
    case 'TreeNode': return Array.isArray(value) && value.every(item => item === null || Number.isSafeInteger(item));
    case 'arguments': return Array.isArray(value) && value.every(Array.isArray);
    case 'pointers': return Array.isArray(value) && value.every(pair =>
      Array.isArray(pair) && pair.length === 2 && Number.isSafeInteger(pair[0]) &&
      (pair[1] === null || Number.isInteger(pair[1]) && pair[1] >= 0 && pair[1] < value.length));
    default: return true;
  }
}

export function inputError(problem, input) {
  const problemId = problem.id;
  const [values, target] = input;
  if (problem.inputTypes) {
    for (const [index, type] of problem.inputTypes.entries()) {
      if (!matchesType(input[index], type)) return problem.params[index] + ' expects ' + type + '.';
    }
  }
  if (problem.method === '__init__') {
    if (!values.length || values.length !== target.length) return 'Each operation needs a matching argument list, including the constructor.';
    if (!problem.starter.includes('class ' + values[0] + ':')) return 'Use the class name from the starter as the first operation.';
    if (values.slice(1).some(name => name.startsWith('_') || !problem.starter.includes('def ' + name + '('))) {
      return 'Use the public operation names from the starter.';
    }
  }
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

  if (problemId !== 'two-sum' && problemId !== 'binary-search') return '';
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
