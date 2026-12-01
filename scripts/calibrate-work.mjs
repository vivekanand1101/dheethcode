// Reproduce the shipped work budgets under the browser runtime's Python minor version.
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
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
if (execFileSync(python, ['-c', 'import sys;print(sys.version_info[:2])'], {encoding:'utf8'}).trim() !== '(3, 13)') {
  throw new Error('Use Python 3.13 to reproduce the browser work budgets.');
}

const child = spawn(python, ['-u', fileURLToPath(new URL('../src/journal_harness.py', import.meta.url)), '--calibrate-work'], {stdio:['pipe','pipe','inherit']});
const exited = once(child, 'exit');
const lines = createInterface({input:child.stdout})[Symbol.asyncIterator]();
async function measure(problem, cases, code) {
  child.stdin.write(JSON.stringify({number:problem.number, method:problem.method, checker:problem.checker, code,
    cases:cases.map(({row}) => ({...row, workLimit:100_000_000}))})+'\n');
  const {results} = JSON.parse((await lines.next()).value);
  for (const [i, result] of results.entries()) {
    if (!result.passed || !Number.isInteger(result.workSteps)) throw new Error(problem.title+' · '+cases[i].row.label+' · '+result.error);
  }
  return results.map(r=>r.workSteps);
}

// The quadratic DP is a standard solution at the stated 2,500-item LIS bound.
const alternatives = {
  ...standard, ...extra,
  300: [`class Solution:
    def lengthOfLIS(self, nums):
        lengths = [1] * len(nums)
        for i in range(len(nums)):
            for j in range(i):
                if nums[j] < nums[i]:
                    lengths[i] = max(lengths[i], lengths[j] + 1)
        return max(lengths)`],
};
const budgets = {};
try {
  for (const p of problems) {
    const rows = p.tests.map((row,index)=>({row,index,volume:units(row.input)+units(row.expected)}))
      .filter(({row})=>!row.timeLimitMs && !row.inputReadLimit && !row.sampleDistribution)
      .sort((a,b)=>a.volume-b.volume || a.index-b.index);
    // Profile different shapes and sizes, including large cases when affordable to instrument.
    const quantiles = [1, .98, .96, .94, .92, .85, .7, .5, .25, 0];
    const candidates = [...new Set(quantiles.map(q=>rows[Math.round(q*(rows.length-1))]))];
    const steps = await measure(p,candidates,p.solution);
    for (const code of alternatives[p.number] ?? []) {
      const alternateSteps = await measure(p, candidates, code);
      alternateSteps.forEach((count,i) => { steps[i] = Math.max(steps[i],count); });
    }
    const selected = [];
    for (const [i, {row,index,volume}] of candidates.entries()) {
      // Keep the wall-clock limit alone on cases where tracing an accepted approach is expensive.
      const baseline = steps[i];
      if (baseline > 120_000 || volume > 50_000) continue;
      const allowance = Math.max(4096, 16 * baseline, 8 * volume * Math.ceil(Math.log2(volume+1)));
      selected.push([index,inputSignature(row.input),allowance]);
      if (selected.length === 3) break;
    }
    if (!selected.length) throw new Error('No calibrated case: '+p.title);
    budgets[p.number] = selected;
  }
} finally {
  child.stdin.end();
  const [code] = await exited;
  if (code !== 0) throw new Error('Calibration process exited: '+code);
}
const linesOut = Object.entries(budgets).map(([key,rows]) => '  '+JSON.stringify(key)+': '+JSON.stringify(rows));
await writeFile(new URL('../src/bank/work-budgets.json',import.meta.url), '{\n'+linesOut.join(',\n')+'\n}\n');
console.log(Object.keys(budgets).length+' calibrated problems');
