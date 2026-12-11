import { mountProblemFilters } from './dashboard-filters.js';
import { renderProfile } from './profile.js';
import { planDateKey, renderPlan } from './plan.js';
import { difficultyLabel } from '../shared/difficulty.js';
import './dashboard.css';
import logoUrl from '../../desktop/icon.svg?url';

let dashboard;
let previousTitle;
let previousFocus;
let inertSiblings = [];

function textNode(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

export function hideDashboard() {
  if (!dashboard) return;
  dashboard.remove();
  dashboard = undefined;
  for (const sibling of inertSiblings) sibling.inert = false;
  inertSiblings = [];
  document.title = previousTitle;
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
}

export function showDashboard({ problems, getStatus, getHistory, onSelect, initialView, read, save }) {
  hideDashboard();
  previousTitle = document.title;
  previousFocus = document.activeElement;
  const root = document.createElement('div');
  dashboard = root;
  root.className = 'ldb';
  root.innerHTML = `
    <a class="ldb-skip" href="#dashboard-list">Skip to problem list</a>
    <header class="ldb-header"><div class="ldb-width ldb-bar">
      <div class="ldb-brand"><img src="${logoUrl}" width="30" height="30" alt=""><span>dheethcode</span></div>
      <nav aria-label="Dashboard">
        <button type="button" aria-current="page" data-view="problems">Problems</button>
        <button type="button" data-view="plan">Plan</button>
        <button type="button" data-view="profile">Profile</button>
      </nav>
    </div></header>
    <main class="ldb-width ldb-listing">
      <div class="ldb-list-heading">
        <h1>Problem List</h1>
        <span class="ldb-result-count" role="status"></span>
      </div>
      <div class="ldb-list-panel">
        <div class="ldb-filter-container"></div>
        <section id="dashboard-list" tabindex="-1" aria-label="Matching problems">
          <div class="ldb-row ldb-row-head" aria-hidden="true"><span>Status</span><span>Title</span><span>Topic</span><span>Difficulty</span></div>
          <div class="ldb-results"></div>
        </section>
      </div>
    </main>
    <main class="ldb-width" id="dashboard-plan" tabindex="-1" hidden></main>
    <main class="ldb-width" id="dashboard-profile" tabindex="-1" hidden></main>`;
  inertSiblings = [...document.querySelectorAll('body > .topbar, body > .workspace')].filter(el => !el.inert);
  inertSiblings.forEach(el => { el.inert = true; });
  document.body.append(root);
  const listing = root.querySelector('.ldb-listing');
  const profile = root.querySelector('#dashboard-profile');
  const plan = root.querySelector('#dashboard-plan');
  const skip = root.querySelector('.ldb-skip');
  const navigation = root.querySelectorAll('[data-view]');
  const views = {
    problems: { panel: listing, title: 'Problem List', target: '#dashboard-list' },
    plan: { panel: plan, title: 'Plan', target: '#dashboard-plan' },
    profile: { panel: profile, title: 'Profile', target: '#dashboard-profile' },
  };
  function openProblem(id, view) {
    hideDashboard();
    onSelect(id, view);
  }
  function switchView(view) {
    const active = views[view];
    for (const { panel } of Object.values(views)) panel.hidden = panel !== active.panel;
    if (view === 'profile' && !profile.childElementCount) {
      const solvedCount = problems.filter(problem => getStatus(problem) === 'Solved').length;
      renderProfile(profile, problems, getHistory(), solvedCount);
    }
    if (view === 'plan' && !plan.childElementCount) {
      const completed = new Set();
      for (const { problemId, passed, date } of getHistory()) {
        if (passed) completed.add(planDateKey(date) + '/' + problemId);
      }
      renderPlan(plan, { problems, read, save, openProblem: id => openProblem(id, 'plan'),
        isSolved: (problem, day) => completed.has(day + '/' + problem.id) });
    }
    for (const item of navigation) {
      if (item.dataset.view === view) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    skip.href = active.target;
    skip.textContent = 'Skip to ' + active.title.toLowerCase();
    document.title = active.title + ' · dheethcode';
    root.scrollTop = 0;
  }
  for (const button of navigation) button.onclick = () => switchView(button.dataset.view);

  const results = root.querySelector('.ldb-results');
  const announcement = root.querySelector('[role="status"]');
  mountProblemFilters(root.querySelector('.ldb-filter-container'), problems, getStatus, matches => {
    announcement.textContent = matches.length + (matches.length === 1 ? ' problem' : ' problems');
    const rows = document.createDocumentFragment();
    for (const problem of matches) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'ldb-row ldb-problem';
      const state = getStatus(problem);
      const indicator = document.createElement('span');
      indicator.className = 'ldb-indicator';
      indicator.dataset.state = state;
      indicator.title = state;
      indicator.setAttribute('aria-hidden', 'true');
      if (state === 'Solved') indicator.textContent = '✓';
      else indicator.append(document.createElement('i'));
      row.setAttribute('aria-description', state);
      const title = document.createElement('b');
      title.append(textNode('span', problem.number + '. ', 'ldb-number'), problem.title);
      row.append(indicator, title, textNode('span', problem.category, 'ldb-topic'), difficultyLabel(problem.difficulty, 'ldb-level'));
      row.onclick = () => openProblem(problem.id, 'problems');
      rows.append(row);
    }
    if (!matches.length) rows.append(textNode('p', 'No matching problems.', 'ldb-empty'));
    results.replaceChildren(rows);
  });
  switchView(initialView);
  root.tabIndex = -1;
  root.focus({ preventScroll: true });
}
