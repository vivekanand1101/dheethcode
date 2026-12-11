const paths = {
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1',
  left: 'm14 6-6 6 6 6', right: 'm10 6 6 6-6 6',
  upload: 'M12 16V3m-5 5 5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4',
  doc: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
  book: 'M4 4h10a3 3 0 0 1 3 3v13a3 3 0 0 0-3-2H4zM17 7h3v14',
  clock: 'M3 11a9 9 0 1 1 1.5 6M3 5v6h6M12 7v5l3 2',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-4-13-3 16',
  case: 'M12 4H4v16h16v-8m-12 0 4 4L21 5',
  terminal: 'm4 6 5 5-5 5m8 1h8', check: 'M20 6 9 17l-5-5',
};

/** Replace every `<i data-icon="name">` placeholder with its inline SVG. */
export function installIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(icon => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', paths[icon.dataset.icon]);
    svg.append(path); icon.append(svg);
  });
}
