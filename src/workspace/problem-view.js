import { complexityFor } from '../bank/complexity.js';
import { problems } from '../problems.js';
import { difficultyLabel } from '../shared/difficulty.js';
import { el, node } from '../shared/dom.js';
import { installPopupDismissal } from '../shared/popup-dismissal.js';
import { display, inputText } from './format.js';
import { isSolved, solvedCount, submissions } from './progress.js';
import { loadSavedStatement, renderSavedStatement } from './source-statement.js';
import { state } from './state.js';

installPopupDismissal(() => document.querySelectorAll('.problem-disclosure[open]'), (popup, returnFocus) => {
  popup.open = false;
  if (returnFocus) popup.querySelector('summary').focus();
});

function prose(text) {
  const paragraph = node('p', undefined, 'statement');
  const terms = new Set([...state.problem.params, 'True', 'False']);
  for (const part of text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\b\w+\b)/)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) paragraph.append(node('strong', part.slice(2, -2)));
    else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) paragraph.append(node('em', part.slice(1, -1)));
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) paragraph.append(node('code', part.slice(1, -1)));
    else paragraph.append(terms.has(part) ? node('code', part) : document.createTextNode(part));
  }
  return paragraph;
}

function disclosure(label, text) {
  const details = node('details', undefined, 'problem-disclosure');
  const content = node('div', text, 'chip-content');
  content.tabIndex = -1;
  details.append(node('summary', label), content);
  return details;
}

function problemSpoiler(label, ...paragraphs) {
  const section = node('details', undefined, 'problem-spoiler');
  section.append(node('summary', label));

  // Keep concealed answers out of the reader, including find-in-page results.
  const answer = node('div', undefined, 'spoiler-answer');
  answer.append(...paragraphs.map(text => node('p', text)));
  section.addEventListener('toggle', () => {
    if (section.open) section.append(answer);
    else answer.remove();
  });
  return section;
}

function pythonSource(source) {
  const block = node('pre', source, 'solution-code');
  import('../editor/python-editor.js').then(({highlightSource}) => {
    if (block.isConnected) highlightSource(block, source);
  }).catch(() => { /* Keep the selectable plain text if the editor module is unavailable. */ });
  return block;
}

function appendProblemStatement(body) {
  const {problem} = state;
  for (const paragraph of problem.description.split(/\n\s*\n/)) body.append(prose(paragraph.trim()));
  const shownExamples = problem.publishedExamples ?? problem.examples;
  shownExamples.forEach((example, index) => {
    const sample = node('div', undefined, 'sample');
    const labelLine = (label, value) => {
      const line = node('div');
      line.append(node('strong', label + ': '), document.createTextNode(value));
      return line;
    };
    sample.append(labelLine('Input', inputText(problem, example.input).split('\n').join(', ')),
      labelLine('Output', display(example.expected)));
    const originalIndex = problem.examples.findIndex(item => JSON.stringify(item.input) === JSON.stringify(example.input));
    const explanation = example.explanation ?? problem.examples[originalIndex]?.explanation ?? problem.explanations?.[originalIndex];
    if (explanation) sample.append(labelLine('Explanation', explanation));
    body.append(node('h2', 'Example ' + (index + 1) + ':'), sample);
  });
  const constraints = node('ul', undefined, 'constraints');
  for (const constraint of problem.constraints) {
    const line = node('li');
    if (constraint.includes('≤')) line.append(node('code', constraint));
    else line.append(...prose(constraint).childNodes);
    constraints.append(line);
  }
  body.append(node('h2', 'Constraints:'), constraints);
}

function renderDescription(body) {
  const {problem} = state;
  const tags = node('div', undefined, 'tags');
  tags.append(difficultyLabel(problem.difficulty, 'badge difficulty'), disclosure('Topics', problem.category),
    disclosure('Hint', problem.hint));
  if (isSolved(problem.id)) tags.append(node('span', 'Solved', 'badge solved'));
  const number = problem.number;
  const heading = node('h1', number + '. ' + problem.title);
  const statement = node('div');
  body.append(heading, tags, statement);
  const saved = loadSavedStatement(number);
  if (saved) {
    statement.setAttribute('aria-busy', 'true');
    saved.then(record => {
      if (!statement.isConnected) return;
      if (!Array.isArray(record.nodes) || !record.nodes.length) throw new Error('Empty statement');
      statement.append(renderSavedStatement(record.nodes));
      if (record.title) heading.textContent = number + '. ' + record.title;
    }).catch(() => {
      if (statement.isConnected) appendProblemStatement(statement);
    }).finally(() => statement.removeAttribute('aria-busy'));
  } else {
    appendProblemStatement(statement);
  }
  const {approach, time, notes} = complexityFor(problem.number);
  body.append(problemSpoiler('Time complexity', time),
    problemSpoiler('Approach and analysis', approach, notes));
}

function renderSubmissions(body) {
  body.append(node('h1', 'Submissions'));
  const history = submissions(state.problem.id);
  if (!history.length) body.append(node('p', 'Your submissions for this problem will appear here.', 'empty-state'));
  for (const item of history) {
    const entry = node('details', undefined, 'submission-entry');
    const row = node('summary', undefined, 'history-row');
    row.append(node('strong', item.label, item.accepted ? 'positive' : 'negative'),
      node('span', item.passed + ' / ' + item.total), node('small', new Date(item.at).toLocaleString()));
    entry.append(row);
    entry.addEventListener('toggle', () => {
      if (!entry.open || entry.childElementCount > 1) return;
      entry.append(typeof item.code === 'string' ? pythonSource(item.code)
        : node('p', 'Source unavailable for this submission.', 'empty-state'));
    });
    body.append(entry);
  }
}

/** Render the left panel: the problem description or its submission history. */
export function renderProblem() {
  const body = el('problem');
  document.querySelectorAll('[data-page]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.page === state.page));
  });
  body.replaceChildren();
  if (state.page === 'description') renderDescription(body);
  else renderSubmissions(body);
  el('progress-label').textContent = solvedCount() + ' / ' + problems.length + ' solved';
  document.title = state.problem.title + ' · dheethcode';
}

export function focusProblemTitle() {
  const heading = el('problem').querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
}
