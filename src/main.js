import { mountDheethChat } from './dheeth-chat.js';
import { renderOutputDiff } from './output-comparison.js';
import { complexityFor } from './bank/complexity.js';
import { loadSavedStatement, renderSavedStatement } from './source-statement.js';
import { difficultyLabel } from './difficulty.js';
import logoUrl from '../desktop/icon.svg?url';
import { installPopupDismissal } from './popup-dismissal.js';
import { initClock } from './practice-clock.js';
import { problems } from './problems.js';
import { judge, warmPython } from './runner.js';
import { inputError } from './validate-input.js';
import { showDashboard, hideDashboard } from './dashboard.js';
import { initWorkspacePanes } from './workspace-panes.js';
import './style.css';

const el = id => document.getElementById(id);
const paths = {
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1',
  left: 'm14 6-6 6 6 6', right: 'm10 6 6 6-6 6',
  upload: 'M12 16V3m-5 5 5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4',
  doc: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
  book: 'M4 4h10a3 3 0 0 1 3 3v13a3 3 0 0 0-3-2H4zM17 7h3v14',
  clock: 'M3 11a9 9 0 1 1 1.5 6M3 5v6h6M12 7v5l3 2',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-4-13-3 16',
  case: 'M12 4H4v16h16v-8m-12 0 4 4L21 5',
  terminal: 'm4 6 5 5-5 5m8 1h8', check: 'M20 6 9 17l-5-5',
};
document.querySelectorAll('[data-icon]').forEach(icon => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', paths[icon.dataset.icon]);
  svg.append(path); icon.append(svg);
});
document.getElementById('app-icon').href = logoUrl;
const storagePrefix = 'practice-room:';
function read(key) {
  try { return localStorage.getItem(storagePrefix + key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem(storagePrefix + key, value); return true; } catch { return false; }
}
function node(tag, value, className) {
  const result = document.createElement(tag);
  if (value !== undefined) result.textContent = value;
  if (className) result.className = className;
  return result;
}

const examplesTab = el('cases-tab');
const resultsTab = el('results-tab');
let problem = problems.find(item => item.id === read('active')) ?? problems[0];
let selectedExample = 0;
let activeTab = 'cases';
let caseFields = loadCaseFields();
const preparedCases = new WeakMap();
let invalidInput;
let execution = null;
let busy = false;
let editor;
let editorLoading;
let clock;
let page = 'description';
const panes = initWorkspacePanes(el('workspace'), () => editor?.measure());
const solved = new Set(problems.filter(item => read('solved:' + item.id) === 'yes').map(item => item.id));

function badge(text, kind) {
  return node('span', text, 'badge ' + kind);
}
function display(value, compact = true) {
  if (value === undefined || value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) {
    const items = compact ? value.slice(0, 200) : value;
    const suffix = items.length < value.length ? ', … (' + value.length + ' items)' : '';
    return '[' + items.map(item => display(item, compact)).join(', ') + suffix + ']';
  }
  if (compact && typeof value === 'string' && value.length > 1200) return JSON.stringify(value.slice(0, 1200)) + ' … (' + value.length + ' characters)';
  return JSON.stringify(value);
}
function inputText(input) {
  return problem.params.map((name, index) => name + ' = ' + display(input[index])).join('\n');
}
function dataRow(label, text) {
  const row = node('div', undefined, 'data-row');
  row.append(node('span', label, 'data-label'), node('pre', text));
  return row;
}

function submissions(problemId = problem.id) {
  try {
    const records = JSON.parse(read('submissions:' + problemId) ?? '[]');
    return Array.isArray(records) ? records : [];
  } catch { return []; }
}

function prose(text) {
  const paragraph = node('p', undefined, 'statement');
  const terms = new Set([...problem.params, 'True', 'False']);
  for (const part of text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\b\w+\b)/)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) paragraph.append(node('strong', part.slice(2, -2)));
    else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) paragraph.append(node('em', part.slice(1, -1)));
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) paragraph.append(node('code', part.slice(1, -1)));
    else paragraph.append(terms.has(part) ? node('code', part) : document.createTextNode(part));
  }
  return paragraph;
}

installPopupDismissal(() => document.querySelectorAll('.problem-disclosure[open]'), (popup, returnFocus) => {
  popup.open = false;
  if (returnFocus) popup.querySelector('summary').focus();
});

function disclosure(label, text) {
  const details = node('details', undefined, 'problem-disclosure');
  const content = node('div', text, 'chip-content');
  content.tabIndex = -1;
  details.append(node('summary', label), content);
  return details;
}

function problemSpoiler(label, ...paragraphs) {
  const section = node('details', undefined, 'problem-spoiler');
  section.append(node('summary', label));

  // Keep concealed answers out of the reader, including find-in-page results.
  const answer = node('div', undefined, 'spoiler-answer');
  answer.append(...paragraphs.map(text => node('p', text)));
  section.addEventListener('toggle', () => {
    if (section.open) section.append(answer);
    else answer.remove();
  });
  return section;
}

function pythonSource(source) {
  const block = node('pre', source, 'solution-code');
  import('./python-editor.js').then(({highlightSource}) => {
    if (block.isConnected) highlightSource(block, source);
  }).catch(() => { /* Keep the selectable plain text if the editor module is unavailable. */ });
  return block;
}

function appendProblemStatement(body) {
  for (const paragraph of problem.description.split(/\n\s*\n/)) body.append(prose(paragraph.trim()));
  const shownExamples = problem.publishedExamples ?? problem.examples;
  shownExamples.forEach((example, index) => {
    const sample = node('div', undefined, 'sample');
    const labelLine = (label, value) => {
      const line = node('div');
      line.append(node('strong', label + ': '), document.createTextNode(value));
      return line;
    };
    sample.append(labelLine('Input', inputText(example.input).split('\n').join(', ')),
      labelLine('Output', display(example.expected)));
    const originalIndex = problem.examples.findIndex(item => JSON.stringify(item.input) === JSON.stringify(example.input));
    const explanation = example.explanation ?? problem.examples[originalIndex]?.explanation ?? problem.explanations?.[originalIndex];
    if (explanation) sample.append(labelLine('Explanation', explanation));
    body.append(node('h2', 'Example ' + (index + 1) + ':'), sample);
  });
  const constraints = node('ul', undefined, 'constraints');
  for (const constraint of problem.constraints) {
    const line = node('li');
    if (constraint.includes('≤')) line.append(node('code', constraint));
    else line.append(...prose(constraint).childNodes);
    constraints.append(line);
  }
  body.append(node('h2', 'Constraints:'), constraints);
}

function renderProblem() {
  const body = el('problem');
  document.querySelectorAll('[data-page]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.page === page));
  });
  body.replaceChildren();
  if (page === 'description') {
    const tags = node('div', undefined, 'tags');
    tags.append(difficultyLabel(problem.difficulty, 'badge difficulty'), disclosure('Topics', problem.category),
      disclosure('Hint', problem.hint));
    if (solved.has(problem.id)) tags.append(badge('Solved', 'solved'));
    const number = problem.number;
    const heading = node('h1', number + '. ' + problem.title);
    const statement = node('div');
    body.append(heading, tags, statement);
    const saved = loadSavedStatement(number);
    if (saved) {
      statement.setAttribute('aria-busy', 'true');
      saved.then(record => {
        if (!statement.isConnected) return;
        if (!Array.isArray(record.nodes) || !record.nodes.length) throw new Error('Empty statement');
        statement.append(renderSavedStatement(record.nodes));
        if (record.title) heading.textContent = number + '. ' + record.title;
      }).catch(() => {
        if (statement.isConnected) appendProblemStatement(statement);
      }).finally(() => statement.removeAttribute('aria-busy'));
    } else {
      appendProblemStatement(statement);
    }
    const {approach, time, notes} = complexityFor(problem.number);
    body.append(problemSpoiler('Time complexity', time),
      problemSpoiler('Approach and analysis', approach, notes));
  } else {
    body.append(node('h1', 'Submissions'));
    const history = submissions();
    if (!history.length) body.append(node('p', 'Your submissions for this problem will appear here.', 'empty-state'));
    for (const item of history) {
      const entry = node('details', undefined, 'submission-entry');
      const row = node('summary', undefined, 'history-row');
      row.append(node('strong', item.label, item.accepted ? 'positive' : 'negative'),
        node('span', item.passed + ' / ' + item.total), node('small', new Date(item.at).toLocaleString()));
      entry.append(row);
      entry.addEventListener('toggle', () => {
        if (!entry.open || entry.childElementCount > 1) return;
        entry.append(typeof item.code === 'string' ? pythonSource(item.code)
          : node('p', 'Source unavailable for this submission.', 'empty-state'));
      });
      body.append(entry);
    }
  }
  el('progress-label').textContent = solved.size + ' / ' + problems.length + ' solved';
  document.title = problem.title + ' · dheethcode';
}

function renderEditor() {
  if (editor) {
    editor.setProblem(problem);
    return;
  }
  if (editorLoading) return;
  el('save-status').textContent = 'Loading editor…';
  el('vim-toggle').disabled = true;
  el('run').disabled = el('submit').disabled = true;
  editorLoading = import('./python-editor.js').then(({createEditor}) => {
    el('vim-toggle').disabled = false;
    editor = createEditor({read, save});
    editor.setProblem(problem);
    el('run').disabled = el('submit').disabled = false;
  }).catch(() => {
    editorLoading = undefined;
    el('save-status').textContent = 'Could not load the editor. Reopen this problem to retry.';
  });
}

function exampleCases() {
  return problem.publishedExamples ?? problem.examples;
}

function caseStorageKey() {
  return (problem.publishedExamples ? 'published-cases:' : 'cases:') + problem.id;
}

function loadCaseFields() {
  const defaults = exampleCases().map(item => item.input.map(value => JSON.stringify(value)));
  const validRows = rows => Array.isArray(rows) && rows.every(row =>
    Array.isArray(row) && row.length === problem.params.length && row.every(value => typeof value === 'string'));
  try {
    const saved = JSON.parse(read(caseStorageKey()));
    if (validRows(saved) && saved.length > 0) return saved;
    if (problem.publishedExamples) {
      const prior = JSON.parse(read('cases:' + problem.id));
      if (validRows(prior)) {
        const edited = prior.filter((row, i) =>
          !problem.examples[i] || row.some((value, j) => value !== JSON.stringify(problem.examples[i].input[j])));
        return [...defaults, ...edited];
      }
    }
  } catch { /* Use problem examples if stored testcases cannot be read. */ }
  return defaults;
}

function renderCases(body) {
  const choices = node('div', undefined, 'case-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Testcases');
  caseFields.forEach((_, index) => {
    const button = node('button', 'Case ' + (index + 1), 'case-chip');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(selectedExample === index));
    button.addEventListener('click', () => {
      selectedExample = index;
      renderConsole();
      el('console-body').querySelectorAll('.case-chip')[index]?.focus();
    });
    const tab = node('span', undefined, 'case-tab');
    tab.append(button);
    if (caseFields.length > 1) {
      const remove = node('button', '×', 'case-remove');
      remove.type = 'button';
      remove.disabled = busy;
      remove.title = 'Remove Case ' + (index + 1);
      remove.setAttribute('aria-label', remove.title);
      remove.onclick = () => {
        caseFields.splice(index, 1);
        if (index < selectedExample) selectedExample--;
        selectedExample = Math.min(selectedExample, caseFields.length - 1);
        save(caseStorageKey(), JSON.stringify(caseFields));
        renderConsole();
        el('console-body').querySelector('.case-chip[aria-pressed=true]')?.focus();
      };
      tab.append(remove);
    }
    choices.append(tab);
  });
  const add = node('button', '+', 'case-add');
  add.type = 'button';
  add.disabled = busy;
  add.setAttribute('aria-label', 'Add testcase');
  add.title = 'Add testcase';
  add.addEventListener('click', () => {
    caseFields.push([...caseFields[selectedExample]]);
    selectedExample = caseFields.length - 1;
    save(caseStorageKey(), JSON.stringify(caseFields));
    renderConsole();
    el('console-body').querySelector('textarea')?.focus();
  });
  choices.append(add);
  body.append(choices);
  problem.params.forEach((param, index) => {
    const row = node('label', undefined, 'data-row case-field');
    const input = node('textarea');
    input.value = caseFields[selectedExample][index];
    input.rows = 1;
    input.spellcheck = false;
    input.name = param;
    input.autocomplete = 'off';
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('translate', 'no');
    input.disabled = busy;
    const fields = caseFields[selectedExample];
    input.addEventListener('input', () => {
      fields[index] = input.value;
      if (invalidInput?.fields === fields) {
        invalidInput = null;
        const previous = body.querySelector('[aria-invalid=true]');
        previous?.removeAttribute('aria-invalid');
        previous?.removeAttribute('aria-describedby');
        body.querySelector('.case-error')?.remove();
      }
      preparedCases.delete(fields);
      save(caseStorageKey(), JSON.stringify(caseFields));
    });
    row.append(node('span', param + ' =', 'data-label'), input);
    body.append(row);
    if (invalidInput?.fields === fields && invalidInput.fieldIndex === index) {
      const error = node('p', invalidInput.message, 'case-error');
      error.id = 'case-input-error';
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
      body.append(error);
    }
  });
}

function invalidCase(caseIndex, fieldIndex, detail) {
  const message = 'Case ' + (caseIndex + 1) + '. ' + detail;
  invalidInput = {fields: caseFields[caseIndex], fieldIndex, message};
  return new Error(message);
}

async function prepareVisibleCases() {
  const cases = caseFields.map((fields, i) => {
    if (preparedCases.has(fields)) return preparedCases.get(fields);
    const input = fields.map((text, j) => {
      try {
        return JSON.parse(text);
      } catch {
        const example = JSON.stringify(problem.examples[0].input[j]);
        throw invalidCase(i, j, 'Enter a valid ' + problem.params[j] + ' value, for example ' + example + '.');
      }
    });
    const key = JSON.stringify(input);
    const known = exampleCases().find(item => JSON.stringify(item.input) === key)
      ?? problem.examples.find(item => JSON.stringify(item.input) === key);
    if (known) return known;
    const reason = inputError(problem, input);
    if (reason) throw invalidCase(i, Math.max(0, problem.params.findIndex(name => reason.startsWith(name + ' '))), reason);
    return {input, expected: undefined};
  });
  const custom = cases.filter(item => item.expected === undefined);
  if (custom.length) {
    el('status').textContent = 'Checking custom cases…';
    const outcome = await judge({
      code: problem.solution, problem, referenceOutput: true,
      cases: custom.map(item => ({...item, expected: null})),
    });
    if (outcome.error) throw new Error(outcome.error);
    for (const [i, item] of custom.entries()) {
      const result = outcome.results[i];
      if (result.error || (problem.checker === 'twoSum' && !result.passed)) {
        throw invalidCase(cases.indexOf(item), 0, 'The inputs must satisfy the problem constraints.');
      }
      item.expected = result.actual;
    }
  }
  cases.forEach((item, i) => preparedCases.set(caseFields[i], item));
  return cases;
}

function verdict(run) {
  if (run.error?.startsWith('Invalid testcase')) return 'Invalid Testcase';
  if (run.error?.includes('Time limit exceeded')) return 'Time Limit Exceeded';
  if (run.results.some(item => ['SyntaxError', 'IndentationError', 'TabError'].includes(item.errorType))) return 'Syntax Error';
  if (run.error || run.results.some(item => item.error)) return 'Runtime Error';
  if (run.results.length === run.total && run.results.every(item => item.passed)) return run.mode === 'run' ? 'Passed' : 'Accepted';
  return 'Wrong Answer';
}

function appendCaseValues(row, result) {
  const input = dataRow('Input', inputText(result.input));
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

function renderResults(body) {
  if (!execution) {
    body.append(node('p', busy ? 'Running testcases…' : 'Run or submit your solution to see results.', 'empty-state'));
    return;
  }
  const passed = execution.results.filter(result => result.passed).length;
  const complete = !execution.error && passed === execution.total && execution.results.length === execution.total;
  const summary = node('div', undefined, 'summary ' + (complete ? 'success' : 'failure'));
  const heading = verdict(execution);
  summary.append(node('strong', heading), node('span', passed + ' / ' + execution.total + ' passed'));
  body.append(summary);
  const firstFailed = execution.results.findIndex(result => !result.passed);
  if (execution.error && execution.results[firstFailed]?.error !== execution.error) {
    body.append(node('pre', String(execution.error), 'traceback'));
  }
  if (invalidInput && caseFields.includes(invalidInput.fields)) {
    const edit = node('button', 'Edit testcase', 'edit-case');
    edit.type = 'button';
    edit.addEventListener('click', () => {
      selectedExample = caseFields.indexOf(invalidInput.fields);
      activeTab = 'cases';
      renderConsole();
      body.querySelector('[aria-invalid=true]')?.focus();
    });
    body.append(edit);
  }
  execution.results.forEach((result, index) => {
    const row = node('details', undefined, 'result-case');
    row.open = index === firstFailed;
    const title = node('summary');
    const caseName = 'Case ' + (index + 1) + (result.label ? ' · ' + result.label : '');
    const hasLine = Number.isInteger(result.errorLine) && result.errorLine > 0;
    const caseStatus = result.passed ? 'Passed' : hasLine ? 'Failed · Line ' + result.errorLine : 'Failed';
    title.append(node('span', caseName), node('span', caseStatus, result.passed ? 'positive' : 'negative'));
    row.append(title);
    function showDetails() {
      if (!row.open || row.childElementCount > 1) return;
      if (result.error) {
        row.append(node('pre', String(result.error), 'traceback'));
        if (hasLine) {
          const line = result.errorLine;
          const jump = node('button', 'Go to line ' + line, 'case-location');
          jump.type = 'button';
          jump.onclick = () => {
            if (editor.code() !== execution.code) {
              const submittedLine = execution.code.split('\n')[line - 1] ?? '';
              jump.replaceWith(dataRow('Submitted line ' + line + ' (draft has changed)', submittedLine));
              return;
            }
            panes.select('code');
            editor.focusLine(line);
          };
          row.append(jump);
        }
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
    if (index === firstFailed) summary.after(row);
    else body.append(row);
  });
}

function renderConsole() {
  examplesTab.setAttribute('aria-pressed', String(activeTab === 'cases'));
  resultsTab.setAttribute('aria-pressed', String(activeTab === 'results'));
  const body = el('console-body');
  body.setAttribute('aria-label', activeTab === 'cases' ? 'Testcases' : 'Test results');
  body.replaceChildren();
  if (activeTab === 'cases') renderCases(body);
  else renderResults(body);
}

async function execute(mode) {
  const submitting = mode === 'submit';
  if (!editor) await editorLoading;
  if (busy || !editor || dashboardOpen) return;
  busy = true;
  if (submitting) clock?.pause();
  const moveFocus = panes.compact.matches || document.activeElement.closest('.actions');
  panes.select('tests');
  if (moveFocus) resultsTab.focus();
  el('run').disabled = el('submit').disabled = el('next').disabled = el('prev').disabled = el('library').disabled = true;
  const code = editor.code();
  let cases = [];
  execution = null;
  invalidInput = null;
  activeTab = 'results';
  el('status').textContent = 'Starting Python…';
  el('judge-announcement').textContent = submitting ? 'Submitting your solution…' : 'Running your testcases…';
  renderConsole();
  try {
    cases = submitting ? [...problem.examples, ...problem.tests] : await prepareVisibleCases();
    const outcome = await judge({
      code, problem, cases,
      onProgress: message => { el('status').textContent = message; },
    });
    execution = {...outcome, code, mode, results: outcome.results ?? [], total: cases.length};
    if (submitting && !execution.error && execution.results.length === cases.length && execution.results.every(result => result.passed)) {
      solved.add(problem.id);
      save('solved:' + problem.id, 'yes');
      renderProblem();
    }
  } catch (error) {
    const message = error.message ?? String(error);
    execution = cases.length
      ? {results: [], error: message, total: cases.length}
      : {results: [], error: 'Invalid testcase. ' + message, total: caseFields.length};
  } finally {
    if (submitting && cases.length && execution) {
      const passed = execution.results.filter(result => result.passed).length;
      const accepted = !execution.error && passed === execution.total;
      const label = verdict(execution);
      const record = {accepted, label, passed, total: execution.total, at: Date.now(), code};
      const history = [record, ...submissions()];
      if (!save('submissions:' + problem.id, JSON.stringify(history))) {
        record.code = undefined;
        save('submissions:' + problem.id, JSON.stringify(history));
      }
      if (page === 'submissions') renderProblem();
    }
    busy = false;
    el('run').disabled = el('submit').disabled = el('next').disabled = el('prev').disabled = el('library').disabled = false;
    el('status').textContent = '';
    if (execution) {
      const passed = execution.results.filter(result => result.passed).length;
      el('judge-announcement').textContent = invalidInput?.message ?? verdict(execution) + '. ' + passed + ' of ' + execution.total + ' testcases passed.';
    }
    renderConsole();
  }
}

function selectProblem(item) {
  if (busy || problem.id === item.id) return;
  problem = item;
  clock?.selectProblem(item.id);
  caseFields = loadCaseFields();
  page = 'description';
  el('problem').scrollTop = 0;
  save('active', item.id);
  execution = null;
  invalidInput = null;
  selectedExample = 0;
  activeTab = 'cases';
  renderProblem();
  renderEditor();
  renderConsole();
  panes.select('problem');
  focusProblemTitle();
}

let dashboardOpen = false;
let libraryView = 'problems';
function focusProblemTitle() {
  const heading = el('problem').querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
}
function showWorkspace(show) {
  document.body.classList.toggle('workspace-open', show);
  for (const region of document.querySelectorAll('body > .topbar, body > .workspace')) {
    region.hidden = !show;
  }
}
function openLibrary() {
  if (busy) return;
  clock?.pause();
  dashboardOpen = true;
  showWorkspace(false);
  const statuses = new Map(problems.map(({ id }) => {
    if (solved.has(id)) return [id, 'Solved'];
    const records = submissions(id);
    if (records.some(record => record?.accepted)) return [id, 'Solved'];
    return [id, records.length ? 'Attempted' : 'Todo'];
  }));
  function getHistory() {
    return problems.flatMap(({ id }) => submissions(id)
      .filter(record => record?.at != null)
      .map(record => ({ problemId: id, passed: record.accepted, date: new Date(record.at) })));
  }
  showDashboard({problems, getHistory, getStatus: item => statuses.get(item.id), initialView: libraryView, read, save, onSelect: (id, view) => {
    const selection = problems.find(item => item.id === id);
    if (!selection) return;
    libraryView = view;
    const library = el('library');
    library.title = view === 'plan' ? 'Plan' : 'Problem List';
    library.setAttribute('aria-label', library.title);
    library.querySelector('span').textContent = library.title;
    clock ??= initClock(el('practice-clock'), problem.id);
    showWorkspace(true);
    if (selection.id === problem.id) {
      page = 'description';
      renderProblem();
      el('problem').scrollTop = 0;
      panes.select('problem');
      focusProblemTitle();
    } else {
      selectProblem(selection);
    }
    document.title = selection.title + ' · dheethcode';
    if (!editor) renderEditor();
    warmPython();
    editor?.measure();
    hideDashboard();
    dashboardOpen = false;
  }});
}

el('library').addEventListener('click', openLibrary);
el('home').addEventListener('click', openLibrary);
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => {
  page = button.dataset.page;
  renderProblem();
  el('problem').scrollTop = 0;
}));
el('prev').addEventListener('click', () => selectProblem(problems[(problems.indexOf(problem) + problems.length - 1) % problems.length]));
el('next').addEventListener('click', () => selectProblem(problems[(problems.indexOf(problem) + 1) % problems.length]));
examplesTab.addEventListener('click', () => { activeTab = 'cases'; renderConsole(); });
resultsTab.addEventListener('click', () => { activeTab = 'results'; renderConsole(); });
el('run').addEventListener('click', () => execute('run'));
el('submit').addEventListener('click', () => execute('submit'));
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !dashboardOpen && !event.target.closest?.('.dheeth-chat')) {
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) execute(event.shiftKey ? 'submit' : 'run');
  }
}, {capture: true});

function setupSplitter(id, parentSelector, variable, vertical) {
  const bar = el(id);
  const parent = document.querySelector(parentSelector);
  const min = Number(bar.getAttribute('aria-valuemin'));
  const max = Number(bar.getAttribute('aria-valuemax'));
  function setSize(value) {
    const size = Math.round(Math.max(min, Math.min(max, value)));
    parent.style.setProperty(variable, size + '%');
    bar.setAttribute('aria-valuenow', String(size));
    bar.setAttribute('aria-valuetext', size + '%');
  }
  const initial = Number(read(id));
  if (initial >= min && initial <= max) setSize(initial);
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    bar.setPointerCapture(event.pointerId);
  });
  bar.addEventListener('pointermove', event => {
    if (!bar.hasPointerCapture(event.pointerId)) return;
    const rect = parent.getBoundingClientRect();
    setSize(vertical ? 100 * (event.clientX - rect.left) / rect.width : 100 * (event.clientY - rect.top) / rect.height);
  });
  bar.addEventListener('lostpointercapture', () => save(id, bar.getAttribute('aria-valuenow')));
  bar.addEventListener('keydown', event => {
    const keys = vertical ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (![...keys, 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') setSize(min);
    else if (event.key === 'End') setSize(max);
    else setSize(Number(bar.getAttribute('aria-valuenow')) + (event.key === keys[0] ? -2 : 2));
    save(id, bar.getAttribute('aria-valuenow'));
  });
}
setupSplitter('column-resize', '.workspace', '--left-size', true);
setupSplitter('row-resize', '.right-column', '--code-size', false);
renderConsole();
mountDheethChat({ read, save });
openLibrary();

// Let the library paint before beginning the one-time local interpreter startup.
requestAnimationFrame(() => setTimeout(warmPython, 0));
