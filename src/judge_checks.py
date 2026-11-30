"""Practice output contracts that allow multiple valid representations or answers."""

from collections import Counter
from math import isclose, isfinite

UNORDERED = {
    17,
    22,
    46,
    47,
    51,
    93,
    113,
    126,
    131,
    140,
    212,
    241,
    257,
    260,
    282,
    310,
    347,
    350,
    417,
    438,
    448,
    472,
    721,
    797,
    973,
}
UNORDERED_GROUPS = {15, 39, 40, 49, 77, 78, 90, 1192}
FLOATING = {4, 50, 295, 399, 480, 637, 643, 688, 808, 837, 1344, 1396, 1514}


def same_answer(value, expected, floating=False):
    if floating and type(expected) in (int, float):
        return (
            type(value) in (int, float)
            and isfinite(value)
            and isclose(value, expected, rel_tol=1e-5, abs_tol=1e-5)
        )
    if type(value) is not type(expected):
        return False
    if isinstance(expected, list):
        return len(value) == len(expected) and all(
            same_answer(a, b, floating) for a, b in zip(value, expected)
        )
    if isinstance(expected, dict):
        return value.keys() == expected.keys() and all(
            same_answer(value[k], v, floating) for k, v in expected.items()
        )
    return value == expected


def frozen(value):
    if isinstance(value, (tuple, list)):
        return tuple(frozen(x) for x in value)
    # Python's usual equality equates booleans and integers.
    return (type(value).__name__, value)


def bag(values):
    return Counter(frozen(x) for x in values)


def group_bag(values):
    return Counter(tuple(sorted(frozen(x) for x in group)) for group in values)


def bst_shape(levels, expected_values, balanced):
    from judge_structures import make_tree

    root = make_tree(levels)
    expected = sorted(expected_values)
    stack, node, count = [], root, 0
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        if count == len(expected) or not same_answer(node.val, expected[count]):
            return False
        count += 1
        node = node.right
    if count != len(expected) or not balanced:
        return count == len(expected)

    # A valid unbalanced input can be deeper than Python's recursion limit.
    heights, pending = {None: 0}, [(root, False)] if root else []
    while pending:
        node, visited = pending.pop()
        if visited:
            left, right = heights[node.left], heights[node.right]
            if abs(left - right) > 1:
                return False
            heights[node] = 1 + max(left, right)
        else:
            pending.append((node, True))
            pending.extend((child, False) for child in (node.left, node.right) if child)
    return True


def design_answers(number, inputs, answers, expected):
    operations, arguments = inputs
    ctor = arguments[0]
    counts, flipped = Counter(), set()
    if not isinstance(expected, list) or len(expected) != len(answers):
        return False
    for op, args, value, want in zip(operations, arguments, answers, expected):
        if number in (380, 381):
            if op == "insert" and (number == 381 or not counts[args[0]]):
                counts[args[0]] += 1
            if op == "remove" and counts[args[0]]:
                counts[args[0]] -= 1
            if op == "getRandom":
                if type(value) is not int or counts[value] <= 0:
                    return False
                continue
        if number == 432:
            if op == "inc":
                counts[args[0]] += 1
            if op == "dec":
                counts[args[0]] -= 1
                if counts[args[0]] == 0:
                    del counts[args[0]]
            if op in ("getMaxKey", "getMinKey"):
                extreme = max if op == "getMaxKey" else min
                if not (
                    value == ""
                    if not counts
                    else value in counts and counts[value] == extreme(counts.values())
                ):
                    return False
                continue
        if number == 384 and op == "shuffle":
            if not isinstance(value, list) or bag(value) != bag(ctor[0]):
                return False
            continue
        if number == 519 and op == "reset":
            flipped.clear()
        if number == 519 and op == "flip":
            if (
                not isinstance(value, list)
                or len(value) != 2
                or not all(type(x) is int for x in value)
            ):
                return False
            r, c = value
            if not (0 <= r < ctor[0] and 0 <= c < ctor[1]) or (r, c) in flipped:
                return False
            flipped.add((r, c))
            continue
        if number == 478 and op == "randPoint":
            if (
                not isinstance(value, list)
                or len(value) != 2
                or not all(type(x) in (int, float) for x in value)
            ):
                return False
            radius, x, y = ctor
            if not (value[0] - x) ** 2 + (value[1] - y) ** 2 <= radius**2 * (1 + 1e-10):
                return False
            continue
        if number == 497 and op == "pick":
            if (
                not isinstance(value, list)
                or len(value) != 2
                or not all(type(x) is int for x in value)
            ):
                return False
            if not any(x1 <= value[0] <= x2 and y1 <= value[1] <= y2 for x1, y1, x2, y2 in ctor[0]):
                return False
            continue
        if number in (382, 398, 528, 710) and op in ("getRandom", "pick", "pickIndex"):
            if type(value) is not int:
                return False
            if number == 382 and value not in ctor[0]:
                return False
            if number == 398 and not (0 <= value < len(ctor[0]) and ctor[0][value] == args[0]):
                return False
            if number == 528 and not (0 <= value < len(ctor[0]) and ctor[0][value] > 0):
                return False
            if number == 710 and not (0 <= value < ctor[0] and value not in ctor[1]):
                return False
            continue
        if not same_answer(value, want, number in FLOATING):
            return False
    return True


def compare(number, checker, args, value, expected, design=False):
    if design:
        return design_answers(number, args, value, expected)
    if checker == "twoSum" or number == 1:
        if not isinstance(value, (list, tuple)) or len(value) != 2:
            return False
        a, b = value
        nums, target = args
        return (
            type(a) is int
            and type(b) is int
            and a != b
            and 0 <= a < len(nums)
            and 0 <= b < len(nums)
            and nums[a] + nums[b] == target
        )
    if number == 470:
        samples = value if isinstance(value, list) else [value]
        return len(samples) == (args[0] if args else 1) and all(
            type(n) is int and 1 <= n <= 10 for n in samples
        )
    if expected is None:
        return value is None
    if number in UNORDERED:
        return isinstance(value, list) and bag(value) == bag(expected)
    if number in UNORDERED_GROUPS:
        return (
            isinstance(value, list)
            and all(isinstance(row, list) for row in value)
            and group_bag(value) == group_bag(expected)
        )
    if number == 133:
        return (
            isinstance(value, list)
            and len(value) == len(expected)
            and all(bag(a) == bag(b) for a, b in zip(value, expected))
        )
    if number in (5, 1044):
        if type(value) is not str or len(value) != len(expected) or value not in args[0]:
            return False
        return (
            value == value[::-1]
            if number == 5
            else not value or args[0].find(value, args[0].find(value) + 1) >= 0
        )
    if number == 210:
        if not expected:
            return same_answer(value, [])
        if not isinstance(value, list) or bag(value) != bag(range(args[0])):
            return False
        position = {course: i for i, course in enumerate(value)}
        return all(position[required] < position[course] for course, required in args[1])
    if number == 324:
        return (
            isinstance(value, list)
            and bag(value) == bag(args[0])
            and all(
                (a < b if i % 2 == 0 else a > b) for i, (a, b) in enumerate(zip(value, value[1:]))
            )
        )
    if number == "EPI-alternating":
        return (
            isinstance(value, list)
            and bag(value) == bag(args[0])
            and all(
                (a <= b if i % 2 == 0 else a >= b) for i, (a, b) in enumerate(zip(value, value[1:]))
            )
        )
    if number == 373:
        if not isinstance(value, list) or len(value) != len(expected):
            return False
        left, right = Counter(args[0]), Counter(args[1])
        if not all(
            isinstance(p, list) and len(p) == 2 and all(type(v) is int for v in p) for p in value
        ):
            return False
        return Counter(map(sum, value)) == Counter(map(sum, expected)) and all(
            count <= left[a] * right[b] for (a, b), count in Counter(map(tuple, value)).items()
        )
    if number == 767:
        if not expected:
            return value == ""
        return (
            type(value) is str
            and Counter(value) == Counter(args[0])
            and all(a != b for a, b in zip(value, value[1:]))
        )
    if number == 889:
        from judge_structures import make_tree

        if not isinstance(value, list):
            return False
        preorder, postorder = [], []

        def traverse(node):
            if node is not None:
                preorder.append(node.val)
                traverse(node.left)
                traverse(node.right)
                postorder.append(node.val)

        traverse(make_tree(value))
        return same_answer(preorder, args[0]) and same_answer(postorder, args[1])
    if number == 368:
        if not isinstance(value, list) or len(value) != len(expected) or bag(value) - bag(args[0]):
            return False
        ordered = sorted(value)
        return all(b % a == 0 for a, b in zip(ordered, ordered[1:]))
    if number == 451:
        if type(value) is not str or Counter(value) != Counter(args[0]):
            return False
        from itertools import groupby

        groups = [sum(1 for _ in g) for _, g in groupby(value)]
        return len(groups) == len(set(value)) and groups == sorted(groups, reverse=True)
    if number == 943:
        return (
            isinstance(value, str)
            and len(value) == len(expected)
            and all(s in value for s in args[0])
        )
    if number == 1125:
        if (
            not isinstance(value, list)
            or len(value) != len(expected)
            or not all(type(i) is int and 0 <= i < len(args[1]) for i in value)
        ):
            return False
        return set(args[0]) <= set().union(*(set(args[1][i]) for i in value))
    if number == 753:
        n, k = args
        return (
            isinstance(value, str)
            and len(value) == k**n + n - 1
            and set(value) <= set("0123456789"[:k])
            and len({value[i : i + n] for i in range(k**n)}) == k**n
        )
    if number == 2097:
        return (
            isinstance(value, list)
            and bag(value) == bag(args[0])
            and all(a[1] == b[0] for a, b in zip(value, value[1:]))
        )
    if number in (108, 450, 701):
        if not isinstance(value, list):
            return False
        keys = [x for x in args[0] if x is not None]
        if number == 450 and args[1] in keys:
            keys.remove(args[1])
        if number == 701:
            keys.append(args[1])
        return bst_shape(value, keys, number == 108)
    return same_answer(value, expected, number in FLOATING)
