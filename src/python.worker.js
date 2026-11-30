import { loadRuntime } from './python-runtime.js'

const harness = `
import json
import reprlib
import traceback
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO

class Output(StringIO):
    def write(self, text):
        # Cap captured output even if a submission prints on every iteration.
        super().write(text[:max(0, 4096 - self.tell())])
        return len(text)

def same_answer(value, expected):
    if type(value) is not type(expected):
        return False
    if isinstance(expected, list):
        return len(value) == len(expected) and all(
            same_answer(a, b) for a, b in zip(value, expected)
        )
    if isinstance(expected, dict):
        return value.keys() == expected.keys() and all(
            same_answer(value[key], item) for key, item in expected.items()
        )
    return value == expected

def check(value, case):
    if checker == "twoSum":
        if not isinstance(value, (list, tuple)) or len(value) != 2:
            return False
        a, b = value
        nums, target = case["input"]
        return (
            type(a) is int and type(b) is int and a != b
            and 0 <= a < len(nums) and 0 <= b < len(nums)
            and nums[a] + nums[b] == target
        )

    return same_answer(value, case["expected"])

def run_case():
    capture = Output()
    case = json.loads(test_case)
    result = {"passed": False, "actual": None, "error": None}
    try:
        namespace = {"__name__": "__main__"}
        with redirect_stdout(capture), redirect_stderr(capture):
            exec(compile(source, "solution.py", "exec"), namespace)
            if "Solution" not in namespace:
                raise NameError("Define a class named Solution in solution.py.")
            # Keep the original input for checking solutions that mutate their arguments.
            args = json.loads(test_case)["input"]
            value = getattr(namespace["Solution"](), method)(*args)
            result["passed"] = check(value, case)
            try:
                encoded = json.dumps(value, allow_nan=False)
                result["actual"] = value if reference_output or len(encoded) <= 8192 else reprlib.repr(value)
            except (TypeError, ValueError, OverflowError, RecursionError):
                result["actual"] = reprlib.repr(value)
    except BaseException as exc:
        frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == "solution.py"]
        result["error"] = "".join(traceback.format_list(frames) + traceback.format_exception_only(type(exc), exc)).strip()[:4096]

    result["output"] = capture.getvalue()
    return json.dumps(result, allow_nan=False)
`

let python

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      const options = data.snapshot ? { _loadSnapshot: data.snapshot.arrayBuffer() } : { _makeSnapshot: data.capture };
      python = await loadRuntime(options);
      if (!data.snapshot) python.runPython(harness);
      let snapshot;
      if (data.capture) {
        // Snapshot support is optional. The initialized interpreter remains usable.
        try { snapshot = python.makeMemorySnapshot(); } catch {}
      }
      self.postMessage({ type: 'ready', snapshot }, snapshot ? [snapshot.buffer] : []);
      return;
    }
    python.globals.set('source', data.code)
    python.globals.set('method', data.method)
    python.globals.set('checker', data.checker)
    python.globals.set('reference_output', data.referenceOutput)

    for (const [index, testCase] of data.cases.entries()) {
      self.postMessage({ type: 'start', index })
      python.globals.set('test_case', JSON.stringify(testCase))
      const result = JSON.parse(python.runPython('run_case()'))
      self.postMessage({ type: 'result', result })
    }
    self.postMessage({ type: 'done' })
  } catch (error) {
    self.postMessage({ type: 'error', error: error.message || String(error) })
  }
}
