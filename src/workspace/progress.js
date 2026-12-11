import { problems } from '../problems.js';
import { read, save } from '../shared/storage.js';

const solved = new Set(problems.filter(item => read('solved:' + item.id) === 'yes').map(item => item.id));

export const isSolved = id => solved.has(id);
export const solvedCount = () => solved.size;

export function markSolved(id) {
  solved.add(id);
  save('solved:' + id, 'yes');
}

export function submissions(problemId) {
  try {
    const records = JSON.parse(read('submissions:' + problemId) ?? '[]');
    return Array.isArray(records) ? records : [];
  } catch { return []; }
}

/** Prepend a submission, dropping its source if storage is too full to keep it. */
export function recordSubmission(problemId, record) {
  const history = [record, ...submissions(problemId)];
  if (!save('submissions:' + problemId, JSON.stringify(history))) {
    record.code = undefined;
    save('submissions:' + problemId, JSON.stringify(history));
  }
}

export function problemStatus(id) {
  if (solved.has(id)) return 'Solved';
  const records = submissions(id);
  if (records.some(record => record?.accepted)) return 'Solved';
  return records.length ? 'Attempted' : 'Todo';
}

export function submissionHistory() {
  return problems.flatMap(({ id }) => submissions(id)
    .filter(record => record?.at != null)
    .map(record => ({ problemId: id, passed: record.accepted, date: new Date(record.at) })));
}
