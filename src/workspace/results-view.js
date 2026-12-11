import { node } from '../shared/dom.js';
import { dataRow, display, inputText } from './format.js';
import { renderOutputDiff } from './output-comparison.js';
import { state } from './state.js';

/** The headline verdict for a Run or Submit outcome. */
export function verdict(run) {
  if (run.error?.startsWith('Invalid testcase')) return 'Invalid Testcase';
  if (run.error?.includes('Time limit exceeded')) return 'Time Limit Exceeded';
  if (run.results.some(item => ['SyntaxError', 'IndentationError', 'TabError'].includes(item.errorType))) return 'Syntax Error';
  if (run.error || run.results.some(item => item.error)) return 'Runtime Error';
  if (run.results.length === run.total && run.results.every(item => item.passed)) return run.mode === 'run' ? 'Passed' : 'Accepted';
  return 'Wrong Answer';
}

function appendCaseValues(row, result) {
  const input = dataRow('Input', inputText(state.problem, result.input));
  if (!result.error && result.numericComparison) {
    const values = node('div', undefined, 'numeric-comparison');
    values.append(dataRow('Expected', result.numericComparison.expected), dataRow('Returned', result.numericComparison.actual));
    row.append(values, input);
    return;
  }
  row.append(input);
  const compareText = !result.error && !result.passed && result.actualPreview === undefined;
  const excerpt = result.comparisonWindow;
  const expected = excerpt?.expected ?? display(result.expected, !compareText);
  const expectedRow = dataRow('Expected', expected);
  row.append(expectedRow);
  if (!result.error) {
    const returned = excerpt?.actual ?? result.actualPreview ?? display(result.actual, !compareText);
    const returnedRow = dataRow('Returned', returned);
    row.append(returnedRow);
    if (!result.passed && result.actualPreview !== undefined) {
      returnedRow.append(node('small', 'Showing the Python representation of this value.', 'diff-note'));
    }
    if (compareText) {
      if (excerpt && (excerpt.start || excerpt.expectedTruncated || excerpt.actualTruncated)) {
        expectedRow.before(node('p', 'Output excerpt starting at character ' + (excerpt.start + 1).toLocaleString() + '.', 'diff-note'));
      }
      if (expected !== returned) renderOutputDiff(expectedRow, returnedRow, expected, returned);
      else returnedRow.append(node('small', 'The displayed values match, but the judge rejected the result.', 'diff-note'));
    }
  }
}

function lineJump(line) {
  const {execution} = state;
  const jump = node('button', 'Go to line ' + line, 'case-location');
  jump.type = 'button';
  jump.onclick = () => {
    if (state.editor.code() !== execution.code) {
      const submittedLine = execution.code.split('\n')[line - 1] ?? '';
      jump.replaceWith(dataRow('Submitted line ' + line + ' (draft has changed)', submittedLine));
      return;
    }
    state.panes.select('code');
    state.editor.focusLine(line);
  };
  return jump;
}

function resultCase(result, index, open) {
  const row = node('details', undefined, 'result-case');
  row.open = open;
  const title = node('summary');
  const caseName = 'Case ' + (index + 1) + (result.label ? ' · ' + result.label : '');
  const hasLine = Number.isInteger(result.errorLine) && result.errorLine > 0;
  const caseStatus = result.passed ? 'Passed' : hasLine ? 'Failed · Line ' + result.errorLine : 'Failed';
  title.append(node('span', caseName), node('span', caseStatus, result.passed ? 'positive' : 'negative'));
  row.append(title);
  // Build details lazily: a submission can hold thousands of cases.
  function showDetails() {
    if (!row.open || row.childElementCount > 1) return;
    if (result.error) {
      row.append(node('pre', String(result.error), 'traceback'));
      if (hasLine) row.append(lineJump(result.errorLine));
    }
    if (Number.isInteger(result.workSteps)) {
      row.append(dataRow('Python loop steps and calls', result.workSteps.toLocaleString() + ' / ' + result.workLimit.toLocaleString() + ' allowed'));
    }
    if (Number.isInteger(result.inputReads)) {
      row.append(dataRow('Input elements read or requested', result.inputReads + ' / ' + result.inputReadLimit + ' allowed'));
    }
    appendCaseValues(row, result);
    if (result.output) row.append(dataRow('Output log', String(result.output)));
    if (result.source) row.append(dataRow('Journal source', result.source));
  }
  showDetails();
  row.addEventListener('toggle', showDetails);
  return row;
}

/** Render the Test Result tab. The first failing case opens directly under the summary. */
export function renderResults(body, rerender) {
  const {execution, invalidInput, caseFields} = state;
  if (!execution) {
    body.append(node('p', state.busy ? 'Running testcases…' : 'Run or submit your solution to see results.', 'empty-state'));
    return;
  }
  const passed = execution.results.filter(result => result.passed).length;
  const complete = !execution.error && passed === execution.total && execution.results.length === execution.total;
  const summary = node('div', undefined, 'summary ' + (complete ? 'success' : 'failure'));
  summary.append(node('strong', verdict(execution)), node('span', passed + ' / ' + execution.total + ' passed'));
  body.append(summary);
  const firstFailed = execution.results.findIndex(result => !result.passed);
  if (execution.error && execution.results[firstFailed]?.error !== execution.error) {
    body.append(node('pre', String(execution.error), 'traceback'));
  }
  if (invalidInput && caseFields.includes(invalidInput.fields)) {
    const edit = node('button', 'Edit testcase', 'edit-case');
    edit.type = 'button';
    edit.addEventListener('click', () => {
      state.selectedExample = caseFields.indexOf(invalidInput.fields);
      state.activeTab = 'cases';
      rerender();
      body.querySelector('[aria-invalid=true]')?.focus();
    });
    body.append(edit);
  }
  execution.results.forEach((result, index) => {
    const row = resultCase(result, index, index === firstFailed);
    if (index === firstFailed) summary.after(row);
    else body.append(row);
  });
}
