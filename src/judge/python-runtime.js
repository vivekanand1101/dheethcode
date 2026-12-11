import loaderUrl from 'pyodide/pyodide.mjs?url';
import interpreterUrl from 'pyodide/pyodide.asm.js?url';
import wasmUrl from 'pyodide/pyodide.asm.wasm?url';
import stdlibUrl from 'pyodide/python_stdlib.zip?url';
import lockFile from 'pyodide/pyodide-lock.json';

// The packaged HTML embeds each asset. Pyodide accepts an explicit stdlib URL
// and lock file, but resolves its WASM by filename relative to indexURL.
export async function loadRuntime(options = {}) {
  const indexURL = 'https://runtime.invalid/';
  const fetchAsset = globalThis.fetch.bind(globalThis);
  await import(/* @vite-ignore */ interpreterUrl);
  const { loadPyodide } = await import(/* @vite-ignore */ loaderUrl);
  globalThis.fetch = (resource, options) => {
    const url = resource instanceof Request ? resource.url : String(resource);
    return fetchAsset(url === indexURL + 'pyodide.asm.wasm' ? wasmUrl : resource, options);
  };
  try {
    return await loadPyodide({ ...options, indexURL, stdLibURL: stdlibUrl, lockFileContents: lockFile });
  } finally {
    globalThis.fetch = fetchAsset;
  }
}
