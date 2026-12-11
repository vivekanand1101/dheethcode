import catalog from './bank/catalog.json' with { type: 'json' };
import published from './bank/public.json' with { type: 'json' };
import statements from './bank/statements.json' with { type: 'json' };
import { bankStressCases } from './bank/stress.js';
import { appendGenerated } from './bank/generated.js';
import journalCases from './bank/journal-cases.json' with { type: 'json' };
import edges from './bank/edges.json' with { type: 'json' };
import { dailyTemperatures } from './bank/daily-temperatures.js';
import { inputReadLimit } from './bank/search-budget.js';

const maxLength = 10_000;
const largePairInput = Array.from({ length: maxLength }, (_, i) => 2 * i + 1);
largePairInput[maxLength - 2] = -2;
largePairInput[maxLength - 1] = 2;
const evenNumbers = Array.from({ length: maxLength }, (_, i) => 2 * i - 10_000);

const originals = [
  {
    id: "two-sum",
    number: 1,
    title: "Two Sum",
    difficulty: "Easy",
    category: "Arrays",
    description: "Given an integer list nums and an integer target, return the indices of two different elements whose values add up to target. Exactly one pair exists, and you may return its indices in either order.",
    constraints: [
      "2 ≤ len(nums) ≤ 10,000",
      "Each value and the target are between −1,000,000,000 and 1,000,000,000.",
      "Exactly one pair of distinct indices satisfies the target.",
    ],
    method: "twoSum",
    params: ["nums", "target"],
    starter: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        pass
`,
    checker: "twoSum",
    hint: "Scan the list once and keep a dictionary mapping each earlier value to its index.",
    solution: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, value in enumerate(nums):
            needed = target - value
            if needed in seen:
                return [seen[needed], i]
            seen[value] = i
`,
    explanations: [
      "The values at indices 0 and 1 are 2 and 7, which add up to 9.",
      "The values 2 and 4 occupy indices 1 and 2 and add up to 6.",
      "The two occurrences of 3 have distinct indices and together sum to 6.",
    ],
    examples: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { input: [[3, 2, 4], 6], expected: [1, 2] },
      { input: [[3, 3], 6], expected: [0, 1] },
    ],
    tests: [
      { input: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { input: [[-9, -1, -2, -7], -11], expected: [0, 2] },
      { input: [[6, -3, 8, 11], 5], expected: [1, 2] },
      { input: [[4, 1, 4, 6, 11], 17], expected: [3, 4] },
      { input: [[1000000000, 1, -1000000000], 0], expected: [0, 2] },
      { input: [[-3, -3], -6], expected: [0, 1] },
      { input: [[0, 0], 0], expected: [0, 1] },
      { input: [[5, -2], 3], expected: [0, 1] },
      { input: [[4, 7, 1], 8], expected: [1, 2] },
      { input: [[18, 4, -6, 5, 0], -6], expected: [2, 4] },
      { input: [[7, 7, 7, -4, 6], 2], expected: [3, 4] },
      { input: [[-5, 2, 9, 7, 4], -1], expected: [0, 4] },
      { input: [[999999999, -1, 1], 1000000000], expected: [0, 2] },
      { input: [[-999999999, 1, -1], -1000000000], expected: [0, 2] },
      { input: [largePairInput, 0], expected: [maxLength - 2, maxLength - 1], timeLimitMs: 1000 },
    ],
  },
  {
    id: "valid-parentheses",
    number: 20,
    title: "Valid Parentheses",
    difficulty: "Easy",
    category: "Stacks",
    description: "Given a string s containing only brackets, return True if every opening bracket is closed by a bracket of the same type, in the correct nesting order. Every closing bracket must match an earlier opening bracket.",
    constraints: [
      "1 ≤ len(s) ≤ 10,000",
      "Each character is one of (, ), [, ], {, or }.",
    ],
    method: "isValid",
    params: ["s"],
    starter: `class Solution:
    def isValid(self, s: str) -> bool:
        pass
`,
    checker: "equal",
    hint: "Push each opening bracket onto a stack.",
    solution: `class Solution:
    def isValid(self, s: str) -> bool:
        opening_for = {")": "(", "]": "[", "}": "{"}
        stack = []
        for bracket in s:
            if bracket in opening_for:
                if not stack or stack.pop() != opening_for[bracket]:
                    return False
            else:
                stack.append(bracket)
        return not stack
`,
    explanations: [
      "The inner square brackets close before the outer parentheses.",
      "Each pair closes before the next pair begins.",
      "The closing square bracket cannot close an opening parenthesis.",
    ],
    examples: [
      { input: ["([])"], expected: true },
      { input: ["()[]{}"], expected: true },
      { input: ["(]"], expected: false },
    ],
    tests: [
      { input: ["]"], expected: false },
      { input: ["("], expected: false },
      { input: ["([)]"], expected: false },
      { input: [")("], expected: false },
      { input: ["({}"], expected: false },
      { input: ["[({})]()"], expected: true },
      { input: ["[{}]]"], expected: false },
      ...["()", "[]", "{}", "{{[()]}}", "([]{})[()]"].map(s => ({ input: [s], expected: true })),
      ...[")", "}", "][", "{]", "[)", "[(])", "{[}]", "((()))(", "[(())]]"].map(s => ({ input: [s], expected: false })),
      { input: ["(".repeat(5_000) + ")".repeat(5_000)], expected: true },
      { input: ["[]".repeat(5_000)], expected: true },
      { input: ["(".repeat(5_000) + ")".repeat(4_999) + "]"], expected: false },
      { input: ["{".repeat(10_000)], expected: false },
    ],
  },
  {
    id: "binary-search",
    number: 704,
    title: "Binary Search",
    difficulty: "Easy",
    category: "Binary Search",
    description: "Given a sorted list of distinct integers nums and an integer target, return the zero-based index of target. Return -1 if target is missing. Use an algorithm that takes O(log n) time.",
    constraints: [
      "1 ≤ len(nums) ≤ 10,000",
      "Values in nums are distinct and in strictly increasing order.",
      "Each value and the target are between −10,000 and 10,000.",
    ],
    method: "search",
    params: ["nums", "target"],
    starter: `class Solution:
    def search(self, nums: list[int], target: int) -> int:
        pass
`,
    checker: "equal",
    hint: "Keep an inclusive interval of indices where the target could be.",
    solution: `class Solution:
    def search(self, nums: list[int], target: int) -> int:
        left, right = 0, len(nums) - 1
        while left <= right:
            mid = (left + right) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                left = mid + 1
            else:
                right = mid - 1
        return -1
`,
    explanations: [
      "Counting from zero, 9 appears at index 4.",
      "The target 2 falls between 0 and 4 and does not appear in the list.",
    ],
    examples: [
      { input: [[-8, -3, 0, 4, 9, 12], 9], expected: 4 },
      { input: [[-8, -3, 0, 4, 9, 12], 2], expected: -1 },
    ],
    tests: [
      { input: [[7], 7], expected: 0 },
      { input: [[7], 8], expected: -1 },
      { input: [[-10000, -2, 1, 10000], -10000], expected: 0 },
      { input: [[-10000, -2, 1, 10000], 10000], expected: 3 },
      { input: [[-6, -4, 0], -9], expected: -1 },
      { input: [[-6, -4, 0], 1], expected: -1 },
      { input: [[-9, -6, -2, 3, 4], -2], expected: 2 },
      { input: [[0, 3], 0], expected: 0 },
      { input: [[0, 3], 3], expected: 1 },
      { input: [[0, 3], 1], expected: -1 },
      { input: [[-4, -1, 1, 6], 1], expected: 2 },
      { input: [[-4, -1, 1, 6], 0], expected: -1 },
      ...[-10_000, 0, 9_998, 9_999, 10_000].map(target => ({
        input: [evenNumbers, target], expected: evenNumbers.indexOf(target),
        inputReadLimit: inputReadLimit(evenNumbers.length),
      })),
    ],
  },
  dailyTemperatures,
];

const originalsByNumber = new Map(originals.map(item => [item.number, item]));
const journalNumbers = new Set(catalog.map(item => item.number));

// Keep the original examples and persisted problem IDs while grading new cases.
function includeJournal(original, journal) {
  const official = published[original.number];
  const priorInputs = new Set(original.examples.map(item => JSON.stringify(item.input)));
  const extra = official.examples.filter(item => !priorInputs.has(JSON.stringify(item.input)));
  return {
    id: original.id, number: original.number, title: original.title,
    difficulty: original.difficulty, category: original.category,
    description: original.description, constraints: original.constraints,
    starter: original.starter, method: original.method, params: original.params,
    checker: original.checker, hint: original.hint, solution: journal.solution,
    examples: original.examples, explanations: original.explanations,
    publishedExamples: official.examples,
    provenance: journal.provenance,
    get tests() {
      return appendGenerated(original.number, original.examples, [...original.tests, ...extra, ...(journalCases[original.number] ?? []), ...edges[original.number], ...bankStressCases(original.number)]);
    },
  };
}

export const problems = [
  ...catalog.map(item => {
    const original = originalsByNumber.get(item.number);
    if (original) return includeJournal(original, item);
    const official = published[item.number];
    return {
      ...item, ...official,
      category: item.category === 'Stacks & Queues' ? 'Stacks' : item.category,
      description: statements[item.number] ?? item.description,
      get tests() {
        return appendGenerated(item.number, official?.examples ?? item.examples, [...item.tests, ...(journalCases[item.number] ?? []), ...edges[item.number], ...bankStressCases(item.number)]);
      },
    };
  }),
  ...originals.filter(item => !journalNumbers.has(item.number)).map(item => ({
    ...item, get tests() { return appendGenerated(item.number, item.examples, item.tests); },
  })),
];
