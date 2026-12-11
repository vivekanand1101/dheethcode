// App entry: wires the problem library to the practice workspace.
import logoUrl from '../desktop/icon.svg?url';
import { mountDheethChat } from './chat/dheeth-chat.js';
import { warmPython } from './judge/runner.js';
import { showDashboard, hideDashboard } from './library/dashboard.js';
import { problems } from './problems.js';
import { el } from './shared/dom.js';
import { installIcons } from './shared/icons.js';
import { read, save } from './shared/storage.js';
import { initConsoleTabs, renderConsole } from './workspace/console.js';
import { renderEditor } from './workspace/editor-loader.js';
import { execute } from './workspace/execute.js';
import { initClock } from './workspace/practice-clock.js';
import { focusProblemTitle, renderProblem } from './workspace/problem-view.js';
import { problemStatus, submissionHistory } from './workspace/progress.js';
import { setupSplitter } from './workspace/splitter.js';
import { state } from './workspace/state.js';
import { loadCaseFields } from './workspace/testcases.js';
import { initWorkspacePanes } from './workspace/workspace-panes.js';
import './styles/style.css';

installIcons();
el('app-icon').href = logoUrl;
state.caseFields = loadCaseFields();
state.panes = initWorkspacePanes(el('workspace'), () => state.editor?.measure());

function selectProblem(item) {
  if (state.busy || state.problem.id === item.id) return;
  state.problem = item;
  state.clock?.selectProblem(item.id);
  state.caseFields = loadCaseFields();
  state.page = 'description';
  el('problem').scrollTop = 0;
  save('active', item.id);
  state.execution = null;
  state.invalidInput = null;
  state.selectedExample = 0;
  state.activeTab = 'cases';
  renderProblem();
  renderEditor();
  renderConsole();
  state.panes.select('problem');
  focusProblemTitle();
}

function showWorkspace(show) {
  document.body.classList.toggle('workspace-open', show);
  for (const region of document.querySelectorAll('body > .topbar, body > .workspace')) {
    region.hidden = !show;
  }
}

function setLibraryButton(view) {
  const library = el('library');
  library.title = view === 'plan' ? 'Plan' : 'Problem List';
  library.setAttribute('aria-label', library.title);
  library.querySelector('span').textContent = library.title;
}

function openProblemFromLibrary(id, view) {
  const selection = problems.find(item => item.id === id);
  if (!selection) return;
  state.libraryView = view;
  setLibraryButton(view);
  state.clock ??= initClock(el('practice-clock'), state.problem.id);
  showWorkspace(true);
  if (selection.id === state.problem.id) {
    state.page = 'description';
    renderProblem();
    el('problem').scrollTop = 0;
    state.panes.select('problem');
    focusProblemTitle();
  } else {
    selectProblem(selection);
  }
  document.title = selection.title + ' · dheethcode';
  if (!state.editor) renderEditor();
  warmPython();
  state.editor?.measure();
  hideDashboard();
  state.dashboardOpen = false;
}

function openLibrary() {
  if (state.busy) return;
  state.clock?.pause();
  state.dashboardOpen = true;
  showWorkspace(false);
  // Snapshot statuses when the library opens; they change only after a submission.
  const statuses = new Map(problems.map(({ id }) => [id, problemStatus(id)]));
  showDashboard({
    problems, read, save,
    getHistory: submissionHistory,
    getStatus: item => statuses.get(item.id),
    initialView: state.libraryView,
    onSelect: openProblemFromLibrary,
  });
}

function step(offset) {
  const index = problems.indexOf(state.problem);
  selectProblem(problems[(index + offset + problems.length) % problems.length]);
}

el('library').addEventListener('click', openLibrary);
el('home').addEventListener('click', openLibrary);
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => {
  state.page = button.dataset.page;
  renderProblem();
  el('problem').scrollTop = 0;
}));
el('prev').addEventListener('click', () => step(-1));
el('next').addEventListener('click', () => step(1));
initConsoleTabs();
el('run').addEventListener('click', () => execute('run'));
el('submit').addEventListener('click', () => execute('submit'));
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !state.dashboardOpen && !event.target.closest?.('.dheeth-chat')) {
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) execute(event.shiftKey ? 'submit' : 'run');
  }
}, {capture: true});

setupSplitter('column-resize', '.workspace', '--left-size', true);
setupSplitter('row-resize', '.right-column', '--code-size', false);
renderConsole();
mountDheethChat({ read, save });
openLibrary();

// Let the library paint before beginning the one-time local interpreter startup.
requestAnimationFrame(() => setTimeout(warmPython, 0));
