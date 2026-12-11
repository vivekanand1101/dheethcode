// Each saved statement is a separate local chunk. The dashboard never loads the diagrams.
const files = import.meta.glob('@saved-statements/*.json', {import: 'default'});
const statements = new Map(Object.entries(files).map(([file, load]) => [file.split('/').pop(), load]));

export function loadSavedStatement(number) {
  return statements.get(number + '.json')?.();
}

const tags = new Set((
  'p div span strong b em i code pre br hr sub sup u s del ins small mark ' +
  'ul ol li dl dt dd table caption thead tbody tfoot tr th td blockquote ' +
  'figure figcaption h2 h3 h4 h5 h6 kbd samp var'
).split(' '));
const hiddenTags = new Set(['script', 'style', 'iframe', 'template', 'noscript', 'object', 'embed', 'svg']);
const embeddedImage = /^data:image\/(?:png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/]+=*$/i;

function appendNodes(parent, nodes) {
  for (const item of nodes) {
    if (typeof item === 'string') {
      parent.append(document.createTextNode(item));
      continue;
    }
    if (!item || hiddenTags.has(item.tag)) continue;
    if (item.tag === 'img') {
      if (typeof item.image === 'string' && embeddedImage.test(item.image)) {
        const img = document.createElement('img');
        img.src = item.image;
        img.alt = typeof item.alt === 'string' ? item.alt : '';
        parent.append(img);
      } else if (typeof item.alt === 'string') {
        parent.append(document.createTextNode(item.alt));
      }
      continue;
    }
    const element = tags.has(item.tag) ? document.createElement(item.tag) : parent;
    if (Array.isArray(item.children)) appendNodes(element, item.children);
    if (element !== parent) parent.append(element);
  }
}

export function renderSavedStatement(nodes) {
  const section = document.createElement('div');
  section.className = 'source-statement';
  appendNodes(section, nodes);
  return section;
}
