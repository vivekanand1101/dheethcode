import JudgeWorker from './python.worker.js?worker&inline'

const loadTimeout = 90_000
const caseTimeout = 3_000

export function judge({ code, problem, cases, onProgress, signal }) {
  return new Promise((resolve) => {
    const results = []
    if (signal?.aborted) {
      resolve({ results, error: 'Run cancelled.' })
      return
    }

    const worker = new JudgeWorker()
    let timer
    let currentCase

    function finish(error) {
      clearTimeout(timer)
      signal?.removeEventListener('abort', cancel)
      worker.terminate()
      resolve(error ? { results, error } : { results })
    }

    function cancel() {
      finish('Run cancelled.')
    }

    signal?.addEventListener('abort', cancel, { once: true })
    onProgress?.('Loading Python…')
    timer = setTimeout(() => finish('Python took too long to load.'), loadTimeout)

    worker.onerror = (event) => finish(event.message || 'The Python worker stopped unexpectedly.')
    worker.onmessageerror = () => finish('Could not read the result from Python.')
    worker.onmessage = ({ data }) => {
      switch (data.type) {
        case 'start':
          clearTimeout(timer)
          currentCase = cases[data.index]
          onProgress?.(`Running case ${data.index + 1} of ${cases.length}…`)
          timer = setTimeout(() => {
            const error = 'Time limit exceeded (3 seconds).'
            results.push({ ...currentCase, passed: false, actual: null, error, output: '' })
            finish(error)
          }, caseTimeout)
          break
        case 'result':
          clearTimeout(timer)
          results.push({ ...currentCase, ...data.result })
          break
        case 'done':
          finish()
          break
        case 'error':
          finish(data.error)
          break
      }
    }
    worker.postMessage({ code, method: problem.method, checker: problem.checker, cases })
  })
}
