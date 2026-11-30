// Execute the browser judge's Python harness against the entire catalog natively.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { problems } from '../src/problems.js';

const catalog = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : problems;
const batches = catalog.map(problem => ({
  number: problem.number, method: problem.method, checker: problem.checker,
  code: problem.solution, cases: [...problem.examples, ...problem.tests],
}));
const script = fileURLToPath(new URL('../src/journal_harness.py', import.meta.url));
const child = spawnSync(process.env.PYTHON ?? 'python3', [script], {
  input: batches.map(batch => JSON.stringify(batch)).join('\n') + '\n',
  encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
});
if (child.error) throw child.error;
if (child.status !== 0) throw new Error(child.stderr || `Verifier exited with status ${child.status}`);
const outcomes = child.stdout.trim().split('\n').map(line => JSON.parse(line));
if (outcomes.length !== catalog.length) throw new Error('Incomplete native verification output');

let count = 0;
const failures = [];
for (const [index, problem] of catalog.entries()) {
  const { results } = outcomes[index];
  if (results.length !== batches[index].cases.length || !results.length) {
    failures.push(`#${problem.number} returned ${results.length} verdicts for ${batches[index].cases.length} cases`);
  }
  for (const [i, result] of results.entries()) {
    count++;
    if (!result.passed) {
      const fixture = batches[index].cases[i];
      const kind = i < problem.examples.length ? `example ${i + 1}` : `test ${i + 1 - problem.examples.length}`;
      const show = value => JSON.stringify(value)?.slice(0, 160);
      failures.push(`#${problem.number} ${problem.title} ${kind}: ${result.error || `expected ${show(fixture.expected)}, got ${show(result.actual)}`}`);
    }
  }
}
console.log(`${catalog.length} reference solutions, ${count} fixtures, ${failures.length} failures`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
