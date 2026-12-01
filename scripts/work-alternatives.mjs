// Runnable alternatives used to calibrate hidden work limits for different accepted approaches.
export default {
  215: [`class Solution:
    def findKthLargest(self, nums, k):
        from heapq import heapify, heapreplace
        top = nums[:k]
        heapify(top)
        for i in range(k, len(nums)):
            if nums[i] > top[0]:
                heapreplace(top, nums[i])
        return top[0]
`],
  973: [`class Solution:
    def kClosest(self, points, k):
        from heapq import heappush, heapreplace
        nearest = []
        for index, (x, y) in enumerate(points):
            distance = x * x + y * y
            if len(nearest) < k:
                heappush(nearest, (-distance, index))
            elif distance < -nearest[0][0]:
                heapreplace(nearest, (-distance, index))
        return [points[index] for _, index in nearest]
`],
  324: [`class Solution:
    def wiggleSort(self, nums):
        ordered = sorted(nums)
        middle = (len(nums) + 1) // 2
        nums[::2] = ordered[:middle][::-1]
        nums[1::2] = ordered[middle:][::-1]
`],
  5: [`class Solution:
    def longestPalindrome(self, s):
        start = 0
        length = 0
        for center in range(len(s)):
            for right in (center, center + 1):
                left = center
                while left >= 0 and right < len(s) and s[left] == s[right]:
                    left -= 1
                    right += 1
                if right - left - 1 > length:
                    start = left + 1
                    length = right - left - 1
        return s[start:start + length]
`],
  647: [`class Solution:
    def countSubstrings(self, s):
        total = 0
        for center in range(len(s)):
            for right in (center, center + 1):
                left = center
                while left >= 0 and right < len(s) and s[left] == s[right]:
                    total += 1
                    left -= 1
                    right += 1
        return total
`],
  480: [`class Solution:
    def medianSlidingWindow(self, nums, k):
        values = sorted(set(nums))
        rank = {value: i + 1 for i, value in enumerate(values)}
        counts = [0] * (len(values) + 1)

        def update(value, delta):
            i = rank[value]
            while i < len(counts):
                counts[i] += delta
                i += i & -i

        def nth(position):
            # Fenwick binary lifting locates a one-based rank in the window.
            i = 0
            step = 1 << (len(values).bit_length() - 1)
            while step:
                candidate = i + step
                if candidate < len(counts) and counts[candidate] < position:
                    i = candidate
                    position -= counts[i]
                step >>= 1
            return values[i]

        medians = []
        for i, value in enumerate(nums):
            update(value, 1)
            if i >= k:
                update(nums[i - k], -1)
            if i >= k - 1:
                low = nth((k + 1) // 2)
                if k % 2:
                    medians.append(low)
                else:
                    medians.append((low + nth(k // 2 + 1)) / 2)
        return medians
`],
  378: [`class Solution:
    def kthSmallest(self, matrix, k):
        n = len(matrix)
        low = matrix[0][0]
        high = matrix[-1][-1]
        while low < high:
            middle = (low + high) // 2
            count = 0
            col = n - 1
            for row in matrix:
                while col >= 0 and row[col] > middle:
                    col -= 1
                count += col + 1
            if count < k:
                low = middle + 1
            else:
                high = middle
        return low
`],
  743: [`class Solution:
    def networkDelayTime(self, times, n, k):
        edges = [[] for _ in range(n)]
        for u, v, weight in times:
            edges[u - 1].append((v - 1, weight))
        distance = [float('inf')] * n
        distance[k - 1] = 0
        used = [False] * n
        for _ in range(n):
            nearest = -1
            for i in range(n):
                if not used[i] and (nearest == -1 or distance[i] < distance[nearest]):
                    nearest = i
            if distance[nearest] == float('inf'):
                return -1
            used[nearest] = True
            for other, delay in edges[nearest]:
                distance[other] = min(distance[other], distance[nearest] + delay)
        return max(distance)
`],
  1368: [`class Solution:
    def minCost(self, grid):
        from heapq import heappop, heappush
        rows, cols = len(grid), len(grid[0])
        distances = [[float('inf')] * cols for _ in grid]
        distances[0][0] = 0
        queue = [(0, 0, 0)]
        moves = [(0, 1), (0, -1), (1, 0), (-1, 0)]
        while queue:
            cost, r, c = heappop(queue)
            if cost != distances[r][c]:
                continue
            if (r, c) == (rows - 1, cols - 1):
                return cost
            for direction, (dr, dc) in enumerate(moves, 1):
                y, x = r + dr, c + dc
                if 0 <= y < rows and 0 <= x < cols:
                    next_cost = cost + (grid[r][c] != direction)
                    if next_cost < distances[y][x]:
                        distances[y][x] = next_cost
                        heappush(queue, (next_cost, y, x))
`],
  2290: [`class Solution:
    def minimumObstacles(self, grid):
        from heapq import heappop, heappush
        rows, cols = len(grid), len(grid[0])
        distances = [[float('inf')] * cols for _ in grid]
        distances[0][0] = 0
        queue = [(0, 0, 0)]
        while queue:
            cost, r, c = heappop(queue)
            if cost != distances[r][c]:
                continue
            if (r, c) == (rows - 1, cols - 1):
                return cost
            for y, x in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= y < rows and 0 <= x < cols:
                    next_cost = cost + grid[y][x]
                    if next_cost < distances[y][x]:
                        distances[y][x] = next_cost
                        heappush(queue, (next_cost, y, x))
`],
};
