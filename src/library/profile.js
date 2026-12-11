import './profile.css';

function dayKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
}

function currentStreak(activeDays, today) {
  const day = new Date(today);
  if (!activeDays.has(dayKey(day))) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (activeDays.has(dayKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

function heatmap(container, acceptedCounts, today, firstYear) {
  container.innerHTML = `
    <div class="ldb-card-head"><h2 id="accepted-activity">Accepted submissions</h2>
      <select aria-label="Activity period"><option value="">Past 12 months</option></select>
    </div>
    <div class="ldb-heat-scroll"><div class="ldb-heat-plot">
      <div class="ldb-heat-months" aria-hidden="true"></div>
      <div class="ldb-heat-weekdays" aria-hidden="true"><span>Mon</span><span>Wed</span><span>Fri</span></div>
      <div class="ldb-heat-days" role="group" aria-label="Accepted submissions by day"></div>
    </div></div>
    <div class="ldb-heat-footer"><span class="ldb-heat-summary" aria-live="polite"></span>
      <div class="ldb-heat-legend" role="img" aria-label="Daily accepted submissions: zero, one, two to three, four to six, seven or more">
        Less <i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i> More
      </div>
    </div>`;
  const year = today.getFullYear();
  const period = container.querySelector('select');
  for (let y = year; y >= firstYear; y--) period.add(new Option(String(y), String(y)));
  const plot = container.querySelector('.ldb-heat-plot');
  const months = container.querySelector('.ldb-heat-months');
  const days = container.querySelector('.ldb-heat-days');
  const summary = container.querySelector('.ldb-heat-summary');
  const dateLabel = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'short' });
  let totals;

  function render() {
    const selectedYear = Number(period.value);
    const end = selectedYear && selectedYear < year ? new Date(selectedYear, 11, 31) : today;
    const start = selectedYear
      ? new Date(selectedYear, 0, 1)
      : new Date(year - 1, today.getMonth(), today.getDate() + 1);
    const labels = document.createDocumentFragment();
    const cells = document.createDocumentFragment();
    let count = 0, active = 0, week = 1;
    for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      if (date > start && date.getDay() === 0) week++;
      // A label on the first full week of each month leaves space at either end.
      if (date.getDay() === 0 && date.getDate() <= 7) {
        const label = document.createElement('span');
        label.textContent = monthLabel.format(date);
        label.style.gridColumn = String(week);
        labels.append(label);
      }
      const n = acceptedCounts.get(dayKey(date)) ?? 0;
      count += n;
      if (n) active++;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.tabIndex = -1;
      cell.style.gridColumn = String(week);
      cell.style.gridRow = String(date.getDay()+1);
      cell.dataset.level = String(n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);
      cell.title = dateLabel.format(date) + ' · ' + n + ' accepted submission' + (n === 1 ? '' : 's');
      cell.setAttribute('aria-label', cell.title);
      if (dayKey(date) === dayKey(today)) cell.setAttribute('aria-current', 'date');
      cells.append(cell);
    }
    plot.style.setProperty('--weeks', String(week));
    months.replaceChildren(labels);
    days.replaceChildren(cells);
    days.lastElementChild.tabIndex = 0;
    totals = count + ' accepted · ' + active + ' active ' + (active === 1 ? 'day' : 'days');
    summary.textContent = totals;
    const scroll = container.querySelector('.ldb-heat-scroll');
    scroll.scrollLeft = scroll.scrollWidth;
  }
  function inspect(cell) {
    if (!cell || cell.tagName !== 'BUTTON') return;
    days.querySelector('[tabindex="0"]').tabIndex = -1;
    cell.tabIndex = 0;
    summary.textContent = cell.title;
  }
  days.addEventListener('focusin', event => inspect(event.target));
  days.addEventListener('click', event => inspect(event.target));
  days.addEventListener('focusout', event => { if (!days.contains(event.relatedTarget)) summary.textContent = totals; });
  days.addEventListener('keydown', event => {
    const delta = {ArrowLeft:-7, ArrowRight:7, ArrowUp:-1, ArrowDown:1}[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const index = Array.prototype.indexOf.call(days.children, event.target);
    days.children[Math.max(0, Math.min(days.childElementCount-1, index+delta))].focus();
  });
  period.onchange = render;
  render();
}

export function renderProfile(container, problems, history, solvedCount) {
  const today = new Date();
  const problemIds = new Set(problems.map(problem => problem.id));
  const activeDays = new Set();
  const acceptedCounts = new Map();
  let firstYear = today.getFullYear();
  let submissions = 0;
  for (const { problemId, passed, date } of history) {
    if (!problemIds.has(problemId) || !(date instanceof Date) || !Number.isFinite(date.getTime())) continue;
    submissions++;
    firstYear = Math.min(firstYear, date.getFullYear());
    const key = dayKey(date);
    activeDays.add(key);
    if (passed) acceptedCounts.set(key, (acceptedCounts.get(key) ?? 0) + 1);
  }

  const streak = currentStreak(activeDays, today);
  container.innerHTML = `
    <h1>Profile</h1>
    <div class="ldb-profile">
      <section class="ldb-panel ldb-progress" aria-labelledby="profile-progress">
        <div class="ldb-card-head"><h2 id="profile-progress">Your progress</h2></div>
        <div class="ldb-progress-line">
          <div class="ldb-ring" aria-hidden="true"><strong>${solvedCount}</strong></div>
          <div><b>Problems solved</b><small>${solvedCount} of ${problems.length} completed</small></div>
        </div>
        <div class="ldb-stats">
          <div><b class="ldb-attempt-count">${submissions}</b><small>Submissions</small></div>
          <div><b class="ldb-streak">${streak} ${streak === 1 ? 'day' : 'days'}</b><small>Current streak</small></div>
        </div>
      </section>
      <section class="ldb-panel ldb-heatmap" aria-labelledby="accepted-activity"></section>
    </div>`;
  const percent = problems.length ? Math.round(solvedCount / problems.length * 100) : 0;
  container.querySelector('.ldb-ring').style.setProperty('--solved', percent + '%');
  heatmap(container.querySelector('.ldb-heatmap'), acceptedCounts, today, firstYear);
}
