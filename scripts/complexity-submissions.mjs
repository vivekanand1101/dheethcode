// Each submission solves its small inputs correctly, but repeats work on overlapping ranges.
export const complexitySubmissions = [
  {
    number: 1, algorithm: 'pair enumeration', length: 10_000,
    alternative: `class Solution:
    def twoSum(self, nums, target):
        ordered = sorted((value, i) for i, value in enumerate(nums))
        left, right = 0, len(ordered) - 1
        while left < right:
            total = ordered[left][0] + ordered[right][0]
            if total == target:
                return [ordered[left][1], ordered[right][1]]
            if total < target:
                left += 1
            else:
                right -= 1`,
    source: `class Solution:
    def twoSum(self, nums, target):
        for i, value in enumerate(nums):
            for j in range(i + 1, len(nums)):
                if value + nums[j] == target:
                    return [i, j]`,
  },
  {
    number: 76, algorithm: 'restart the covering window at every position', length: 100_000,
    label: 'One window satisfies all 35,000 repeated letters',
    source: `class Solution:
    def minWindow(self, s, t):
        best = None
        for left in range(len(s)):
            need = Counter(t)
            remaining = len(t)
            for right in range(left, len(s)):
                letter = s[right]
                if need[letter] > 0:
                    remaining -= 1
                need[letter] -= 1
                if remaining == 0:
                    if best is None or right - left + 1 < len(best):
                        best = s[left:right + 1]
                    break
        return best or ""`,
  },
  {
    number: 239, algorithm: 'rescan with max for each window', length: 100_000,
    label: '50,000 overlapping windows across a valley of tied values',
    source: `class Solution:
    def maxSlidingWindow(self, nums, k):
        return [max(nums[i:i + k]) for i in range(len(nums) - k + 1)]`,
  },
  {
    number: 480, algorithm: 'sort every window for its median', length: 100_000,
    label: '50,001 even windows combine both integer extremes',
    source: `class Solution:
    def medianSlidingWindow(self, nums, k):
        medians = []
        for i in range(len(nums) - k + 1):
            values = sorted(nums[i:i + k])
            medians.append((values[(k - 1) // 2] + values[k // 2]) / 2)
        return medians`,
  },
  {
    number: 739, algorithm: 'forward scan for each temperature', length: 100_000,
    source: `class Solution:
    def dailyTemperatures(self, temperatures):
        waits = [0] * len(temperatures)
        for i, value in enumerate(temperatures):
            for j in range(i + 1, len(temperatures)):
                if temperatures[j] > value:
                    waits[i] = j - i
                    break
        return waits`,
  },
  {
    number: 974, algorithm: 'enumerate subarray sums', length: 30_000,
    label: 'Every even interval qualifies with two opposite extremes',
    source: `class Solution:
    def subarraysDivByK(self, nums, k):
        count = 0
        for left in range(len(nums)):
            total = 0
            for right in range(left, len(nums)):
                total += nums[right]
                if total % k == 0:
                    count += 1
        return count`,
  },
];
