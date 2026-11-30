// Journal source: coding-prep-journal/solutions/stack_queue/19_0739_daily_temperatures.md
// The reference is the accepted Revision 3 variant, including its variable names.
let submitCases;

export const dailyTemperatures = {
  id: 'daily-temperatures',
  number: 739,
  title: 'Daily Temperatures',
  difficulty: 'Medium',
  category: 'Stacks',
  description: 'For each day in the integer list temperatures, find how many days pass before a strictly warmer day. Return those waiting times in the original order. Use 0 for every day with no warmer day ahead.',
  constraints: [
    '1 ≤ len(temperatures) ≤ 100,000',
    '30 ≤ temperatures[i] ≤ 100',
  ],
  method: 'dailyTemperatures',
  params: ['temperatures'],
  starter: `class Solution:
    def dailyTemperatures(self, temperatures: list[int]) -> list[int]:
        pass
`,
  checker: 'equal',
  hint: 'Keep the indices of days still waiting for a warmer temperature. Which of them can you resolve when a new day arrives?',
  solution: `class Solution:
    def dailyTemperatures(self, temperatures: list[int]) -> list[int]:
        L, N = len(temperatures), temperatures
        st = []
        o = [0] * L

        for i in range(L):
            while st and N[st[-1]] < N[i]:
                idx = st.pop()
                o[idx] = i - idx
            st.append(i)

        return o
`,
  explanations: [
    'The fourth day, at 71 degrees, waits two days for 72 degrees. The last two days have no warmer day ahead.',
    'Each of the first three days is followed immediately by a warmer day.',
    'The last day is the warmest. Each earlier day waits just one day.',
  ],
  // Published examples: 
  examples: [
    { label: 'Example · Mixed temperatures', input: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
    { label: 'Example · Increasing sequence', input: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
    { label: 'Example · Three rising days', input: [[30, 60, 90]], expected: [1, 1, 0] },
  ],
  get tests() {
    submitCases ??= makeSubmitCases();
    return submitCases;
  },
};

function makeSubmitCases() {
  const days = 100_000;
  const nonincreasing = Array.from({ length: days }, (_, i) => 100 - Math.floor(i * 71 / days));
  const lateHeat = Array(days).fill(30);
  lateHeat[days - 1] = 100;
  return [
    // Constructed from the journal observations. The journal describes behaviors
    // and a past bug, so these concrete inputs and outputs are original fixtures.
    // Equal days stay pending. One strictly warmer day resolves all three.
    { label: 'Journal · Equal days wait', input: [[65, 65, 65, 66]], expected: [3, 2, 1, 0] },
    // The revision bug compared the current temperature with a stored index.
    // On day 1, 30 exceeds index 0 but is colder than the value 80 at that index.
    { label: 'Journal · Compare the stored day’s temperature', input: [[80, 30, 60]], expected: [0, 1, 0] },
    // Multiple unresolved days need their individual index distances.
    { label: 'Journal · Resolve several earlier days', input: [[90, 80, 70, 95]], expected: [3, 2, 1, 0] },
    // A maximum-length nonincreasing sequence leaves every day unresolved.
    { label: 'Journal · Maximum unresolved stack', input: [nonincreasing], expected: Array(days).fill(0) },

    // Additional original fixtures covering input bounds, nearest matches,
    // repeated peaks, an equal endpoint, and the maximum possible wait.
    { label: 'Generated · Single coldest day', input: [[30]], expected: [0] },
    { label: 'Generated · Single hottest day', input: [[100]], expected: [0] },
    { label: 'Generated · Repeated peaks', input: [[30, 100, 30, 100]], expected: [1, 0, 1, 0] },
    { label: 'Generated · Equal after a dip', input: [[31, 30, 31]], expected: [0, 1, 0] },
    { label: 'Generated · Nearest warmer day', input: [[40, 50, 30, 60, 70]], expected: [1, 2, 1, 1, 0] },
    { label: 'Generated · Maximum wait', input: [lateHeat], expected: Array.from({ length: days }, (_, i) => days - i - 1) },
  ];
}
