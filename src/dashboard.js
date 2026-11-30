import './dashboard.css';

let dashboard;
let previousTitle;
let previousFocus;
let inertSiblings = [];

const iconPaths = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  chevron: '<path d="m14 6-6 6 6 6"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
};

function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">' + iconPaths[name] + '</svg>';
}

function textNode(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function dayKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
}

function currentStreak(counts, today) {
  const day = new Date(today);
  if (!counts.has(dayKey(day))) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (counts.has(dayKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

function calendar(container, counts, today) {
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const formatMonth = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
  container.innerHTML = `
    <div class="ldb-card-head"><h2>Submission calendar</h2>${icon('calendar')}</div>
    <div class="ldb-month"><b aria-live="polite"></b><span>
      <button type="button" aria-label="Previous month">${icon('chevron')}</button>
      <button type="button" aria-label="Next month">${icon('chevron')}</button>
    </span></div>
    <div class="ldb-days"></div>`;
  const [prev, next] = container.querySelectorAll('button');
  const days = container.querySelector('.ldb-days');
  function render() {
    container.querySelector('b').textContent = formatMonth.format(first);
    days.replaceChildren();
    for (const label of ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']) {
      days.append(textNode('span', label, 'ldb-weekday'));
    }
    for (let i = 0; i < first.getDay(); i++) days.append(document.createElement('span'));
    const end = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= end; i++) {
      const day = new Date(first.getFullYear(), first.getMonth(), i);
      const count = counts.get(dayKey(day)) || 0;
      const cell = textNode('span', i, 'ldb-day');
      cell.classList.toggle('ldb-submitted', count > 0);
      if (dayKey(day) === dayKey(today)) cell.setAttribute('aria-current', 'date');
      cell.title = day.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) + ' · ' + count + ' submission' + (count === 1 ? '' : 's');
      cell.setAttribute('aria-label', cell.title);
      days.append(cell);
    }
    next.disabled = first.getFullYear() === today.getFullYear() && first.getMonth() === today.getMonth();
  }
  prev.onclick = () => { first.setMonth(first.getMonth() - 1); render(); };
  next.onclick = () => { first.setMonth(first.getMonth() + 1); render(); };
  render();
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

export function showDashboard({ problems, onSelect, history = [] }) {
  hideDashboard();
  previousTitle = document.title;
  previousFocus = document.activeElement;
  const byId = new Map(problems.map(p => [p.id, p]));
  const entries = history.filter(e => e && byId.has(e.problemId) && Number.isFinite(Date.parse(e.date)));
  entries.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const attempted = new Set(entries.map(e => e.problemId));
  const solved = new Set(entries.filter(e => e.passed).map(e => e.problemId));
  const counts = new Map();
  for (const entry of entries) {
    const key = dayKey(new Date(entry.date));
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const today = new Date();
  const streak = currentStreak(counts, today);
  const next = problems.find(p => !solved.has(p.id)) ?? problems[0];
  function open(id) { hideDashboard(); onSelect(id); }
  const root = document.createElement('div');
  dashboard = root;
  root.className = 'ldb';
  root.innerHTML = `
    <header class="ldb-header"><div class="ldb-width ldb-bar">
      <div class="ldb-brand"><svg aria-hidden="true" viewBox="0 0 32 36" fill="none" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><path stroke="#252525" d="m20 3-13 13q-3 3 0 6l6 6"/><path stroke="#f5a623" d="m11 12 4-4q3-3 6 0l4 4M7 22l7 7q3 3 6 0l4-4"/><path stroke="#707070" d="M13 19h14"/></svg><span>Practice <b>Local</b></span></div>
      <nav aria-label="Practice dashboard"><button type="button" data-view="problems">Problems</button><button type="button" data-view="submissions">Submissions</button></nav>
      <div class="ldb-env">${icon('code')} Python 3</div>
    </div></header>
    <main class="ldb-width ldb-layout">
      <section class="ldb-rail" aria-label="Library">
        <h2>Library</h2>
        <button type="button" data-library="all">${icon('list')} All Problems</button>
        <button type="button" data-library="solved">${icon('check')} Solved</button>
        <button type="button" data-library="submissions">${icon('calendar')} Submissions</button>
        <section class="ldb-feature">
          <div class="ldb-feature-copy"><span class="ldb-kicker"></span><h3></h3><p></p><button type="button"></button></div>
        </section>
      </section>
      <div class="ldb-main">
        <section class="ldb-listing"></section>
      </div>
      <aside>
        <section class="ldb-panel ldb-calendar"></section>
        <section class="ldb-panel ldb-progress"><div class="ldb-card-head"><h2>Your progress</h2></div>
          <div class="ldb-progress-line"><div class="ldb-ring"><strong></strong></div><div><b>Problems solved</b><small></small></div></div>
          <div class="ldb-stats"><div><b class="ldb-attempt-count"></b><small>Submissions</small></div><div><b class="ldb-streak"></b><small>Current streak</small></div></div>
        </section>
      </aside>
    </main>`;
  inertSiblings = [...document.body.children].filter(el => el instanceof HTMLElement && !el.inert && !['SCRIPT','STYLE','LINK'].includes(el.tagName));
  inertSiblings.forEach(el => { el.inert = true; });
  document.body.append(root);
  document.title = 'Problems · Local Code';
  const find = selector => root.querySelector(selector);
  find('.ldb-attempt-count').textContent = entries.length;
  find('.ldb-streak').textContent = streak + (streak === 1 ? ' day' : ' days');
  const percent = problems.length ? Math.round(solved.size / problems.length * 100) : 0;
  find('.ldb-ring').style.setProperty('--solved', percent + '%');
  find('.ldb-ring strong').textContent = percent + '%';
  find('.ldb-progress-line small').textContent = solved.size + ' of ' + problems.length + ' completed';
  calendar(find('.ldb-calendar'), counts, today);
  if (next) {
    find('.ldb-kicker').textContent = entries.length ? (solved.size === problems.length ? 'Practice again' : 'Up next') : 'Start practicing';
    find('.ldb-feature h3').textContent = next.title;
    find('.ldb-feature p').textContent = [next.difficulty, next.category, 'Python 3'].join('  ·  ');
    const solveButton = find('.ldb-feature button');
    solveButton.innerHTML = 'Solve problem ' + icon('arrow');
    solveButton.onclick = () => open(next.id);
  } else {
    find('.ldb-feature').hidden = true;
  }
  const listing = find('.ldb-listing');
  const nav = root.querySelectorAll('nav button');
  let search = '', status = '', topic = '';
  const library = root.querySelectorAll('[data-library]');
  function markLibrary(view) {
    const active = view === 'submissions' ? 'submissions' : status === 'Solved' ? 'solved' : 'all';
    library.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.library === active)));
  }
  function renderProblems() {
    listing.innerHTML = `
      <h1>Problem List</h1>
      <div class="ldb-topics" aria-label="Filter by topic"></div>
      <div class="ldb-filters">
        <div class="ldb-search">${icon('search')}<input type="search" aria-label="Search problems" placeholder="Search questions"></div>
        
        <select aria-label="Filter by status"><option value="">All statuses</option><option>Todo</option><option>Attempted</option><option>Solved</option></select>
      </div>
      <div class="ldb-results" aria-live="polite"></div>`;
    const input = listing.querySelector('input');
    const statuses = listing.querySelector('select');
    const topics = listing.querySelector('.ldb-topics');
    const topicValues = ['', ...new Set(problems.map(p => p.category))];
    for (const value of topicValues) {
      const button = textNode('button', value || 'All Topics');
      button.type = 'button';
      button.dataset.topic = value;
      if (value) button.append(textNode('span', problems.filter(p => p.category === value).length));
      button.onclick = () => { topic = value; refresh(); };
      topics.append(button);
    }
    input.value = search;
    statuses.value = status;
    const results = listing.querySelector('.ldb-results');
    function refresh() {
      search = input.value;
      for (const button of topics.children) button.setAttribute('aria-pressed', String(button.dataset.topic === topic));
      status = statuses.value;
      markLibrary('problems');
      const matches = problems.filter(p => {
        const state = solved.has(p.id) ? 'Solved' : attempted.has(p.id) ? 'Attempted' : 'Todo';
        return (!topic || p.category === topic) && (!status || status === state) &&
          (p.number + ' ' + p.title).toLowerCase().includes(search.trim().toLowerCase());
      });
      results.innerHTML = '<div class="ldb-row ldb-row-head" aria-hidden="true"><span>Status</span><span>Title</span><span>Topic</span><span>Difficulty</span></div>';
      for (const p of matches) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'ldb-row ldb-problem';
        const indicator = document.createElement('span');
        indicator.className = 'ldb-indicator';
        const state = solved.has(p.id) ? 'Solved' : attempted.has(p.id) ? 'Attempted' : 'Todo';
        indicator.dataset.state = state;
        indicator.title = state;
        indicator.innerHTML = state === 'Solved' ? icon('check') : '<i></i>';
        row.setAttribute('aria-label', p.number + '. ' + p.title + ', ' + state + ', ' + p.difficulty);
        row.append(indicator, textNode('b', p.number + '. ' + p.title), textNode('span', p.category, 'ldb-topic'), textNode('span', p.difficulty, 'ldb-level'));
        row.onclick = () => open(p.id);
        results.append(row);
      }
      if (!matches.length) {
        const clear = textNode('button', 'Clear filters', 'ldb-clear');
        clear.onclick = () => { input.value = ''; topic = ''; statuses.value = ''; refresh(); input.focus(); };
        const empty = textNode('div', 'No matching problems.', 'ldb-empty');
        empty.append(clear);
        results.append(empty);
      }
    }
    input.oninput = refresh;
    statuses.onchange = refresh;
    refresh();
  }
  function renderSubmissions() {
    listing.innerHTML = '<h1>Submissions</h1>';
    if (!entries.length) {
      listing.append(textNode('p', 'Your submissions will appear here after you submit a solution.', 'ldb-history-empty'));
      return;
    }
    const list = document.createElement('div');
    list.className = 'ldb-history';
    for (const e of entries) {
      const p = byId.get(e.problemId);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'ldb-history-row';
      row.append(textNode('span', e.passed ? 'Accepted' : 'Failed', e.passed ? 'ldb-accepted' : 'ldb-failed'), textNode('b', p.number + '. ' + p.title), textNode('small', new Date(e.date).toLocaleString()));
      row.onclick = () => open(p.id);
      list.append(row);
    }
    listing.append(list);
  }
  function showView(view) {
    markLibrary(view);
    nav.forEach(button => button.setAttribute('aria-current', button.dataset.view === view ? 'page' : 'false'));
    find('.ldb-feature').hidden = view !== 'problems' || !next;
    if (view === 'problems') renderProblems();
    else renderSubmissions();
    document.title = (view === 'problems' ? 'Problems' : 'Submissions') + ' · Local Code';
    root.scrollTop = 0;
  }
  nav.forEach(button => { button.onclick = () => showView(button.dataset.view); });
  library.forEach(button => {
    button.onclick = () => {
      status = button.dataset.library === 'solved' ? 'Solved' : '';
      search = topic = '';
      showView(button.dataset.library === 'submissions' ? 'submissions' : 'problems');
    };
  });
  showView('problems');
  root.tabIndex = -1;
  root.focus({ preventScroll: true });
}
