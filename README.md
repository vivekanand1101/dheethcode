# dheethcode

Open **dheethcode.app** on your Mac to practice Python 3 offline. The app opens to the Problem List. Pick a question and click **Run** (⌘ Enter) to try the example testcases. In **Testcase**, add or edit inputs, or click the **×** on a case tab to remove it. Run checks the cases that remain. **Submit** (⌘ Shift Enter) grades only the problem’s built-in suite and records the result.

Open **Plan** to schedule practice by day. Choose a date, click **Add questions**, and search by title or number. Click a scheduled question to practice it. An accepted submission on the scheduled date counts toward that day’s progress.

Open **Profile** in the top navigation to see your accepted-submission heatmap, solved count, submissions, and current streak. The Mac app keeps drafts, personal cases, submissions with their source, plans, and progress in one SQLite file, `~/Library/Application Support/dheethcode/dheethcode.sqlite`. Quit the app before copying it as a backup. On first launch after upgrading, the app copies any earlier browser-stored progress into this file and leaves the original in place. No account is required. The judge runs real Python in a separate worker. Cases have a three-second wall-clock limit by default. The 10,000-element late-pair Two Sum case uses one second. Three large cases allow ten seconds to accommodate slower devices. They cover Maximum XOR (85,000 values), Valid Arrangement (100,000 edges), and Count of Smaller Numbers After Self (100,000 values).

Enable **Vim** in the editor toolbar for modal editing. Open the clock in the problem toolbar to start a stopwatch or set a countdown. Each question saves its own clock. Submitting, switching questions, or returning to the list pauses it. Reopen the clock to resume.

The interface uses JavaScript, HTML, CSS, and CodeMirror inside an Electron Mac app. Pyodide runs Python submissions in a Web Worker.

To open the site on a phone connected to your Mac’s Wi-Fi, run `npm run build` and then `npm run preview -- --host 0.0.0.0` on the Mac. Open the printed **Network** address on your phone. Keep the preview process running while using that address.

On a phone, use **Problem**, **Code**, and **Tests** to switch workspace panels. Run and Submit open the result automatically. In the editor, Escape followed by Tab moves focus back to the surrounding controls. The browser keeps drafts and progress on the device and origin where you practice.

## Question bank

The desktop and web builds can include a private offline copy of each question. Keep saved records in `~/.dheethcode/statements/<problem-number>.json` to reuse them across checkouts on this computer. A checkout with its own `.local/statements/` uses that directory instead. Each record has a title and a tree of text and formatting elements. Rebuild after adding records to include the full descriptions, examples, explanations, diagrams, constraints, and follow-ups in the app. Questions without a saved record use the bundled practice description.

The library contains 446 Python 3 questions and 24,833 Submit fixtures. The 445 journal exercises appear in order of first recorded practice, followed by an extra Two Sum exercise. In the Problem List, select any number of topics, difficulties, and statuses, or search by title or problem number. The list updates as you type or change a filter. Selected topics, difficulties, and statuses appear as removable chips. The list matches any selection within a group and requires a match in every selected group. A problem is marked Solved once you submit an accepted solution.

The numbered bank includes 1,038 published examples. **Submit** checks the original examples, generated edge cases, journal regressions and applicable size limits. Tree and list exercises expose Python node objects to your code. Design exercises take a sequence of operations and argument lists. Problems with several valid answers have problem-specific judges, and randomized exercises include a reproducible sampling check on submission.

Below **Constraints**, click the blurred **Time complexity** or **Approach and analysis** preview to reveal that answer. Failed testcase details show the inputs and expected output. For Python exceptions, use **Go to line** to open the reported location in your submitted code.

**Submit** measures Python function entries and loop back-edges on three calibrated cases per question. Exceeding a work budget produces **Time Limit Exceeded** with the count in the case details. The budgets use the largest of 4,096 steps, 16 times the measured work of the reference and profiled alternatives on that input, and an allowance that grows with input and output size. The regression suite also runs 21 alternative implementations through their full Submit suites. For example, quadratic dynamic programming is a standard solution to Longest Increasing Subsequence at its 2,500-element bound. The wall-clock timer covers every case, including time spent inside built-ins. Finite tests measure the submitted program on the exercised inputs and cannot prove its asymptotic complexity.

Selected search cases also count reads and copies of input elements. Binary Search, two rotated-array searches and Median of Two Sorted Arrays use `8 × ceil(log₂(n + 1))` reads for total input length `n`. Running Sum and Product of Array Except Self allow `8 × n` reads on selected arrays, so repeatedly copying prefixes can exceed the limit. The case details identify the exhausted budget.

The judge uses bundled reference implementations to check custom inputs. The journal exercises include a reproducible weighted-reservoir sampling drill. Bundled third-party reference code carries the [MIT license notice](src/bank/reference-LICENSE.txt).

## Build and test

Run commands from the repository root.
The development server uses `http://127.0.0.1:5174`; `npm run preview` serves the
production build at `http://127.0.0.1:4174`. Both ports are strict so another app
cannot silently change the address. Browser progress is separate at this origin;
the renamed desktop app uses its own `dheethcode` profile.

On macOS, install Node.js 24.12+ and run `npm ci`. Native judge verification requires Python 3.12 or later for execution monitoring. Rebuilding the calibration data requires Python 3.13 to match the bundled interpreter. The Mac build requires Xcode Command Line Tools. It creates a locally signed bundle for the current architecture.

| Command | Purpose |
| --- | --- |
| `npm run mac` | Build the standalone HTML and the desktop bundle under `release/` |
| `npm run dev` | Run the frontend with live reload |
| `npm run build` | Generate the static site and a self-contained `dist/dheethcode.html` |
| `node scripts/verify-bank.mjs` | Verify every reference solution against its entire local suite using Python 3 |
| `node scripts/calibrate-work.mjs` | Rebuild per-case budgets with Python 3.13 after changing references, accepted alternatives, or fixtures |
| `npm test` | Check the question bank, Python grading, dashboard and responsive workspace with installed Google Chrome |
| `npm run test:mobile` | Build the site and test phone-sized submission and persistence in Chrome and WebKit, including automated accessibility checks. Install WebKit once with `npx playwright-core install webkit`. |
| `node scripts/benchmark-desktop.mjs` | Measure fresh-process dashboard launch and submission latency on this Mac |
| `npm run test:desktop` | Test the packaged Mac app offline, including quit and relaunch |
| `npm run record` | Record the packaged app's end-to-end test to `release/recordings/python-practice-walkthrough.mp4` |

The recording uses a temporary profile. To regenerate it, install ffmpeg and run `npx playwright-core install ffmpeg` once. The development server is only needed for editing the frontend.

## Project layout

| Folder | Contents |
| --- | --- |
| `src/main.js` | App entry. Connects the library to the workspace. |
| `src/workspace/` | Practice workspace. Problem view, testcases, results, Run/Submit flow, progress storage, splitters, clock. |
| `src/library/` | Problem List, Plan, and Profile pages. |
| `src/editor/` | CodeMirror Python editor and Vim mode. |
| `src/judge/` | Pyodide worker, runner, input validation, and the Python judge harness. |
| `src/chat/` | Dheeth chat panel. |
| `src/shared/` | DOM, storage, icon, and popup helpers used across features. `storage.js` saves to the desktop SQLite file or, on the web, to localStorage. |
| `src/styles/` | Global theme and layout styles. |
| `src/problems.js`, `src/bank/` | Question bank and generated test cases. |
| `scripts/` | Tests, bank tooling, and packaging. |
| `desktop/` | Electron shell. `store.cjs` owns the SQLite practice data and `preload.cjs` exposes it to the page. |
