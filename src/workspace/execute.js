import { judge } from '../judge/runner.js';
import { el } from '../shared/dom.js';
import { renderConsole, focusResultsTab } from './console.js';
import { renderProblem } from './problem-view.js';
import { markSolved, recordSubmission } from './progress.js';
import { verdict } from './results-view.js';
import { state } from './state.js';
import { prepareVisibleCases } from './testcases.js';

const navigationButtons = ['run', 'submit', 'next', 'prev', 'library'];

function setNavigationDisabled(disabled) {
  for (const id of navigationButtons) el(id).disabled = disabled;
}

const passedCount = execution => execution.results.filter(result => result.passed).length;

/** Run the visible testcases ('run') or grade the full suite and record it ('submit'). */
export async function execute(mode) {
  const submitting = mode === 'submit';
  if (!state.editor) await state.editorLoading;
  if (state.busy || !state.editor || state.dashboardOpen) return;
  const {problem, panes} = state;
  state.busy = true;
  if (submitting) state.clock?.pause();
  const moveFocus = panes.compact.matches || document.activeElement.closest('.actions');
  panes.select('tests');
  if (moveFocus) focusResultsTab();
  setNavigationDisabled(true);
  const code = state.editor.code();
  let cases = [];
  state.execution = null;
  state.invalidInput = null;
  state.activeTab = 'results';
  el('status').textContent = 'Starting Python…';
  el('judge-announcement').textContent = submitting ? 'Submitting your solution…' : 'Running your testcases…';
  renderConsole();
  try {
    cases = submitting ? [...problem.examples, ...problem.tests] : await prepareVisibleCases();
    const outcome = await judge({
      code, problem, cases,
      onProgress: message => { el('status').textContent = message; },
    });
    state.execution = {...outcome, code, mode, results: outcome.results ?? [], total: cases.length};
    const {execution} = state;
    if (submitting && !execution.error && execution.results.length === cases.length && execution.results.every(result => result.passed)) {
      markSolved(problem.id);
      renderProblem();
    }
  } catch (error) {
    const message = error.message ?? String(error);
    state.execution = cases.length
      ? {results: [], error: message, total: cases.length}
      : {results: [], error: 'Invalid testcase. ' + message, total: state.caseFields.length};
  } finally {
    const {execution} = state;
    if (submitting && cases.length && execution) {
      const passed = passedCount(execution);
      const accepted = !execution.error && passed === execution.total;
      recordSubmission(problem.id, {accepted, label: verdict(execution), passed, total: execution.total, at: Date.now(), code});
      if (state.page === 'submissions') renderProblem();
    }
    state.busy = false;
    setNavigationDisabled(false);
    el('status').textContent = '';
    if (execution) {
      el('judge-announcement').textContent = state.invalidInput?.message
        ?? verdict(execution) + '. ' + passedCount(execution) + ' of ' + execution.total + ' testcases passed.';
    }
    renderConsole();
  }
}
