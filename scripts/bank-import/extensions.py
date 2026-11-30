"""Local, deterministic exercises for the five supplemental journal entries."""

EXTENSIONS = {
    'epi-advance-by-offsets': {
        'number': 'EPI-advance', 'label': 'Advance by Offsets (EPI)', 'title': 'Advance by Offsets',
        'category': 'Arrays', 'difficulty': 'Easy',
        'description': 'You start at index 0. Each offset gives the maximum number of positions you may advance from that index. Return whether you can reach the last index.',
        'constraints': ['1 ≤ len(offsets) ≤ 100,000', 'Each offset is an integer between 0 and 100,000.'],
        'hint': 'Track the farthest index reachable from the prefix you have scanned.',
        'examples': [([[2, 0, 1]], True), ([[1, 0, 2]], False)],
        'tests': [([[0]], True), ([[0, 1]], False), ([[1, 1, 0]], True), ([[5, 0, 0]], True)],
        'solution': '''class Solution:
    def canReachEnd(self, offsets: list[int]) -> bool:
        farthest = 0
        for i, step in enumerate(offsets):
            if i > farthest:
                return False
            farthest = max(farthest, i + step)
        return True
''',
    },
    'epi-alternating-array': {
        'number': 'EPI-alternating', 'label': 'Alternating Array (EPI)', 'title': 'Alternating Array',
        'category': 'Arrays', 'difficulty': 'Easy',
        'description': 'Return a permutation of nums satisfying a[0] ≤ a[1] ≥ a[2] ≤ a[3], continuing the same alternating pattern. Equal neighbors are allowed.',
        'constraints': ['1 ≤ len(nums) ≤ 100,000', 'Every element is an integer.'],
        'hint': 'Scan adjacent pairs and swap the pair when it violates its local comparison.',
        'examples': [([[3, 2, 1]], [2, 3, 1]), ([[4, 4]], [4, 4])],
        'tests': [([[1]], [1]), ([[-2, -1, 0, 1]], [-2, 0, -1, 1]), ([[6, 4, 2, 0]], [4, 6, 0, 2])],
        'solution': '''class Solution:
    def rearrange(self, nums: list[int]) -> list[int]:
        for i in range(1, len(nums)):
            if (i % 2 == 1 and nums[i] < nums[i - 1]) or (i % 2 == 0 and nums[i] > nums[i - 1]):
                nums[i], nums[i - 1] = nums[i - 1], nums[i]
        return nums
''',
    },
    'epi-int-as-array-multiply': {
        'number': 'EPI-multiply', 'label': 'Int as Array Multiply (EPI)', 'title': 'Multiply Integers Represented as Arrays',
        'category': 'Arrays', 'difficulty': 'Medium',
        'description': 'Multiply two integers represented by most-significant-first decimal digits. Only the leading digit can be negative. Return canonical product digits, using [0] for zero. Perform digit arithmetic without converting either entire input to an integer.',
        'constraints': ['Each array contains 1 to 200 digits.', 'Nonzero inputs have no leading zero.'],
        'hint': 'Accumulate each digit product in its place-value column, then propagate carries.',
        'examples': [([[-1, 2], [3, 4]], [-4, 0, 8]), ([[0], [-9]], [0])],
        'tests': [([[-9], [-9]], [8, 1]), ([[9, 9], [9, 9]], [9, 8, 0, 1]), ([[1, 0], [1, 0]], [1, 0, 0])],
        'solution': '''class Solution:
    def multiply(self, num1: list[int], num2: list[int]) -> list[int]:
        product = [0] * (len(num1) + len(num2))
        for i, left in enumerate(num1):
            for j, right in enumerate(num2):
                product[i + j + 1] += abs(left) * abs(right)
        for i in range(len(product) - 1, 0, -1):
            carry, product[i] = divmod(product[i], 10)
            product[i - 1] += carry
        first = next((i for i, digit in enumerate(product) if digit), len(product) - 1)
        product = product[first:]
        if (num1[0] < 0) != (num2[0] < 0):
            product[0] = -product[0]
        return product
''',
    },
    'matrix-chain-multiplication': {
        'number': 'GFG-mcm', 'label': 'Matrix Chain Multiplication', 'title': 'Matrix Chain Multiplication',
        'category': 'Dynamic Programming', 'difficulty': 'Hard',
        'description': 'A sequence of matrices has dimensions arr[i] by arr[i+1]. Return the minimum number of scalar multiplications needed to compute their product. Choose the grouping while preserving the matrix order.',
        'constraints': ['2 ≤ len(arr) ≤ 100', 'Every dimension is a positive integer.'],
        'hint': 'For each contiguous chain, try every position for its final multiplication.',
        'examples': [([[10, 30, 5, 60]], 4500), ([[3, 4]], 0)],
        'tests': [([[4, 7, 3]], 84), ([[1, 1, 1, 1]], 2), ([[40, 20, 30, 10, 30]], 26000)],
    },
    'weighted-reservoir-sampling': {
        'number': 'Journal-reservoir', 'label': 'Reservoir Sampling for k / weighted stream', 'title': 'Weighted Reservoir Sampling',
        'category': 'Random Sampling', 'difficulty': 'Medium',
        'description': 'Process a stream of distinct integer values in order. Item i has positive weight weights[i] and a supplied uniform draw draws[i]. Assign it the priority log(draws[i]) / weights[i]. Keep the k items with the largest priorities, breaking ties in favor of the earlier item. Return the selected values in original order. The supplied draws make each run reproducible.',
        'constraints': ['1 ≤ len(values) = len(weights) = len(draws) ≤ 100,000', '0 ≤ k ≤ len(values)', 'Each weight is positive and each draw is strictly between 0 and 1.'],
        'hint': 'A min-heap of the selected priorities gives the admission threshold for the next item.',
        'examples': [([[3, 4, 5], [1, 1, 1], 2, [0.2, 0.8, 0.6]], [4, 5]), ([[7, 8], [4, 1], 1, [0.5, 0.5]], [7])],
        'tests': [([[1], [1], 0, [0.3]], []), ([[2, 1], [1, 1], 1, [0.4, 0.4]], [2]), ([[9, 8, 7], [1, 2, 3], 3, [0.8, 0.3, 0.2]], [9, 8, 7])],
        'solution': '''import heapq
import math

class Solution:
    def sampleReservoir(self, values: list[int], weights: list[float], k: int, draws: list[float]) -> list[int]:
        selected = []
        for i, (value, weight, draw) in enumerate(zip(values, weights, draws)):
            item = (math.log(draw) / weight, -i, value)
            if len(selected) < k:
                heapq.heappush(selected, item)
            elif k and item > selected[0]:
                heapq.heapreplace(selected, item)
        return [value for _, _, value in sorted(selected, key=lambda item: -item[1])]
''',
    },
}
