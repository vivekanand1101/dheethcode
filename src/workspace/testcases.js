import { judge } from '../judge/runner.js';
import { inputError } from '../judge/validate-input.js';
import { el, node } from '../shared/dom.js';
import { read, save } from '../shared/storage.js';
import { state } from './state.js';

// Parsed cases keyed by their field arrays, so unchanged cases skip revalidation.
const preparedCases = new WeakMap();

function exampleCases() {
  return state.problem.publishedExamples ?? state.problem.examples;
}

function caseStorageKey() {
  const {problem} = state;
  return (problem.publishedExamples ? 'published-cases:' : 'cases:') + problem.id;
}

function saveCaseFields() {
  save(caseStorageKey(), JSON.stringify(state.caseFields));
}

/** The current problem's saved testcase fields, or its examples. */
export function loadCaseFields() {
  const {problem} = state;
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

function caseTabs(rerender) {
  const {caseFields, busy} = state;
  const choices = node('div', undefined, 'case-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Testcases');
  caseFields.forEach((_, index) => {
    const button = node('button', 'Case ' + (index + 1), 'case-chip');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.selectedExample === index));
    button.addEventListener('click', () => {
      state.selectedExample = index;
      rerender();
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
        if (index < state.selectedExample) state.selectedExample--;
        state.selectedExample = Math.min(state.selectedExample, caseFields.length - 1);
        saveCaseFields();
        rerender();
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
    caseFields.push([...caseFields[state.selectedExample]]);
    state.selectedExample = caseFields.length - 1;
    saveCaseFields();
    rerender();
    el('console-body').querySelector('textarea')?.focus();
  });
  choices.append(add);
  return choices;
}

/** Render the Testcase tab: case tabs plus one editable field per parameter. */
export function renderCases(body, rerender) {
  body.append(caseTabs(rerender));
  const fields = state.caseFields[state.selectedExample];
  state.problem.params.forEach((param, index) => {
    const row = node('label', undefined, 'data-row case-field');
    const input = node('textarea');
    input.value = fields[index];
    input.rows = 1;
    input.spellcheck = false;
    input.name = param;
    input.autocomplete = 'off';
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('translate', 'no');
    input.disabled = state.busy;
    input.addEventListener('input', () => {
      fields[index] = input.value;
      if (state.invalidInput?.fields === fields) {
        state.invalidInput = null;
        const previous = body.querySelector('[aria-invalid=true]');
        previous?.removeAttribute('aria-invalid');
        previous?.removeAttribute('aria-describedby');
        body.querySelector('.case-error')?.remove();
      }
      preparedCases.delete(fields);
      saveCaseFields();
    });
    row.append(node('span', param + ' =', 'data-label'), input);
    body.append(row);
    const {invalidInput} = state;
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
  state.invalidInput = {fields: state.caseFields[caseIndex], fieldIndex, message};
  return new Error(message);
}

/**
 * Parse and validate the visible testcases. Known examples keep their expected
 * output; custom inputs get theirs from the reference solution.
 */
export async function prepareVisibleCases() {
  const {problem, caseFields} = state;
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
