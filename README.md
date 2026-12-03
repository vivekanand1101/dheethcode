# dheethcode

Open **dheethcode.app** on your Mac to practice Python 3 offline. The app opens to the Problem List. Pick a question, write a solution, and click **Submit** or press ⌘ Shift Enter to grade it against the full suite. Add or edit inputs in **Testcase** to check personal cases in the same submission.

Open **Profile** in the top navigation to see your accepted-submission heatmap, solved count, submissions, and current streak. Drafts, personal cases, submission source, and progress persist in the app's local profile. No account is required. The judge runs real Python in a separate worker. Cases have a three-second wall-clock limit by default. The 10,000-element late-pair Two Sum case uses one second. Three large cases allow ten seconds to accommodate slower devices. They cover Maximum XOR (85,000 values), Valid Arrangement (100,000 edges), and Count of Smaller Numbers After Self (100,000 values).

Enable **Vim** in the editor toolbar for modal editing. Open the clock in the problem toolbar to start a stopwatch or set a countdown. Your Vim preference and clock state are saved locally.

The interface uses JavaScript, HTML, CSS, and CodeMirror inside an Electron Mac app. Pyodide runs Python submissions in a Web Worker.

To open the site on a phone connected to your Mac’s Wi-Fi, run `npm run build` and then `npm run preview -- --host 0.0.0.0` on the Mac. Open the printed **Network** address on your phone. Keep the preview process running while using that address.

On a phone, use **Problem**, **Code**, and **Tests** to switch workspace panels. Submit opens the result automatically. In the editor, Escape followed by Tab moves focus back to the surrounding controls. The browser keeps drafts and progress on the device and origin where you practice.

## Question bank

The desktop and web builds can include a private offline copy of each question. Put the saved record for a question in `.local/statements/<problem-number>.json` before building. Each record has a title and a tree of text and formatting elements. The reader loads it when you open the question, including its examples, explanations, diagrams, constraints, and follow-ups. With no saved copy, it displays the bundled practice description. Git ignores the private records.

The library contains 446 Python 3 questions and 24,833 Submit fixtures. The 445 journal exercises appear in order of first recorded practice, followed by an extra Two Sum exercise. In the Problem List, select any number of topics, difficulties, and statuses, or search by title or problem number. Click **Submit** to apply the filters. The list matches any selection within a group and requires a match in every selected group. A problem is marked Solved once you submit an accepted solution.

The numbered bank includes 1,038 published examples. **Submit** checks the original examples, your additional inputs, generated edge cases, journal regressions and applicable size limits. Tree and list exercises expose Python node objects to your code. Design exercises take a sequence of operations and argument lists. Problems with several valid answers have problem-specific judges, and randomized exercises include a reproducible sampling check on submission.

Each question lists an approach and its time complexity below **Constraints**. Open **Approach and analysis** for the algorithm, input variables, and qualifications such as output size, amortized costs and optional follow-ups.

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
