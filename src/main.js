import { basicSetup } from 'codemirror';
import { python } from '@codemirror/lang-python';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { problems } from './problems.js';
import { judge } from './runner.js';
import { showDashboard, hideDashboard } from './dashboard.js';
import './style.css';

const el = id => document.getElementById(id);
const paths = {
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1',
  left: 'm14 6-6 6 6 6', right: 'm10 6 6 6-6 6',
  play: 'm7 4 12 8-12 8z', upload: 'M12 16V3m-5 5 5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4',
  doc: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
  book: 'M4 4h10a3 3 0 0 1 3 3v13a3 3 0 0 0-3-2H4zM17 7h3v14',
  flask: 'M9 3h6m-5 0v6L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2L14 9V3M8 15h8',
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
let execution = null;
let busy = false;
let editor;
let page = 'description';
const solved = new Set(problems.filter(item => read('solved:' + item.id) === 'yes').map(item => item.id));

function badge(text, kind) {
  return node('span', text, 'badge ' + kind);
}
function display(value) {
  if (value === undefined || value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) return '[' + value.slice(0, 200).map(display).join(', ') + (value.length > 200 ? ', … (' + value.length + ' items)' : '') + ']';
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

function renderProblem() {
  const body = el('problem');
  document.querySelectorAll('[data-page]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.page === page));
  });
  body.replaceChildren();
  if (page === 'description') {
    const tags = node('div', undefined, 'tags');
    tags.append(badge(problem.difficulty, 'difficulty'), badge(problem.category, 'category'));
    if (solved.has(problem.id)) tags.append(badge('Solved', 'solved'));
    body.append(node('h1', problem.number + '. ' + problem.title), tags, node('p', problem.description, 'statement'));
    problem.examples.forEach((example, index) => {
      const sample = node('div', undefined, 'sample');
      const labelLine = (label, value) => {
        const line = node('div');
        line.append(node('strong', label + ': '), document.createTextNode(value));
        return line;
      };
      sample.append(labelLine('Input', inputText(example.input).split('\n').join(', ')),
        labelLine('Output', display(example.expected)));
      if (problem.explanations?.[index]) sample.append(labelLine('Explanation', problem.explanations[index]));
      body.append(node('h2', 'Example ' + (index + 1) + ':'), sample);
    });
    const constraints = node('ul', undefined, 'constraints');
    for (const constraint of problem.constraints) constraints.append(node('li', constraint));
    body.append(node('h2', 'Constraints:'), constraints);
  } else if (page === 'editorial') {
    body.append(node('h1', 'Editorial'), node('h2', problem.title), node('p', problem.editorial, 'statement'));
  } else if (page === 'solutions') {
    body.append(node('h1', 'Solutions'), node('h2', problem.title + ' · Python3'), node('pre', problem.solution, 'solution-code'));
  } else {
    body.append(node('h1', 'Submissions'));
    const history = submissions();
    if (!history.length) body.append(node('p', 'Your submissions for this problem will appear here.', 'empty-state'));
    for (const item of history) {
      const row = node('div', undefined, 'history-row');
      row.append(node('strong', item.label, item.accepted ? 'positive' : 'negative'),
        node('span', item.passed + ' / ' + item.total), node('small', new Date(item.at).toLocaleString()));
      body.append(row);
    }
  }
  el('progress-label').textContent = solved.size + ' / ' + problems.length + ' solved';
  document.title = problem.title + ' · Local Code';
}

function cursorLabel(state) {
  const pos = state.selection.main.head;
  const line = state.doc.lineAt(pos);
  el('cursor').textContent = 'Ln ' + line.number + ', Col ' + (pos - line.from + 1);
}

function renderEditor() {
  const code = read('draft:' + problem.id) ?? problem.starter;
  const state = EditorState.create({
    doc: code,
    extensions: [
      basicSetup, python(), keymap.of([indentWithTab]),
      EditorView.contentAttributes.of({'aria-label': 'Python solution', spellcheck: 'false'}),
      EditorView.updateListener.of(update => {
        if (update.selectionSet || update.docChanged) cursorLabel(update.state);
        if (update.docChanged) {
          const saved = save('draft:' + problem.id, update.state.doc.toString());
          el('save-status').textContent = saved ? 'Draft saved' : 'Draft in memory';
        }
      }),
    ],
  });
  if (editor) editor.setState(state);
  else editor = new EditorView({state, parent: el('editor')});
  cursorLabel(state);
  el('save-status').textContent = read('draft:' + problem.id) === null ? '' : 'Draft saved';
}

function renderCases(body) {
  const choices = node('div', undefined, 'case-choices');
  problem.examples.forEach((_, index) => {
    const button = node('button', 'Case ' + (index + 1), 'case-chip');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(selectedExample === index));
    button.addEventListener('click', () => {
      selectedExample = index;
      renderConsole();
      el('console-body').querySelectorAll('.case-chip')[index]?.focus();
    });
    choices.append(button);
  });
  const item = problem.examples[selectedExample];
  body.append(choices);
  problem.params.forEach((param, index) => body.append(dataRow(param + ' =', display(item.input[index]))));
}

function renderResults(body) {
  if (!execution) {
    body.append(node('p', busy ? 'Running your solution…' : 'Run the examples or submit your solution to see results.', 'empty-state'));
    return;
  }
  const passed = execution.results.filter(result => result.passed).length;
  const complete = !execution.error && passed === execution.total && execution.results.length === execution.total;
  const summary = node('div', undefined, 'summary ' + (complete ? 'success' : 'failure'));
  const heading = execution.error ? 'Execution error' : complete ? (execution.mode === 'submit' ? 'Accepted' : 'Examples passed') : 'Tests failed';
  summary.append(node('strong', heading), node('span', passed + ' / ' + execution.total + ' passed'));
  body.append(summary);
  if (execution.error) body.append(node('pre', String(execution.error), 'traceback'));
  const firstFailed = execution.results.findIndex(result => !result.passed);
  execution.results.forEach((result, index) => {
    const row = node('details', undefined, 'result-case');
    row.open = index === firstFailed;
    const title = node('summary');
    title.append(node('span', 'Case ' + (index + 1)), node('span', result.passed ? 'Passed' : 'Failed', result.passed ? 'positive' : 'negative'));
    row.append(title, dataRow('Input', inputText(result.input)), dataRow('Expected', display(result.expected)));
    if (result.error) row.append(node('pre', String(result.error), 'traceback'));
    else row.append(dataRow('Returned', display(result.actual)));
    if (result.output) row.append(dataRow('Output log', String(result.output)));
    body.append(row);
  });
}

function renderConsole() {
  examplesTab.setAttribute('aria-pressed', String(activeTab === 'cases'));
  resultsTab.setAttribute('aria-pressed', String(activeTab === 'results'));
  const body = el('console-body');
  body.replaceChildren();
  if (activeTab === 'cases') renderCases(body);
  else renderResults(body);
}

async function execute(mode) {
  if (busy) return;
  busy = true;
  el('run').disabled = el('submit').disabled = el('next').disabled = el('prev').disabled = el('library').disabled = true;
  const cases = mode === 'submit' ? [...problem.examples, ...problem.tests] : problem.examples;
  execution = null;
  activeTab = 'results';
  el('status').textContent = 'Starting Python…';
  renderConsole();
  try {
    const outcome = await judge({
      code: editor.state.doc.toString(), problem, cases,
      onProgress: message => { el('status').textContent = message; },
    });
    execution = {...outcome, results: outcome.results ?? [], mode, total: cases.length};
    if (mode === 'submit' && !execution.error && execution.results.length === cases.length && execution.results.every(result => result.passed)) {
      solved.add(problem.id);
      save('solved:' + problem.id, 'yes');
      renderProblem();
    }
  } catch (error) {
    execution = {results: [], error: error.message ?? String(error), mode, total: cases.length};
  } finally {
    if (mode === 'submit' && execution) {
      const passed = execution.results.filter(result => result.passed).length;
      const accepted = !execution.error && passed === execution.total;
      const label = accepted ? 'Accepted' : execution.error || execution.results.some(item => item.error) ? 'Execution error' : 'Wrong answer';
      const record = {accepted, label, passed, total: execution.total, at: Date.now()};
      save('submissions:' + problem.id, JSON.stringify([record, ...submissions()].slice(0, 100)));
      if (page === 'submissions') renderProblem();
    }
    busy = false;
    el('run').disabled = el('submit').disabled = el('next').disabled = el('prev').disabled = el('library').disabled = false;
    el('status').textContent = '';
    renderConsole();
  }
}

function selectProblem(item) {
  if (busy || problem.id === item.id) return;
  problem = item;
  page = 'description';
  el('problem').scrollTop = 0;
  save('active', item.id);
  execution = null;
  selectedExample = 0;
  activeTab = 'cases';
  renderProblem();
  renderEditor();
  renderConsole();
}

let dashboardOpen = false;
function openLibrary() {
  if (busy) return;
  dashboardOpen = true;
  const history = problems.flatMap(item => submissions(item.id).map(record => ({
    problemId: item.id, passed: record.accepted, date: new Date(record.at).toISOString(),
  })));
  showDashboard({problems, history, onSelect: id => {
    const selection = problems.find(item => item.id === id);
    if (!selection) return;
    selectProblem(selection);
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
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !dashboardOpen) {
    event.preventDefault();
    execute(event.shiftKey ? 'submit' : 'run');
  }
});

function setupSplitter(id, parentSelector, variable, vertical) {
  const bar = el(id);
  const parent = document.querySelector(parentSelector);
  const min = Number(bar.getAttribute('aria-valuemin'));
  const max = Number(bar.getAttribute('aria-valuemax'));
  function setSize(value) {
    const size = Math.round(Math.max(min, Math.min(max, value)));
    parent.style.setProperty(variable, size + '%');
    bar.setAttribute('aria-valuenow', String(size));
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
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    setSize(Number(bar.getAttribute('aria-valuenow')) + (event.key === keys[0] ? -2 : 2));
    save(id, bar.getAttribute('aria-valuenow'));
  });
}
setupSplitter('column-resize', '.workspace', '--left-size', true);
setupSplitter('row-resize', '.right-column', '--code-size', false);
renderProblem();
renderEditor();
renderConsole();
openLibrary();
