// The desktop split view becomes one full-size pane when width or height is limited.
export function initWorkspacePanes(workspace, onShowCode) {
  const compact = window.matchMedia('(max-width: 850px), (max-height: 520px), (pointer: coarse) and (max-width: 1199px)');
  const tabs = [...workspace.querySelectorAll('.workspace-switcher [role=tab]')];
  const panelFor = tab => document.getElementById(tab.getAttribute('aria-controls'));

  function select(name) {
    workspace.dataset.pane = name;
    for (const tab of tabs) {
      const selected = tab.dataset.pane === name;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    if (name === 'code') onShowCode();
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(tab.dataset.pane));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next].dataset.pane);
      tabs[next].focus();
    });
  }

  function updateLayout() {
    const focused = document.activeElement;
    const focusedTab = tabs.find(tab => panelFor(tab).contains(focused));
    document.body.classList.toggle('compact-workspace', compact.matches);
    for (const tab of tabs) {
      const panel = panelFor(tab);
      if (compact.matches) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
      } else {
        panel.removeAttribute('role');
        panel.removeAttribute('aria-labelledby');
      }
    }
    select(focusedTab?.dataset.pane ?? workspace.dataset.pane ?? 'problem');
    if (!compact.matches && tabs.includes(focused)) panelFor(focused).querySelector('button')?.focus();
  }
  compact.addEventListener('change', updateLayout);
  updateLayout();
  return { select, compact };
}
