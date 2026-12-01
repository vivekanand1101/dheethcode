"""Original Python references for questions without a matching journal implementation."""

class Solution:
    def canReach(self, arr: list[int], start: int) -> bool:
        pending = [start]
        seen = {start}
        while pending:
            i = pending.pop()
            if arr[i] == 0:
                return True
            for j in (i - arr[i], i + arr[i]):
                if 0 <= j < len(arr) and j not in seen:
                    seen.add(j)
                    pending.append(j)
        return False

    def kthGrammar(self, n: int, k: int) -> int:
        return (k - 1).bit_count() % 2

    def isCompleteTree(self, root) -> bool:
        from collections import deque
        queue = deque([root])
        gap = False
        while queue:
            node = queue.popleft()
            if node is None:
                gap = True
            elif gap:
                return False
            else:
                queue.extend((node.left, node.right))
        return True

    def widthOfBinaryTree(self, root) -> int:
        layer = [(root, 0)] if root else []
        width = 0
        while layer:
            offset = layer[0][1]
            width = max(width, layer[-1][1] - offset + 1)
            children = []
            for node, pos in layer:
                if node.left:
                    children.append((node.left, 2 * (pos - offset)))
                if node.right:
                    children.append((node.right, 2 * (pos - offset) + 1))
            layer = children
        return width

    def containsCycle(self, grid: list[list[str]]) -> bool:
        rows, cols = len(grid), len(grid[0])
        seen = set()
        for row in range(rows):
            for col in range(cols):
                if (row, col) in seen:
                    continue
                seen.add((row, col))
                stack = [(row, col, -1, -1)]
                while stack:
                    r, c, pr, pc = stack.pop()
                    for nr, nc in ((r+1,c), (r-1,c), (r,c+1), (r,c-1)):
                        if not (0 <= nr < rows and 0 <= nc < cols):
                            continue
                        if (nr,nc) == (pr,pc) or grid[nr][nc] != grid[r][c]:
                            continue
                        if (nr,nc) in seen:
                            return True
                        seen.add((nr,nc))
                        stack.append((nr,nc,r,c))
        return False

    def shortestBridge(self, grid: list[list[int]]) -> int:
        n = len(grid)
        def neighbors(r, c):
            for x, y in ((r+1,c), (r-1,c), (r,c+1), (r,c-1)):
                if 0 <= x < n and 0 <= y < n:
                    yield x, y
        start = next((r, c) for r in range(n) for c in range(n) if grid[r][c])
        seen = {start}
        stack = [start]
        while stack:
            for point in neighbors(*stack.pop()):
                if point not in seen and grid[point[0]][point[1]]:
                    seen.add(point)
                    stack.append(point)
        frontier = list(seen)
        distance = 0
        while frontier:
            next_layer = []
            for point in frontier:
                for neighbor in neighbors(*point):
                    if neighbor in seen:
                        continue
                    if grid[neighbor[0]][neighbor[1]]:
                        return distance
                    seen.add(neighbor)
                    next_layer.append(neighbor)
            frontier = next_layer
            distance += 1

    def averageOfLevels(self, root) -> list[float]:
        averages = []
        level = [root] if root else []
        while level:
            averages.append(sum(node.val for node in level) / len(level))
            level = [child for node in level for child in (node.left, node.right) if child]
        return averages

    def openLock(self, deadends: list[str], target: str) -> int:
        seen = set(deadends)
        if '0000' in seen:
            return -1
        seen.add('0000')
        layer = ['0000']
        turns = 0
        while layer:
            next_layer = []
            for state in layer:
                if state == target:
                    return turns
                for i, digit in enumerate(state):
                    for delta in (-1, 1):
                        neighbor = state[:i] + str((int(digit) + delta) % 10) + state[i+1:]
                        if neighbor not in seen:
                            seen.add(neighbor)
                            next_layer.append(neighbor)
            layer = next_layer
            turns += 1
        return -1

    def shortestPathBinaryMatrix(self, grid: list[list[int]]) -> int:
        n = len(grid)
        if grid[0][0] or grid[-1][-1]:
            return -1
        layer = [(0, 0)]
        grid[0][0] = 1
        length = 1
        while layer:
            next_layer = []
            for r, c in layer:
                if r == c == n-1:
                    return length
                for nr in range(max(0,r-1), min(n,r+2)):
                    for nc in range(max(0,c-1), min(n,c+2)):
                        if grid[nr][nc] == 0:
                            grid[nr][nc] = 1
                            next_layer.append((nr,nc))
            layer = next_layer
            length += 1
        return -1

    def swimInWater(self, grid: list[list[int]]) -> int:
        import heapq
        n = len(grid)
        pending = [(grid[0][0], 0, 0)]
        seen = {(0,0)}
        while pending:
            cost, r, c = heapq.heappop(pending)
            if r == c == n-1:
                return cost
            for nr, nc in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):
                if 0 <= nr < n and 0 <= nc < n and (nr,nc) not in seen:
                    seen.add((nr,nc))
                    heapq.heappush(pending, (max(cost, grid[nr][nc]), nr, nc))

    def accountsMerge(self, accounts: list[list[str]]) -> list[list[str]]:
        from collections import defaultdict
        owners = defaultdict(list)
        for i, account in enumerate(accounts):
            for email in account[1:]:
                owners[email].append(i)
        seen = set()
        result = []
        for i, account in enumerate(accounts):
            if i in seen:
                continue
            pending = [i]
            seen.add(i)
            emails = set()
            while pending:
                for email in accounts[pending.pop()][1:]:
                    if email in emails:
                        continue
                    emails.add(email)
                    for j in owners[email]:
                        if j not in seen:
                            seen.add(j)
                            pending.append(j)
            result.append([account[0], *sorted(emails)])
        return result

    def removeStones(self, stones: list[list[int]]) -> int:
        parent = {}
        def find(node):
            parent.setdefault(node, node)
            while node != parent[node]:
                parent[node] = parent[parent[node]]
                node = parent[node]
            return node
        for r, c in stones:
            parent[find(('r',r))] = find(('c',c))
        return len(stones) - len({find(node) for node in parent})

    def makeConnected(self, n: int, connections: list[list[int]]) -> int:
        if len(connections) < n-1:
            return -1
        parents = list(range(n))
        groups = n
        def find(i):
            while parents[i] != i:
                parents[i] = parents[parents[i]]
                i = parents[i]
            return i
        for a, b in connections:
            a, b = find(a), find(b)
            if a != b:
                parents[a] = b
                groups -= 1
        return groups - 1

    def criticalConnections(self, n: int, connections: list[list[int]]) -> list[list[int]]:
        neighbors = [[] for _ in range(n)]
        for a, b in connections:
            neighbors[a].append(b)
            neighbors[b].append(a)
        time = 0
        visit = [-1] * n
        low = [0] * n
        bridges = []
        for start in range(n):
            if visit[start] != -1:
                continue
            visit[start] = low[start] = time
            time += 1
            stack = [(start, -1, iter(neighbors[start]))]
            while stack:
                v, parent, edges = stack[-1]
                child = next(edges, None)
                if child is None:
                    stack.pop()
                    if parent != -1:
                        if low[v] > visit[parent]:
                            bridges.append([parent,v])
                        low[parent] = min(low[parent], low[v])
                elif visit[child] == -1:
                    visit[child] = low[child] = time
                    time += 1
                    stack.append((child,v,iter(neighbors[child])))
                elif child != parent:
                    low[v] = min(low[v], visit[child])
        return bridges

    def findMaximizedCapital(self, k: int, w: int, profits: list[int], capital: list[int]) -> int:
        import heapq
        projects = sorted(zip(capital, profits))
        available = []
        index = 0
        for _ in range(k):
            while index < len(projects) and projects[index][0] <= w:
                heapq.heappush(available, -projects[index][1])
                index += 1
            if not available:
                break
            w -= heapq.heappop(available)
        return w

    def reverseList(self, head):
        previous = None
        while head:
            following = head.next
            head.next = previous
            previous, head = head, following
        return previous

    def crackSafe(self, n: int, k: int) -> str:
        # Vertices are (n-1)-digit prefixes. Traversing each edge spells each
        # n-digit code once. An explicit stack also handles 4,096 codes.
        vertices = k ** (n - 1)
        next_digit = [0] * vertices
        stack = [(0, "")]
        trail = []
        while stack:
            vertex, digit = stack[-1]
            if next_digit[vertex] == k:
                trail.append(stack.pop()[1])
            else:
                index = next_digit[vertex]
                next_digit[vertex] += 1
                stack.append(((vertex * k + index) % vertices, str(index)))
        return "0" * (n - 1) + "".join(reversed(trail))

    def validArrangement(self, pairs: list[list[int]]) -> list[list[int]]:
        from collections import Counter, defaultdict
        outgoing = defaultdict(list)
        balance = Counter()
        for start, end in pairs:
            outgoing[start].append(end)
            balance[start] += 1
            balance[end] -= 1

        start = next((node for node in balance if balance[node] == 1), pairs[0][0])
        stack = [start]
        reversed_path = []
        while stack:
            current = stack[-1]
            if outgoing[current]:
                stack.append(outgoing[current].pop())
            else:
                reversed_path.append(stack.pop())
        return [[reversed_path[i], reversed_path[i - 1]] for i in range(len(reversed_path) - 1, 0, -1)]

    def isBalanced(self, root) -> bool:
        # Postorder calculates each height once. The explicit stack handles a skewed tree.
        pending = [(root, False)]
        heights = []
        while pending:
            node, children_done = pending.pop()
            if node is None:
                heights.append(0)
            elif children_done:
                right = heights.pop()
                left = heights.pop()
                if abs(left - right) > 1:
                    return False
                heights.append(1 + max(left, right))
            else:
                pending.extend(((node, True), (node.right, False), (node.left, False)))
        return True

    def pathSum(self, root, targetSum: int) -> list[list[int]]:
        if root is None:
            return []
        pending = [(root, targetSum, False)]
        path = []
        matches = []
        while pending:
            node, remaining, leaving = pending.pop()
            if leaving:
                path.pop()
                continue
            path.append(node.val)
            remaining -= node.val
            if node.left is None and node.right is None and remaining == 0:
                matches.append(path.copy())
            pending.append((node, remaining, True))
            if node.right is not None:
                pending.append((node.right, remaining, False))
            if node.left is not None:
                pending.append((node.left, remaining, False))
        return matches

    def kthSmallest(self, root, k: int) -> int:
        pending = []
        node = root
        while pending or node is not None:
            while node is not None:
                pending.append(node)
                node = node.left
            node = pending.pop()
            k -= 1
            if k == 0:
                return node.val
            node = node.right
        raise ValueError("k exceeds the node count")

    def splitArray(self, nums: list[int], k: int) -> int:
        low, high = max(nums), sum(nums)
        while low < high:
            limit = (low + high) // 2
            pieces = 1
            subtotal = 0
            for value in nums:
                if subtotal + value > limit:
                    pieces += 1
                    subtotal = 0
                subtotal += value
            if pieces <= k:
                high = limit
            else:
                low = limit + 1
        return low

    def numBusesToDestination(self, routes: list[list[int]], source: int, target: int) -> int:
        from collections import defaultdict, deque
        if source == target:
            return 0
        routes_by_stop = defaultdict(list)
        for index, route in enumerate(routes):
            for stop in route:
                routes_by_stop[stop].append(index)
        queue = deque([(source, 0)])
        used_routes = set()
        seen_stops = {source}
        while queue:
            stop, rides = queue.popleft()
            for route in routes_by_stop[stop]:
                if route in used_routes:
                    continue
                used_routes.add(route)
                for next_stop in routes[route]:
                    if next_stop == target:
                        return rides + 1
                    if next_stop not in seen_stops:
                        seen_stops.add(next_stop)
                        queue.append((next_stop, rides + 1))
        return -1

    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        trie = {}
        for word in wordDict:
            node = trie
            for letter in word:
                node = node.setdefault(letter, {})
            node[""] = True

        reachable = [True] + [False] * len(s)
        for start in range(len(s)):
            if not reachable[start]:
                continue
            node = trie
            for end in range(start, len(s)):
                node = node.get(s[end])
                if node is None:
                    break
                if "" in node:
                    reachable[end + 1] = True
        return reachable[-1]

    def distinctEchoSubstrings(self, text: str) -> int:
        n = len(text)
        if n < 2:
            return 0

        # Rank doubled prefixes to put suffixes in lexicographic order.
        suffixes = list(range(n))
        ranks = [ord(letter) for letter in text]
        width = 1
        while width < n:
            keys = [(ranks[i], ranks[i + width] if i + width < n else -1) for i in range(n)]
            suffixes.sort(key=keys.__getitem__)
            ranks = [0] * n
            for a, b in zip(suffixes, suffixes[1:]):
                ranks[b] = ranks[a] + (keys[a] != keys[b])
            if ranks[suffixes[-1]] == n - 1:
                break
            width *= 2

        # A suffix introduces only prefixes longer than its LCP with its predecessor.
        previous_lcp = [0] * n
        length = 0
        for i in range(n):
            if ranks[i] == 0:
                length = 0
                continue
            j = suffixes[ranks[i] - 1]
            while i + length < n and j + length < n and text[i + length] == text[j + length]:
                length += 1
            previous_lcp[i] = length
            if length:
                length -= 1

        result = 0
        for half in range(1, n // 2 + 1):
            matching = 0
            for i in range(n - half - 1, -1, -1):
                if text[i] == text[i + half]:
                    matching += 1
                    if matching >= half and 2 * half > previous_lcp[i]:
                        result += 1
                else:
                    matching = 0
        return result
