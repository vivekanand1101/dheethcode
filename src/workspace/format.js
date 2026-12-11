import { node } from '../shared/dom.js';

/** Render a JSON-like value with Python spelling, abbreviating large values when compact. */
export function display(value, compact = true) {
  if (value === undefined || value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) {
    const items = compact ? value.slice(0, 200) : value;
    const suffix = items.length < value.length ? ', … (' + value.length + ' items)' : '';
    return '[' + items.map(item => display(item, compact)).join(', ') + suffix + ']';
  }
  if (compact && typeof value === 'string' && value.length > 1200) return JSON.stringify(value.slice(0, 1200)) + ' … (' + value.length + ' characters)';
  return JSON.stringify(value);
}

export function inputText(problem, input) {
  return problem.params.map((name, index) => name + ' = ' + display(input[index])).join('\n');
}

export function dataRow(label, text) {
  const row = node('div', undefined, 'data-row');
  row.append(node('span', label, 'data-label'), node('pre', text));
  return row;
}
