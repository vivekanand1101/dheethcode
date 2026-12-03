import './dashboard-filters.css';

export function mountProblemFilters(container, problems, getStatus, onFilter) {
  container.innerHTML = `
    <form class="problem-filters" aria-label="Filter problems">
      <div class="filter-groups"></div>
      <div class="filter-actions">
        <div class="filter-query">
          <div class="filter-selections"></div>
          <input type="search" aria-label="Search problems" placeholder="Search by title or number…" autocomplete="off">
        </div>
        <button class="filter-submit" type="submit">Submit</button>
        <button class="filter-clear" type="button" hidden>Clear filters</button>
      </div>
    </form>`;
  const form = container.querySelector('form');
  const groups = form.querySelector('.filter-groups');
  const tokens = form.querySelector('.filter-selections');
  const search = form.querySelector('input');
  const clear = form.querySelector('.filter-clear');
  const topicCounts = new Map();
  for (const { category } of problems) topicCounts.set(category, (topicCounts.get(category) ?? 0) + 1);
  const facets = [
    { label: 'Topics', values: topicCounts.keys(), counts: topicCounts, read: p => p.category },
    { label: 'Difficulty', values: ['Easy', 'Medium', 'Hard'], read: p => p.difficulty },
    { label: 'Status', values: ['Todo', 'Attempted', 'Solved'], read: getStatus },
  ];
  let title = '';
  let hasAppliedFilters = false;

  for (const facet of facets) {
    facet.selected = new Set();
    const field = document.createElement('fieldset');
    const legend = document.createElement('legend');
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
      };
      field.append(choice);
    }
    groups.append(field);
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
        choice.focus();
      });
    }
    if (title) addToken(title, () => {
      title = '';
      updateSelections();
      search.focus();
    });
    clear.hidden = !(tokens.childElementCount || search.value || hasAppliedFilters);
  }

  function apply() {
    const query = title.toLowerCase();
    hasAppliedFilters = Boolean(title || facets.some(facet => facet.selected.size));
    onFilter(problems.filter(problem =>
      facets.every(facet => !facet.selected.size || facet.selected.has(facet.read(problem))) &&
      (problem.number + ' ' + problem.title).toLowerCase().includes(query)
    ));
    updateSelections();
  }

  search.oninput = () => { clear.hidden = !(search.value || tokens.childElementCount || hasAppliedFilters); };
  form.onsubmit = event => {
    event.preventDefault();
    title = search.value.trim() || title;
    search.value = '';
    apply();
  };
  clear.onclick = () => {
    title = '';
    search.value = '';
    for (const facet of facets) facet.selected.clear();
    for (const choice of groups.querySelectorAll('[aria-pressed="true"]')) choice.setAttribute('aria-pressed', 'false');
    apply();
    search.focus();
  };
  apply();
}
