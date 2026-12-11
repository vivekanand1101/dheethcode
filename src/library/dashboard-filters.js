import './dashboard-filters.css';
import { installPopupDismissal } from '../shared/popup-dismissal.js';

function closeFacet(menu, returnFocus) {
  const trigger = menu.querySelector('.filter-trigger');
  trigger.setAttribute('aria-expanded', 'false');
  menu.querySelector('fieldset').hidden = true;
  if (returnFocus) trigger.focus();
}

installPopupDismissal(
  () => document.querySelectorAll('.filter-menu:has([aria-expanded="true"])'),
  closeFacet
);

export function mountProblemFilters(container, problems, getStatus, onFilter) {
  container.innerHTML = `
    <div class="problem-filters" role="search" aria-label="Filter problems">
      <div class="filter-actions">
        <div class="filter-query">
          <span class="filter-search-icon" aria-hidden="true"></span>
          <input type="search" aria-label="Search problems" placeholder="Search by title or number…" autocomplete="off">
        </div>
        <div class="filter-groups"></div>
      </div>
      <div class="filter-applied">
        <div class="filter-selections"></div>
        <button class="filter-clear" type="button" hidden>Clear filters</button>
      </div>
    </div>`;
  const groups = container.querySelector('.filter-groups');
  const tokens = container.querySelector('.filter-selections');
  const search = container.querySelector('input');
  const clear = container.querySelector('.filter-clear');
  const topicCounts = new Map();
  for (const { category } of problems) topicCounts.set(category, (topicCounts.get(category) ?? 0) + 1);
  const facets = [
    { label: 'Topics', values: [...topicCounts.keys()].sort(), counts: topicCounts, read: p => p.category },
    { label: 'Difficulty', values: ['Easy', 'Medium', 'Hard'], read: p => p.difficulty },
    { label: 'Status', values: ['Todo', 'Attempted', 'Solved'], read: getStatus },
  ];

  for (const facet of facets) {
    facet.selected = new Set();
    const menu = document.createElement('div');
    menu.className = 'filter-menu';
    const trigger = document.createElement('button');
    trigger.className = 'filter-trigger';
    trigger.type = 'button';
    trigger.textContent = facet.label;
    trigger.setAttribute('aria-expanded', 'false');
    const field = document.createElement('fieldset');
    field.id = 'filter-' + facet.label.toLowerCase();
    field.hidden = true;
    trigger.setAttribute('aria-controls', field.id);
    trigger.onclick = event => {
      field.hidden = !field.hidden;
      trigger.setAttribute('aria-expanded', String(!field.hidden));
      if (!field.hidden && event.detail === 0) {
        (field.querySelector('[aria-pressed="true"]') ?? field.querySelector('button')).focus();
      }
    };
    const legend = document.createElement('legend');
    legend.className = 'ldb-sr';
    legend.textContent = facet.label;
    field.append(legend);
    for (const value of facet.values) {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'filter-choice';
      choice.textContent = value;
      choice.value = value;
      if (facet.counts) {
        const count = document.createElement('span');
        count.className = 'filter-count';
        count.setAttribute('aria-hidden', 'true');
        count.textContent = facet.counts.get(value);
        choice.append(count);
      }
      choice.setAttribute('aria-pressed', 'false');
      choice.onclick = () => {
        if (facet.selected.has(value)) facet.selected.delete(value);
        else facet.selected.add(value);
        choice.setAttribute('aria-pressed', String(facet.selected.has(value)));
        updateSelections();
        apply();
      };
      field.append(choice);
    }
    menu.append(trigger, field);
    groups.append(menu);
  }

  function addToken(value, remove) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-token';
    chip.textContent = value;
    chip.setAttribute('aria-label', 'Remove ' + value);
    chip.onclick = remove;
    tokens.append(chip);
  }

  function updateSelections() {
    tokens.replaceChildren();
    for (const choice of groups.querySelectorAll('[aria-pressed="true"]')) {
      addToken(choice.value, () => {
        choice.click();
        choice.closest('.filter-menu').querySelector('.filter-trigger').focus();
      });
    }
  }

  function apply() {
    const query = search.value.trim().toLowerCase();
    clear.hidden = !(query || tokens.childElementCount);
    onFilter(problems.filter(problem =>
      facets.every(facet => !facet.selected.size || facet.selected.has(facet.read(problem))) &&
      (problem.number + ' ' + problem.title).toLowerCase().includes(query)
    ));
  }

  search.oninput = apply;
  clear.onclick = () => {
    search.value = '';
    for (const facet of facets) facet.selected.clear();
    for (const choice of groups.querySelectorAll('[aria-pressed="true"]')) choice.setAttribute('aria-pressed', 'false');
    updateSelections();
    apply();
    search.focus();
  };
  apply();
}
