# dheethcode

Open **dheethcode.app** on your Mac to practice Python 3 offline. The app starts at the problem library. Pick a question, write a solution, and click **Run** to check the examples or your own cases. **Submit** grades against the problem's full suite. Use ⌘ Enter to run or ⌘ Shift Enter to submit.

The dashboard heatmap counts each accepted submission on its local calendar day, including repeat accepts for the same problem. The streak counts consecutive days with any submission. Drafts, personal cases, submission source, and progress persist in the app's local profile. No account is required. The judge runs real Python in a separate worker and stops a case after three seconds.

Enable **Vim** in the editor toolbar for modal editing. Open the clock in the problem toolbar to start a stopwatch or set a countdown. Your Vim preference and clock state are saved locally.

The interface uses JavaScript, HTML, CSS, and CodeMirror inside an Electron Mac app. Pyodide runs Python submissions in a Web Worker.

## Question bank

The library contains 446 Python 3 questions. The 445 journal exercises appear in order of first recorded practice, followed by an extra Two Sum exercise. Search by title or problem number, or filter by topic. Dashboard progress reflects attempts made in the app.

The numbered bank includes 1,038 published examples. Select **Run** to try the default examples or edit your own inputs. **Submit** also checks generated edge cases, journal regressions and applicable size limits. Tree and list exercises expose Python node objects to your code. Design exercises take a sequence of operations and argument lists. Problems with several valid answers have problem-specific judges, and randomized exercises include a reproducible sampling check on submission.

The judge uses bundled reference implementations to check custom inputs. The journal exercises include a reproducible weighted-reservoir sampling drill. Bundled third-party reference code carries the [MIT license notice](src/bank/reference-LICENSE.txt).

## Build and test

This checkout lives in `~/projects/dheethcode2` and has its own Git repository,
dependencies, build output, and desktop releases. Run commands from this directory.
The development server uses `http://127.0.0.1:5174`; `npm run preview` serves the
production build at `http://127.0.0.1:4174`. Both ports are strict so another app
cannot silently change the address. Browser progress is separate at this origin;
the renamed desktop app uses its own `dheethcode` profile.

On macOS, install Node.js 24.12+ and run `npm ci`. The Mac build requires Xcode Command Line Tools. It creates a locally signed bundle for the current architecture.

| Command | Purpose |
| --- | --- |
| `npm run mac` | Build the standalone HTML and the desktop bundle under `release/` |
| `npm run dev` | Run the frontend with live reload |
| `npm run build` | Generate the static site and a self-contained `dist/dheethcode.html` |
| `node scripts/verify-bank.mjs` | Verify every reference solution against its entire local suite using Python 3 |
| `npm test` | Run the Python judge and dashboard suites with installed Google Chrome |
| `node scripts/benchmark-desktop.mjs` | Measure fresh-process dashboard launch and Python Run latency on this Mac |
| `npm run test:desktop` | Test the packaged Mac app offline, including quit and relaunch |
| `npm run record` | Record the packaged app's end-to-end test to `release/recordings/python-practice-walkthrough.mp4` |

The recording uses a temporary profile. To regenerate it, install ffmpeg and run `npx playwright-core install ffmpeg` once. The development server is only needed for editing the frontend.
