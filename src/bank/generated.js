// Construct only the selected question's generated cases when Submit asks for them.
import { applyWorkBudgets } from './work-budgets.js';
import { backtrackCases } from './generated-backtracking.js';
import { binarySearchCases } from './binary-search-cases.js';
import { medianSearchCases, rotatedSearchCases } from './search-budget.js';
import { scaleLadderCases } from './scale-ladders.js';
import { arrayCases } from './generated-arrays.js';
import { stateCases } from './generated-state.js';
import { graphCases } from './generated-graphs.js';
import { dpCases } from './generated-dp.js';
import { mathTextCases } from './generated-math-text.js';
import { referenceShapeCases } from './reference-shapes.js';
import { nodeCases } from './node-cases.js';
import { windowCases } from './generated-windows.js';

export function generatedCases(number) {
  return [
    ...arrayCases(number),
    ...backtrackCases(number),
    ...binarySearchCases(number),
    ...dpCases(number),
    ...graphCases(number),
    ...mathTextCases(number),
    ...nodeCases(number),
    ...rotatedSearchCases(number),
    ...medianSearchCases(number),
    ...stateCases(number),
    ...scaleLadderCases(number),
    ...windowCases(number),
    ...referenceShapeCases(number),
  ];
}

export function appendGenerated(number, examples, tests) {
  const byInput = new Set([...examples, ...tests].map((row) => JSON.stringify(row.input)));
  const result = [...tests];
  for (const row of generatedCases(number)) {
    const key = JSON.stringify(row.input);
    if (byInput.has(key)) continue;
    byInput.add(key);
    result.push(row);
  }
  // Both tasks have single-pass or two-pass solutions. Charge bulk copies as well as indexing.
  if (number === 1480 || number === 238) {
    for (const [i, row] of result.entries()) {
      const length = row.input[0].length;
      if (length >= 256 && length <= 5000) result[i] = {...row, inputReadLimit: 8 * length};
    }
  }
  return applyWorkBudgets(number, result);
}
