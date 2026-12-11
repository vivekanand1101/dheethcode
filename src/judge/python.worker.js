import { loadRuntime } from './python-runtime.js'

import harness from './journal_harness.py?raw'
import structures from './judge_structures.py?raw'
import workMeter from './judge_work.py?raw'
import checks from './judge_checks.py?raw'
import inputReads from './judge_input_reads.py?raw'
import sampling from './judge_sampling.py?raw'

let python

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      const options = data.snapshot ? { _loadSnapshot: data.snapshot.arrayBuffer() } : { _makeSnapshot: data.capture };
      python = await loadRuntime(options);
      if (!data.snapshot) {
        python.FS.writeFile('judge_structures.py', structures);
        python.FS.writeFile('judge_work.py', workMeter);
        python.FS.writeFile('judge_checks.py', checks);
        python.FS.writeFile('judge_input_reads.py', inputReads);
        python.FS.writeFile('judge_sampling.py', sampling);
        python.runPython(harness);
      }
      let snapshot;
      if (data.capture) {
        // Snapshot support is optional. The initialized interpreter remains usable.
        try { snapshot = python.makeMemorySnapshot(); } catch {}
      }
      self.postMessage({ type: 'ready', snapshot }, snapshot ? [snapshot.buffer] : []);
      return;
    }
    // A restored snapshot includes the original PRNG state. Each submission gets fresh entropy.
    python.runPython('random.seed()')
    python.globals.set('source', data.code)
    python.globals.set('number', data.number ?? 0)
    python.globals.set('method', data.method)
    python.globals.set('checker', data.checker)
    python.globals.set('reference_output', data.referenceOutput)

    for (const [index, testCase] of data.cases.entries()) {
      self.postMessage({ type: 'start', index })
      python.globals.set('test_case', JSON.stringify(testCase))
      const result = JSON.parse(python.runPython('run_case_json(source, number, method, checker, test_case, reference_output)'))
      self.postMessage({ type: 'result', result })
    }
    self.postMessage({ type: 'done' })
  } catch (error) {
    self.postMessage({ type: 'error', error: error.message || String(error) })
  }
}
