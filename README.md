# Local Code

Open **Local Code.app** on your Mac to practice Python 3 offline. The app starts at the problem library. Pick a question, write a solution, and click **Run** to check the examples or your own cases. **Submit** grades against the problem's full suite. Use ⌘ Enter to run or ⌘ Shift Enter to submit.

The dashboard tracks solved questions, submissions, and consecutive local calendar days with at least one submission. Drafts, personal cases, submission source, and progress persist in the app's local profile. No account is required. The judge runs real Python in a separate worker and stops a case after three seconds.

Enable **Vim** in the editor toolbar for modal editing. Open the clock in the problem toolbar to start a stopwatch or set a countdown. Your Vim preference and clock state are saved locally.

The interface uses JavaScript, HTML, CSS, and CodeMirror inside an Electron Mac app. Pyodide runs Python submissions in a Web Worker.

## Included problems and verification

| Problem | Submit cases | Exhaustive regression domain |
| --- | ---: | --- |
| Two Sum | 18 | 1,585 unique-pair inputs from lists of length 2–4 with values −2 through 2 |
| Valid Parentheses | 28 | All 55,986 bracket strings of lengths 1–6 |
| Binary Search | 19 | All 127 nonempty subsets of −3 through 3 against nine targets, for 1,143 cases |

The Submit suites include 10,000-element or 10,000-character boundaries. Regression tests verify reference solutions using independent pair enumeration, bracket reduction, and linear search. Problem data and reference code live in `src/problems.js`.

## Build and test

On macOS, install Node.js 24.12+ and run `npm ci`. The Mac build requires Xcode Command Line Tools. It creates a locally signed bundle for the current architecture.

| Command | Purpose |
| --- | --- |
| `npm run mac` | Build the standalone HTML and the desktop bundle under `release/` |
| `npm run dev` | Run the frontend with live reload |
| `npm run build` | Generate the static site and a self-contained `dist/Local Code.html` |
| `npm test` | Run the Python judge and dashboard suites with installed Google Chrome |
| `node scripts/benchmark-desktop.mjs` | Measure fresh-process dashboard launch and Python Run latency on this Mac |
| `npm run test:desktop` | Test the packaged Mac app offline, including quit and relaunch |
| `npm run record` | Record the packaged app's end-to-end test to `artifacts/python-practice-walkthrough.mp4` |

The recording uses a temporary profile. To regenerate it, install ffmpeg and run `npx playwright-core install ffmpeg` once. The development server is only needed for editing the frontend.
