import budgets from './work-budgets.json' with { type: 'json' };

// Fingerprint only the handful of selected cases. A changed input must be recalibrated.
export function inputSignature(input) {
  const text = JSON.stringify(input);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}

export function applyWorkBudgets(number, tests) {
  for (const [index, signature, limit] of budgets[number] ?? []) {
    const row = tests[index];
    if (row && inputSignature(row.input) === signature) tests[index] = {...row, workLimit: limit};
  }
  return tests;
}
