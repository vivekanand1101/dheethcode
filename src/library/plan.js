import { difficultyLabel } from '../shared/difficulty.js';
import './plan.css';

let selectedDate;
const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
const numericDay = new Intl.DateTimeFormat(undefined, { day: 'numeric' });

export function planDateKey(date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function offsetDate(key, days) {
  const date = new Date(key + 'T12:00:00');
  date.setDate(date.getDate() + days);
  return date;
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function button(className, label) {
  const el = element('button', className);
  el.type = 'button';
  if (label) el.setAttribute('aria-label', label);
  return el;
}

function problemTitle(problem) {
  const title = element('span', 'plan-title');
  title.append(element('span', 'ldb-number', problem.number + '. '), problem.title);
  return title;
}

export function renderPlan(root, { problems, openProblem, isSolved, read, save }) {
  let selected = selectedDate ?? planDateKey(new Date());
  const bank = new Map(problems.map(problem => [problem.id, problem]));

  root.innerHTML = `
    <h1>Plan</h1>
    <section class="plan-calendar" aria-labelledby="plan-month">
      <div class="plan-calendar-head"><h2 class="plan-month" id="plan-month"></h2>
        <div class="plan-controls">
          <input type="date" aria-label="Choose date" min="0001-01-01" max="9999-12-31">
          <button type="button" class="plan-prev" aria-label="Previous week">‹</button>
          <button type="button" class="plan-today">Today</button>
          <button type="button" class="plan-next" aria-label="Next week">›</button>
        </div>
      </div>
      <div class="plan-week" role="group" aria-label="Days of the week"></div>
    </section>
    <section class="plan-agenda" aria-labelledby="plan-date">
      <header class="plan-agenda-head"><div><h2 class="plan-date" id="plan-date"></h2><p class="plan-progress"></p></div>
        <button type="button" class="plan-add" aria-expanded="false" aria-controls="plan-picker">Add questions</button>
      </header>
      <div id="plan-picker" class="plan-picker" hidden>
        <input type="search" class="plan-search" aria-label="Search questions" placeholder="Search by title or number…" autocomplete="off">
        <ul class="plan-matches" aria-label="Matching questions"></ul>
        <p class="plan-no-matches" hidden>No matching questions.</p>
      </div>
      <ul class="plan-questions" aria-label="Planned questions"></ul>
      <p class="plan-empty">No questions planned for this day.</p>
      <p class="plan-feedback" role="alert" hidden></p>
      <div class="ldb-sr plan-announcement" role="status"></div>
    </section>`;
  const find = selector => root.querySelector(selector);
  const week = find('.plan-week');
  const dateInput = find('input[type=date]');
  const picker = find('.plan-picker');
  const search = find('.plan-search');
  const addQuestions = find('.plan-add');
  const questions = find('.plan-questions');
  const feedback = find('.plan-feedback');
  const announcement = find('.plan-announcement');

  function assignedIds(key) {
    let ids;
    try { ids = JSON.parse(read('plan:' + key)); } catch { return []; }
    return Array.isArray(ids) ? [...new Set(ids.filter(id => bank.has(id)))] : [];
  }

  function renderWeek() {
    const today = planDateKey(new Date());
    const mondayOffset = (offsetDate(selected, 0).getDay() + 6) % 7;
    const start = offsetDate(selected, -mondayOffset);
    const end = offsetDate(selected, 6 - mondayOffset);
    find('.plan-month').textContent = monthLabel.formatRange(start, end);
    dateInput.value = selected;
    find('.plan-prev').disabled = offsetDate(selected, -7).getFullYear() < 1;
    find('.plan-next').disabled = offsetDate(selected, 7).getFullYear() > 9999;
    const days = document.createDocumentFragment();
    for (let i = 0; i < 7; i++) {
      const date = offsetDate(selected, i - mondayOffset);
      const key = planDateKey(date);
      const count = assignedIds(key).length;
      const day = button('plan-day');
      day.setAttribute('aria-description', dateLabel.format(date) + ', ' + count + (count === 1 ? ' question' : ' questions'));
      day.dataset.date = key;
      day.disabled = date.getFullYear() < 1 || date.getFullYear() > 9999;
      day.setAttribute('aria-pressed', String(key === selected));
      if (key === today) day.setAttribute('aria-current', 'date');
      day.append(element('span', 'plan-weekday', weekday.format(date)), element('strong', 'plan-day-number', numericDay.format(date)), element('small', 'plan-day-count', count || ''));
      days.append(day);
    }
    week.replaceChildren(days);
  }

  function renderAgenda() {
    const ids = assignedIds(selected);
    const rows = document.createDocumentFragment();
    let completed = 0;
    for (const id of ids) {
      const problem = bank.get(id);
      const label = problem.number + '. ' + problem.title;
      const solved = isSolved(problem, selected);
      if (solved) completed++;
      const row = element('li', 'plan-question');
      const open = button('plan-open');
      open.setAttribute('aria-description', solved ? 'Solved' : 'Unsolved');
      const indicator = element('span', 'ldb-indicator');
      indicator.dataset.state = solved ? 'Solved' : 'Todo';
      indicator.setAttribute('aria-hidden', 'true');
      if (solved) indicator.textContent = '✓';
      else indicator.append(document.createElement('i'));
      open.append(element('span', 'ldb-sr', 'Open'), indicator, problemTitle(problem), difficultyLabel(problem.difficulty, 'ldb-level'));
      open.onclick = () => openProblem(id);
      const remove = button('plan-remove', 'Remove ' + label);
      remove.textContent = '×';
      remove.title = 'Remove ' + label;
      remove.onclick = () => {
        const index = ids.indexOf(id);
        if (updateAssignment(id, false)) {
          const buttons = questions.querySelectorAll('.plan-remove');
          (buttons[Math.min(index, buttons.length - 1)] ?? addQuestions).focus();
        }
      };
      row.append(open, remove);
      rows.append(row);
    }
    questions.replaceChildren(rows);
    questions.hidden = !ids.length;
    find('.plan-empty').hidden = Boolean(ids.length);
    find('.plan-date').textContent = dateLabel.format(offsetDate(selected, 0));
    const progress = find('.plan-progress');
    progress.hidden = !ids.length;
    progress.textContent = completed + ' of ' + ids.length + ' solved';
  }

  function renderMatches() {
    const assigned = new Set(assignedIds(selected));
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = document.createDocumentFragment();
    for (const problem of problems) {
      const label = problem.number + '. ' + problem.title;
      const haystack = label.toLowerCase();
      if (!words.every(word => haystack.includes(word))) continue;
      const added = assigned.has(problem.id);
      const choice = button('plan-match');
      choice.disabled = added;
      choice.append(problemTitle(problem), element('span', 'plan-pick-action', added ? 'Added' : 'Add'));
      choice.onclick = () => {
        if (updateAssignment(problem.id, true)) search.focus();
      };
      const item = document.createElement('li');
      item.append(choice);
      matches.append(item);
    }
    find('.plan-no-matches').hidden = Boolean(matches.childElementCount);
    find('.plan-matches').replaceChildren(matches);
  }

  function updateAssignment(id, adding) {
    const ids = new Set(assignedIds(selected));
    if (adding) ids.add(id);
    else ids.delete(id);
    if (!save('plan:' + selected, JSON.stringify([...ids]))) {
      feedback.textContent = 'Could not save this change on this device.';
      feedback.hidden = false;
      return false;
    }
    feedback.hidden = true;
    renderWeek();
    renderAgenda();
    if (!picker.hidden) renderMatches();
    announcement.textContent = bank.get(id).title + (adding ? ' added to ' : ' removed from ') + dateLabel.format(offsetDate(selected, 0)) + '.';
    return true;
  }

  function showPicker(open) {
    picker.hidden = !open;
    addQuestions.setAttribute('aria-expanded', String(open));
    search.value = '';
    if (open) {
      renderMatches();
      search.focus();
    }
  }

  function select(key) {
    selected = selectedDate = key;
    feedback.hidden = true;
    announcement.textContent = '';
    showPicker(false);
    renderWeek();
    renderAgenda();
  }

  addQuestions.onclick = () => showPicker(picker.hidden);
  search.oninput = renderMatches;
  picker.onkeydown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      showPicker(false);
      addQuestions.focus();
    }
  };
  week.onclick = event => {
    const day = event.target.closest('button[data-date]');
    if (day) {
      select(day.dataset.date);
      week.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    }
  };
  find('.plan-prev').onclick = () => select(planDateKey(offsetDate(selected, -7)));
  find('.plan-next').onclick = () => select(planDateKey(offsetDate(selected, 7)));
  find('.plan-today').onclick = () => select(planDateKey(new Date()));
  dateInput.onchange = () => {
    if (dateInput.value && dateInput.validity.valid) select(dateInput.value);
    else dateInput.value = selected;
  };
  renderWeek();
  renderAgenda();
}
