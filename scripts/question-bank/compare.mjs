// Compare the words, numbers and punctuation exposed in the problem reader.
// Only local identifiers, verdicts, counts and token positions enter the CSV.
import {readFile, writeFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {problems} from '../../src/problems.js';

const sections = ['description', 'examples', 'constraints', 'follow_up'];
const blockTags = new Set(['address', 'article', 'blockquote', 'br', 'caption', 'dd', 'div',
  'dl', 'dt', 'figcaption', 'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr',
  'li', 'ol', 'p', 'pre', 'section', 'table', 'td', 'th', 'tr', 'ul']);

function nodeText(node) {
  if (typeof node === 'string') return node;
  if (!node || ['script', 'style', 'iframe', 'template', 'noscript', 'object', 'embed', 'svg'].includes(node.tag)) return '';
  if (node.tag === 'img') return node.image?.startsWith('data:image/') ? '' : node.alt ?? '';
  const text = (node.children ?? []).map(nodeText).join('');
  return blockTags.has(node.tag) ? '\n' + text + '\n' : text;
}

function tokens(text) {
  return text.match(/[\p{L}\p{M}\p{N}_]+|[^\s]/gu) ?? [];
}

function splitSections(blocks) {
  const parts = Object.fromEntries(sections.map(name => [name, []]));
  let section = 'description';
  for (const line of blocks.join('\n').split(/\r?\n/)) {
    const text = line.trim();
    if (/^examples?(?:\s+\d+)?\s*(?::|$)/i.test(text)) section = 'examples';
    if (/^constraints?\s*(?::|$)/i.test(text)) section = 'constraints';
    if (/^follow[ -]?ups?\s*(?::|$)/i.test(text)) section = 'follow_up';
    parts[section].push(text);
  }
  return parts;
}

// Keep display conventions in sync with the practice workspace, including truncation.
function display(value) {
  if (value === undefined || value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) return '[' + value.slice(0, 200).map(display).join(', ')
    + (value.length > 200 ? ', … (' + value.length + ' items)' : '') + ']';
  if (typeof value === 'string' && value.length > 1200) {
    return JSON.stringify(value.slice(0, 1200)) + ' … (' + value.length + ' characters)';
  }
  return JSON.stringify(value);
}

function proseText(value) {
  return value.replace(/\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g,
    (_, strong, emphasis, code) => strong ?? emphasis ?? code);
}

export function localStatement(problem, override) {
  if (override?.nodes?.length || override?.blocks?.length) {
    const blocks = override.nodes?.length ? override.nodes.map(nodeText).join('').split('\n') : override.blocks;
    if (!Array.isArray(blocks) || !blocks.every(b => typeof b === 'string')) {
      throw new Error('Invalid local override for ' + problem.number);
    }
    return {title: override.title ?? problem.title, blocks};
  }
  const blocks = problem.description.split(/\n\s*\n/).map(proseText);
  (problem.publishedExamples ?? problem.examples).forEach((example, index) => {
    const input = problem.params.map((key, i) => key + ' = ' + display(example.input[i])).join(', ');
    blocks.push('Example ' + (index + 1) + ':', 'Input: ' + input, 'Output: ' + display(example.expected));
    const original = problem.examples.findIndex(e => JSON.stringify(e.input) === JSON.stringify(example.input));
    const explanation = example.explanation ?? problem.examples[original]?.explanation ?? problem.explanations?.[original];
    if (explanation) blocks.push('Explanation: ' + explanation);
  });
  blocks.push('Constraints:', ...problem.constraints.map(c => c.includes('≤') ? c : proseText(c)));
  return {title: problem.title, blocks};
}

function firstMismatch(a, b) {
  const common = Math.min(a.length, b.length);
  for (let i = 0; i < common; i++) if (a[i] !== b[i]) return i + 1;
  return a.length === b.length ? null : common + 1;
}

export function compare(local, reference) {
  const lt = tokens(local.title), rt = tokens(reference.title);
  const lb = tokens(local.blocks.join('\n')), rb = tokens(reference.blocks.join('\n'));
  const left = splitSections(local.blocks), right = splitSections(reference.blocks);
  const titleMismatch = firstMismatch(lt, rt);
  const bodyMismatch = firstMismatch(lb, rb);
  // A title boundary matters even when concatenated title + body tokens are identical.
  const first = titleMismatch ?? (bodyMismatch === null ? null : lt.length + bodyMismatch);
  return {
    title_match: titleMismatch === null,
    statement_body_match: bodyMismatch === null,
    whole_text_match: first === null,
    ...Object.fromEntries(sections.map(name => [name + '_match',
      firstMismatch(tokens(left[name].join('\n')), tokens(right[name].join('\n'))) === null])),
    local_token_count: lt.length + lb.length,
    source_token_count: rt.length + rb.length,
    first_mismatch_token_1based: first,
  };
}

async function referenceFor(inputDirectory, number) {
  try {
    return JSON.parse(await readFile(path.join(inputDirectory, number + '.json'), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

const headers = ['journal_order', 'problem_number', 'local_title', 'local_statement_kind', 'status', 'source_paid',
  'title_match', 'statement_body_match', 'whole_text_match', ...sections.map(s => s + '_match'),
  'local_token_count', 'source_token_count', 'first_mismatch_token_1based'];

function csvCell(value) {
  return '"' + String(value ?? '').replaceAll('"', '""') + '"';
}

async function main(inputDirectory, report, overrideFile) {
  if (!inputDirectory || !report) throw new Error('Usage: node scripts/question-bank/compare.mjs <reference-directory> <report.csv> [local-statements-directory-or-json]');
  if (!(await stat(inputDirectory)).isDirectory()) throw new Error('Reference input must be a directory.');
  const overrideDirectory = overrideFile && (await stat(overrideFile)).isDirectory();
  const overrides = overrideFile && !overrideDirectory ? JSON.parse(await readFile(overrideFile, 'utf8')) : {};
  const rows = [];
  const totals = {};
  for (const [index, problem] of problems.entries()) {
    const override = overrideDirectory ? await referenceFor(overrideFile, problem.number) : overrides[problem.number];
    const local = localStatement(problem, override);
    const hasSource = /^\d+$/.test(String(problem.number)) || problem.number === 'GFG-mcm';
    const outsideSource = /^Journal-/.test(problem.number) ? 'custom' : 'other_source';
    const ref = hasSource ? await referenceFor(inputDirectory, problem.number) : null;
    const kind = override?.nodes?.length || override?.blocks?.length ? 'snapshot' : 'bank';
    const row = {journal_order: index + 1, problem_number: problem.number, local_title: local.title, local_statement_kind: kind,
      status: hasSource ? 'unavailable' : outsideSource, source_paid: ref?.paid,
      local_token_count: tokens(local.title).length + tokens(local.blocks.join('\n')).length};
    if (ref && !ref.error && String(ref.number) === String(problem.number) && typeof ref.title === 'string'
        && ref.title.trim() && Array.isArray(ref.blocks) && ref.blocks.every(b => typeof b === 'string')
        && ref.blocks.some(b => b.trim())) {
      Object.assign(row, compare(local, ref));
      row.status = row.whole_text_match ? 'exact' : 'different';
    }
    totals[row.status] = (totals[row.status] ?? 0) + 1;
    rows.push(headers.map(key => csvCell(row[key])).join(','));
  }
  await writeFile(report, [headers.join(','), ...rows].join('\r\n') + '\r\n');
  console.log(JSON.stringify({questions: rows.length, ...totals}));
}

if (import.meta.main) {
  await main(...process.argv.slice(2));
}
