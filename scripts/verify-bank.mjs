// The native command uses the same Python harness as the browser. Keep one question's
// cases in memory at a time, including its scale inputs and any verbose diagnostics.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { problems } from '../src/problems.js';

const catalog = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : problems;
const script = fileURLToPath(new URL('../src/judge/journal_harness.py', import.meta.url));
const child = spawn(process.env.PYTHON ?? 'python3', ['-u', script], { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
const exited = once(child, 'close');
const failures = [];
let count = 0;

try {
  for (const problem of catalog) {
    const cases = [...problem.examples, ...problem.tests];
    const batch = {
      number: problem.number,
      method: problem.method,
      checker: problem.checker,
      code: problem.solution,
      cases,
    };
    if (!child.stdin.write(JSON.stringify(batch) + '\n')) await once(child.stdin, 'drain');
    const line = await lines.next();
    if (line.done) throw new Error('Missing native judge output for ' + problem.title);
    const { results } = JSON.parse(line.value);
    if (results.length !== cases.length || !results.length) {
      failures.push(
        '#' + problem.number + ' returned ' + results.length + ' verdicts for ' + cases.length + ' fixtures',
      );
    }
    for (const [index, result] of results.entries()) {
      count++;
      if (result.passed) continue;
      const fixture = cases[index];
      const show = (value) => JSON.stringify(value)?.slice(0, 160);
      const detail = result.error || 'expected ' + show(fixture.expected) + ', got ' + show(result.actual);
      failures.push(
        '#' +
          problem.number +
          ' ' +
          problem.title +
          ' ' +
          (fixture.label || 'case ' + (index + 1)) +
          ': ' +
          detail,
      );
    }
  }
} finally {
  child.stdin.end();
  const [code] = await exited;
  if (code !== 0) throw new Error('Native judge exited with status ' + code);
}

console.log(
  catalog.length + ' reference solutions, ' + count + ' fixtures, ' + failures.length + ' failures',
);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
