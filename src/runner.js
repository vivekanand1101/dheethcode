import JudgeWorker from '@python-worker'

const loadTimeout = 90_000
const caseTimeout = 3_000

let spare
let snapshot
let captureAttempted = false

// Only a pristine worker can publish the session's one memory snapshot. Its
// initialization listener is removed before the first submission is delivered.
function prepareWorker() {
  const capture = !captureAttempted
  captureAttempted = true
  const initialSnapshot = snapshot
  let worker
  let cancelInit
  let closed = false

  function initialize(capture, image) {
    return new Promise((resolve, reject) => {
      worker = new JudgeWorker()
      const timeout = setTimeout(() => fail('Python took too long to load.'), loadTimeout)
      function detach() {
        clearTimeout(timeout)
        worker.onmessage = worker.onerror = worker.onmessageerror = null
        cancelInit = undefined
      }
      function fail(reason) {
        detach()
        worker.terminate()
        reject(new Error(reason))
      }
      cancelInit = () => {
        if (capture) captureAttempted = false
        fail('Run cancelled.')
      }
      worker.onerror = event => fail(event.message || 'Could not initialize Python.')
      worker.onmessageerror = () => fail('Could not read Python initialization result.')
      worker.onmessage = ({ data }) => {
        if (data.type === 'error') return fail(data.error)
        if (data.type !== 'ready') return
        if (capture && data.snapshot instanceof Uint8Array) snapshot = new Blob([data.snapshot])
        detach()
        resolve(worker)
      }
      try {
        worker.postMessage({ type: 'init', capture, snapshot: image })
      } catch (error) {
        fail(error.message)
      }
    })
  }

  const ready = initialize(capture, initialSnapshot).catch(error => {
    // The pinned runtime has a private snapshot API. If its initialization
    // fails, discard the entire interpreter and retry the standard boot path.
    if (closed || (!capture && !initialSnapshot)) throw error
    snapshot = undefined
    return initialize(false, undefined)
  })
  return {
    ready,
    close() {
      closed = true
      if (cancelInit) cancelInit()
      else worker?.terminate()
    },
  }
}

export function warmPython() {
  if (spare) return
  const slot = prepareWorker()
  spare = slot
  slot.ready.catch(() => {
    if (spare === slot) spare = undefined
  })
}

export function judge({ code, problem, cases, onProgress, signal, referenceOutput = false }) {
  return new Promise((resolve) => {
    const results = []
    if (signal?.aborted) {
      resolve({ results, error: 'Run cancelled.' })
      return
    }

    const slot = spare ?? prepareWorker()
    spare = undefined
    let finished = false
    let timer
    let currentCase

    function finish(error) {
      if (finished) return
      finished = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', cancel)
      slot.close()
      resolve(error ? { results, error } : { results })
    }

    function failCase(error) {
      if (finished) return
      if (currentCase) results.push({ ...currentCase, passed: false, actual: null, error, output: '' })
      finish(error)
    }

    function cancel() {
      finish('Run cancelled.')
    }

    signal?.addEventListener('abort', cancel, { once: true })
    onProgress?.('Loading Python…')
    slot.ready.then(worker => {
      if (finished) return
      warmPython()
      timer = setTimeout(() => finish('Python took too long to start the submission.'), loadTimeout)
      worker.onerror = event => failCase(event.message || 'The Python worker stopped unexpectedly.')
      worker.onmessageerror = () => failCase('Could not read the result from Python.')
      worker.onmessage = ({ data }) => {
        switch (data.type) {
          case 'start': {
            clearTimeout(timer)
            currentCase = cases[data.index]
            const limit = currentCase.timeLimitMs ?? caseTimeout
            onProgress?.(`Running case ${data.index + 1} of ${cases.length}…`)
            timer = setTimeout(() => {
              const seconds = limit / 1000
              const error = `Time limit exceeded (${seconds} second${seconds === 1 ? '' : 's'}).`
              failCase(error)
            }, limit)
            break
          }
          case 'result':
            clearTimeout(timer)
            results.push({ ...currentCase, ...data.result })
            currentCase = undefined
            if (data.result.reason === 'work-limit' || data.result.reason === 'input-read-limit') {
              finish(data.result.error)
            }
            break
          case 'done':
            finish()
            break
          case 'error':
            failCase(data.error)
            break
        }
      }
      worker.postMessage({ code, number: problem.number, method: problem.method, checker: problem.checker, cases, referenceOutput })
    }).catch(error => finish(error.message || String(error)))
  })
}
