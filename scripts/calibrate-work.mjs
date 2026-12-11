// Reproduce the shipped budgets with the same CPython minor version as Pyodide.
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { rename, writeFile, rm } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import standard from './work-alternatives.mjs';
import extra from './work-alternatives-extra.mjs';
import { problems } from '../src/problems.js';
import { inputSignature } from '../src/bank/work-budgets.js';

function units(value) {
  if (Array.isArray(value)) return 1 + value.reduce((sum, item) => sum + units(item), 0);
  return typeof value === 'string' ? Math.max(1, value.length) : 1;
}

const python = process.env.PYTHON ?? 'python3.13';
const version = execFileSync(python, ['-c', 'import sys; print(sys.version_info[:2])'], { encoding: 'utf8' });
if (version.trim() !== '(3, 13)') throw new Error('Calibrating browser work budgets requires Python 3.13.');

const harness = fileURLToPath(new URL('../src/judge/journal_harness.py', import.meta.url));
const child = spawn(python, ['-u', harness, '--calibrate-work'], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: { ...process.env, PYTHONHASHSEED: '0' },
});
const exited = once(child, 'exit');
const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();

async function measure(problem, candidates, code) {
  const batch = {
    number: problem.number, method: problem.method, checker: problem.checker, code,
    cases: candidates.map(({row}) => ({ ...row, workLimit: 100_000_000 })),
  };
  child.stdin.write(JSON.stringify(batch) + '\n');
  const line = await lines.next();
  if (line.done) throw new Error('Missing calibration output for ' + problem.title);
  const {results} = JSON.parse(line.value);
  return results.map((result, i) => {
    if (!result.passed || !Number.isInteger(result.workSteps)) {
      throw new Error(problem.title + ' · ' + candidates[i].row.label + ' · ' + (result.error ?? 'wrong answer'));
    }
    return result.workSteps;
  });
}

const alternatives = {...standard, ...extra};
const budgets = {};
try {
  for (const problem of problems) {
    const rows = problem.tests
      .map((row, index) => ({row, index, volume: units(row.input) + units(row.expected)}))
      .filter(({row}) => !row.timeLimitMs && !row.inputReadLimit && !row.sampleDistribution)
      .sort((a, b) => a.volume - b.volume || a.index - b.index);
    const quantiles = [1, .98, .96, .94, .92, .85, .7, .5, .25, 0];
    const candidates = [...new Set(quantiles.map(q => rows[Math.round(q * (rows.length - 1))]))];
    const steps = await measure(problem, candidates, problem.solution);
    for (const code of alternatives[problem.number] ?? []) {
      const other = await measure(problem, candidates, code);
      other.forEach((count, i) => { steps[i] = Math.max(steps[i], count); });
    }

    const selected = [];
    for (const [i, {row, index, volume}] of candidates.entries()) {
      // Keep expensive-to-instrument cases under the ordinary wall timer on phones.
      if (steps[i] > 120_000 || volume > 50_000) continue;
      // Allow implementation constants and pure-Python work that a built-in hides in the reference.
      const limit = Math.max(4096, 16 * steps[i], 8 * volume * Math.ceil(Math.log2(volume + 1)));
      selected.push([index, inputSignature(row.input), limit]);
      if (selected.length === 3) break;
    }
    if (selected.length !== 3) throw new Error('Need three distinct benchmark cases for ' + problem.title);
    budgets[problem.number] = selected;
  }
} finally {
  child.stdin.end();
  const [code] = await exited;
  if (code !== 0) throw new Error('Calibration process exited with status ' + code);
}

const entries = Object.entries(budgets).map(([key, rows]) => '  ' + JSON.stringify(key) + ': ' + JSON.stringify(rows));
const target = fileURLToPath(new URL('../src/bank/work-budgets.json', import.meta.url));
const temporary = target + '.' + process.pid + '.tmp';
try {
  await writeFile(temporary, '{\n' + entries.join(',\n') + '\n}\n');
  await rename(temporary, target);
} finally {
  await rm(temporary, {force: true});
}
console.log(Object.keys(budgets).length + ' calibrated problems');
