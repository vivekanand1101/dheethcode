// Accepted implementations with different control flow, preprocessing or per-call costs.
// Calibration measures these on the same fixtures as the primary reference.
import { complexitySubmissions } from './complexity-submissions.mjs';

const sortedTwoSum = complexitySubmissions.find(entry => entry.number === 1).alternative;

export default {
  // Quadratic DP is a standard answer at the LIS input bound.
  300: [`class Solution:
    def lengthOfLIS(self, nums):
        lengths = [1] * len(nums)
        for i in range(len(nums)):
            for j in range(i):
                if nums[j] < nums[i]:
                    lengths[i] = max(lengths[i], lengths[j] + 1)
        return max(lengths)`],
  1: [sortedTwoSum],
  1130: [
    `from functools import cache

class Solution:
    def mctFromLeafValues(self, arr):
        n = len(arr)
        largest = [[0] * n for _ in range(n)]
        for left in range(n):
            value = arr[left]
            for right in range(left, n):
                value = max(value, arr[right])
                largest[left][right] = value

        @cache
        def cost(left, right):
            if left == right:
                return 0
            return min(
                cost(left, split) + cost(split + 1, right)
                + largest[left][split] * largest[split + 1][right]
                for split in range(left, right)
            )

        return cost(0, n - 1)`,
    `class Solution:
    def mctFromLeafValues(self, arr):
        stack = [float("inf")]
        cost = 0
        for leaf in arr:
            while stack[-1] <= leaf:
                middle = stack.pop()
                cost += middle * min(stack[-1], leaf)
            stack.append(leaf)
        while len(stack) > 2:
            cost += stack.pop() * stack[-1]
        return cost`,
  ],
  877: [
    `from functools import cache

class Solution:
    def stoneGame(self, piles):
        @cache
        def advantage(left, right):
            if left == right:
                return piles[left]
            return max(piles[left] - advantage(left + 1, right),
                       piles[right] - advantage(left, right - 1))

        return advantage(0, len(piles) - 1) > 0`,
    `class Solution:
    def stoneGame(self, piles):
        # An even number of piles lets the opener claim either index parity.
        # Their odd total guarantees that one parity contains more stones.
        return True`,
  ],
  1155: [
    `class Solution:
    def numRollsToTarget(self, n, k, target):
        previous = [0] * (target + 1)
        previous[0] = 1
        for _ in range(n):
            current = [0] * (target + 1)
            for total in range(1, target + 1):
                current[total] = sum(previous[total - face]
                                     for face in range(1, min(k, total) + 1)) % 1_000_000_007
            previous = current
        return previous[target]`,
  ],
  382: [
    `import random

class Solution:
    def __init__(self, head):
        self.values = []
        while head is not None:
            self.values.append(head.val)
            head = head.next

    def getRandom(self):
        return random.choice(self.values)`,
  ],
  398: [
    `import random

class Solution:
    def __init__(self, nums):
        self.values = nums

    def pick(self, target):
        seen = 0
        chosen = None
        for index, value in enumerate(self.values):
            if value == target:
                seen += 1
                if random.randrange(seen) == 0:
                    chosen = index
        return chosen`,
  ],
  355: [
    `from collections import defaultdict
from heapq import heapify, heappop, heappush

class Twitter:
    def __init__(self):
        self.posts = defaultdict(list)
        self.follows = defaultdict(set)
        self.clock = 0

    def postTweet(self, userId, tweetId):
        self.clock += 1
        self.posts[userId].append((self.clock, tweetId))

    def follow(self, followerId, followeeId):
        self.follows[followerId].add(followeeId)

    def unfollow(self, followerId, followeeId):
        self.follows[followerId].discard(followeeId)

    def getNewsFeed(self, userId):
        heap = []
        for author in self.follows[userId] | {userId}:
            timeline = self.posts[author]
            if timeline:
                index = len(timeline) - 1
                heap.append((-timeline[index][0], author, index))
        heapify(heap)
        result = []
        while heap and len(result) < 10:
            _, author, index = heappop(heap)
            timeline = self.posts[author]
            result.append(timeline[index][1])
            if index:
                heappush(heap, (-timeline[index - 1][0], author, index - 1))
        return result`,
    `from collections import defaultdict

class Twitter:
    def __init__(self):
        self.timeline = []
        self.follows = defaultdict(set)

    def postTweet(self, userId, tweetId):
        self.timeline.append((userId, tweetId))

    def follow(self, followerId, followeeId):
        self.follows[followerId].add(followeeId)

    def unfollow(self, followerId, followeeId):
        self.follows[followerId].discard(followeeId)

    def getNewsFeed(self, userId):
        followed = self.follows[userId]
        feed = []
        for author, tweet in reversed(self.timeline):
            if author == userId or author in followed:
                feed.append(tweet)
                if len(feed) == 10:
                    break
        return feed`,
  ],
};
