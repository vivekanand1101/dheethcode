import { el } from '../shared/dom.js';
import { renderResults } from './results-view.js';
import { state } from './state.js';
import { renderCases } from './testcases.js';

const casesTab = el('cases-tab');
const resultsTab = el('results-tab');

/** Render the tests panel for the active tab. */
export function renderConsole() {
  casesTab.setAttribute('aria-pressed', String(state.activeTab === 'cases'));
  resultsTab.setAttribute('aria-pressed', String(state.activeTab === 'results'));
  const body = el('console-body');
  body.setAttribute('aria-label', state.activeTab === 'cases' ? 'Testcases' : 'Test results');
  body.replaceChildren();
  if (state.activeTab === 'cases') renderCases(body, renderConsole);
  else renderResults(body, renderConsole);
}

export function initConsoleTabs() {
  casesTab.addEventListener('click', () => { state.activeTab = 'cases'; renderConsole(); });
  resultsTab.addEventListener('click', () => { state.activeTab = 'results'; renderConsole(); });
}

export const focusResultsTab = () => resultsTab.focus();
