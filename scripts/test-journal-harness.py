"""Independent adapter regression tests for JSON fixtures and Python submissions."""

from pathlib import Path
import json
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src" / "judge"))
from journal_harness import grade_case, run_case_json
from judge_checks import compare


class JudgeTests(unittest.TestCase):
    def grade(self, number, method, code, inputs, expected):
        return grade_case(code, number, method, "equal", {"input": inputs, "expected": expected})

    def test_failed_result_preserves_large_actual_for_diff(self):
        original = list(range(10_000))
        result = self.grade(739, "solve", "class Solution:\n def solve(self, nums): return nums[:-1] + [-1]",
                            [original], original)
        self.assertFalse(result["passed"])
        self.assertEqual(result["actual"], original[:-1] + [-1])
        self.assertNotIn("comparisonWindow", result)

    def test_oversize_window_includes_first_mismatch_and_reports_omissions(self):
        prefix = "a" * (1024 * 1024 + 8190)
        for suffix, cropped in [("", False), ("z" * 200, True)]:
            with self.subTest(suffix=len(suffix)):
                expected = prefix + "x" + suffix
                output = run_case_json("class Solution:\n def solve(self, s): return s.replace('x', 'y')",
                                       0, "solve", "equal", json.dumps({"input": [expected], "expected": expected}), False)
                self.assertLess(len(output), 1024)
                result = json.loads(output)
                self.assertFalse(result["passed"])
                view = result["comparisonWindow"]
                self.assertEqual(view["start"], len(prefix) + 1 - 96)
                self.assertEqual(view["expected"][:97], "a" * 96 + "x")
                self.assertEqual(view["actual"][:97], "a" * 96 + "y")
                self.assertEqual(view["expectedTruncated"], cropped)
                self.assertEqual(view["actualTruncated"], cropped)
                if not cropped:
                    self.assertTrue(view["actual"].endswith('"'))

    def test_large_expected_and_small_actual_have_independent_excerpt_ends(self):
        result = self.grade(0, "solve", "class Solution:\n def solve(self): return ''",
                            [], "a" * (1024 * 1024))
        self.assertEqual(result["comparisonWindow"]["actual"], '""')
        self.assertFalse(result["comparisonWindow"]["actualTruncated"])
        self.assertTrue(result["comparisonWindow"]["expectedTruncated"])

    def test_numeric_spelling_survives_javascript_number_conversion(self):
        for expression, expected, spelling in [("1.0", 1, "1.0"), ("2**53+1", 2**53, "9007199254740993")]:
            with self.subTest(expression=expression):
                result = self.grade(0, "solve", "class Solution:\n def solve(self): return [" + expression + "]",
                                    [], [expected])
                self.assertFalse(result["passed"])
                self.assertEqual(result["comparisonWindow"]["actual"], "[" + spelling + "]")

    def test_non_json_result_remains_a_labeled_preview(self):
        result = self.grade(0, "solve", "class Solution:\n def solve(self): return float('nan')", [], 0)
        self.assertFalse(result["passed"])
        self.assertIsNone(result["actual"])
        self.assertEqual(result["actualPreview"], "nan")

    def test_binary_search_read_budget_accepts_logarithmic_search(self):
        values = list(range(-10000, 10000, 2))
        sources = [
            """class Solution:
    def search(self, nums, target):
        assert isinstance(nums, list)
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            value = nums[mid]
            if value < target:
                lo = mid + 1
            elif value > target:
                hi = mid
            else:
                return mid
        return -1""",
            """class Solution:
    def search(self, nums, target):
        def find(lo, hi):
            if lo > hi:
                return -1
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                return find(mid+1, hi)
            return find(lo, mid-1)
        return find(0, len(nums)-1)""",
            """class Solution:
    def search(self, nums, target):
        i = bisect.bisect_left(nums, target)
        return i if i < len(nums) and nums[i] == target else -1""",
            """class Solution:
    def search(self, nums, target):
        from bisect import bisect_right
        i = bisect_right(nums, target) - 1
        return i if i >= 0 and nums[i] == target else -1""",
        ]
        for code in sources:
            for target in (-10000, -1, 2684, 9998):
                with self.subTest(code=code, target=target):
                    case = {"input": [values, target], "expected": values.index(target) if target in values else -1,
                            "inputReadLimit": 112}
                    result = grade_case(code, 704, "search", "equal", case)
                    self.assertTrue(result["passed"], result)
                    self.assertGreater(result["inputReads"], 0)
                    self.assertLessEqual(result["inputReads"], 30)

    def test_search_read_limit_tracks_common_list_operations(self):
        from judge_input_reads import ReadBudget, SearchInput
        import copy

        operations = [
            (lambda a: len(a), 0, 10),
            (lambda a: a == [], 0, False),
            (lambda a: a[-1], 1, 9),
            (lambda a: 3 in a, 4, True),
            (lambda a: 40 in a, 10, False),
            (lambda a: a.index(8, -3), 2, 8),
            (lambda a: a.count(0), 10, 1),
            (lambda a: a[6:1:-2], 3, [6, 4, 2]),
            (lambda a: a.copy(), 10, list(range(10))),
            (copy.copy, 10, list(range(10))),
            (copy.deepcopy, 10, list(range(10))),
            (tuple, 10, tuple(range(10))),
            (lambda a: list(reversed(a))[:2], 10, [9, 8]),
            (lambda a: sorted(a)[-1], 10, 9),
            (lambda a: next(i for i, x in enumerate(a) if x == 5), 6, 5),
            (lambda a: (a + [])[-1], 10, 9),
            (lambda a: ([] + a)[0], 10, 0),
            (lambda a: (2 * a)[10], 20, 0),
            (lambda a: a * 0, 0, []),
            (lambda a: a < [0, 2], 2, True),
            (lambda a: a.sort(reverse=True), 10, None),
            (lambda a: a.reverse(), 10, None),
            (lambda a: a.pop(), 1, 9),
            (lambda a: a.pop(1), 9, 1),
            (lambda a: a.insert(1, 20), 9, None),
            (lambda a: a.__delitem__(slice(1, 4)), 9, None),
            (lambda a: a.__setitem__(slice(3, 5), []), 7, None),
            (lambda a: a.__setitem__(slice(2, 5), [0, 1, 2]), 3, None),
            (lambda a: a.clear(), 10, None),
        ]
        for operation, reads, expected in operations:
            with self.subTest(operation=operation):
                budget = ReadBudget(reads)
                values = SearchInput(range(10), budget)
                self.assertEqual(operation(values), expected)
                self.assertEqual(budget.reads, reads)

    def test_search_read_limit_separates_work_from_wrong_answers_and_runtime_errors(self):
        case = {"input": [list(range(2048)), 2000], "expected": 2000, "inputReadLimit": 96}
        for operation in ["nums.index(target)", "target in nums", "list(nums)", "nums[:]", "set(nums)",
                          "nums.copy()", "sum(nums)", "sorted(nums)", "nums[::-1]", "nums.count(target)",
                          "deepcopy(nums)", "nums + []", "nums * 1", "nums.sort()", "nums.reverse()"]:
            with self.subTest(operation=operation):
                code = "class Solution:\n def search(self, nums, target):\n  try: " + operation + "\n  except Exception: pass\n  return 2000"
                result = grade_case(code, 704, "search", "equal", case)
                self.assertFalse(result["passed"])
                self.assertEqual(result["reason"], "input-read-limit")
                self.assertGreater(result["inputReads"], 96)
                self.assertIn("96", result["error"])
        wrong = grade_case("class Solution:\n def search(self, nums, target): return -1", 704, "search", "equal", case)
        self.assertFalse(wrong["passed"])
        self.assertIsNone(wrong["error"])
        self.assertNotIn("reason", wrong)
        returned_input = grade_case("class Solution:\n def search(self, nums, target): return nums", 704, "search", "equal", case)
        self.assertFalse(returned_input["passed"])
        self.assertEqual(returned_input["inputReads"], 0)
        self.assertNotIn("reason", returned_input)
        broken = grade_case("class Solution:\n def search(self, nums, target): return 1/0", 704, "search", "equal", case)
        self.assertIn("ZeroDivisionError", broken["error"])
        self.assertNotIn("reason", broken)

    def test_only_marked_search_fixtures_meter_user_submissions(self):
        code = "class Solution:\n def search(self, nums, target): return nums.index(target)"
        plain = {"input": [list(range(500)), 455], "expected": 455}
        marked = {**plain, "inputReadLimit": 24}
        for number in (33, 704):
            self.assertEqual(grade_case(code, number, "search", "equal", marked)["reason"], "input-read-limit")
        minimum = {"input": [plain["input"][0]], "expected": 0, "inputReadLimit": 24}
        find_min = "class Solution:\n def findMin(self, nums): return min(nums)"
        self.assertEqual(grade_case(find_min, 153, "findMin", "equal", minimum)["reason"], "input-read-limit")
        for number, case, oracle in [(704, plain, False), (704, marked, True), (1, marked, False)]:
            result = grade_case(code, number, "search", "equal", case, reference_output=oracle)
            self.assertNotIn("inputReads", result)
            self.assertEqual(result["actual"], 455)

    def test_work_limit_survives_a_caught_exception_and_leaves_next_case_clean(self):
        marked = {"input": [[1, 2, 3]], "expected": 6, "workLimit": 20}
        code = """class Solution:
 def maxSubArray(self, nums):
    try:
        for _ in range(1000):
            pass
    except Exception:
        pass
    return 6"""
        for _ in range(2):
            exceeded = grade_case(code, 53, "maxSubArray", "equal", marked)
            self.assertFalse(exceeded["passed"])
            self.assertEqual(exceeded["reason"], "work-limit")
        quick = grade_case("class Solution:\n def maxSubArray(self, nums): return sum(nums)",
                           53, "maxSubArray", "equal", marked)
        self.assertTrue(quick["passed"])
        ordinary = {k: v for k, v in marked.items() if k != "workLimit"}
        self.assertTrue(grade_case(code, 53, "maxSubArray", "equal", ordinary)["passed"])
        self.assertNotIn("workSteps", grade_case(code, 53, "maxSubArray", "equal", marked, True))

    def test_both_median_arrays_charge_the_same_budget(self):
        marked = {"input": [[1, 2, 3], [4, 5, 6]], "expected": 3.5, "inputReadLimit": 4}
        result = grade_case("class Solution:\n def median(self, a, b): return (sum(a) + sum(b)) / 6",
                            4, "median", "equal", marked)
        self.assertEqual(result["reason"], "input-read-limit")
        self.assertEqual(result["inputReads"], 5)

    def test_tree_nodes_and_library_prelude(self):
        code = """class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode):
        assert Counter([p.val,q.val])[5] and p is root.left
        assert pow(2, 8, 3) == 1
        return root
"""
        result = self.grade(236, "lowestCommonAncestor", code, [[3, 5, 1], 5, 1], 3)
        self.assertTrue(result["passed"], result)

    def test_linked_list_intersection_and_cycle_use_object_identity(self):
        code = """class Solution:
    def getIntersectionNode(self, a, b):
        seen = set()
        while a:
            seen.add(a)
            a = a.next
        while b and b not in seen:
            b = b.next
        return b
"""
        self.assertTrue(
            self.grade(160, "getIntersectionNode", code, [[4, 2, 4], [4, 2, 4], 2, 2], 4)["passed"]
        )
        false_copy = "class Solution:\n def getIntersectionNode(self,a,b): return ListNode(4)"
        self.assertFalse(
            self.grade(160, "getIntersectionNode", false_copy, [[4], [4], 0, 0], 4)["passed"]
        )
        later = "class Solution:\n def getIntersectionNode(self,a,b): return a.next"
        wrong = self.grade(160, "getIntersectionNode", later, [[4, 4], [4, 4], 0, 0], 4)
        self.assertFalse(wrong["passed"])
        self.assertIn("first node", wrong["error"])
        cycle = "class Solution:\n def detectCycle(self,h): return h.next.next.next"
        self.assertTrue(self.grade(142, "detectCycle", cycle, [[1, 7, 7], 1], 1)["passed"])

    def test_clones_must_be_disjoint_from_input(self):
        for number, method, inputs in [
            (133, "cloneGraph", [[[2], [1]]]),
            (138, "copyRandomList", [[[9, 0]]]),
        ]:
            code = "class Solution:\n def " + method + "(self,node): return node"
            self.assertFalse(self.grade(number, method, code, inputs, inputs[0])["passed"])
            self.assertTrue(
                self.grade(
                    number,
                    method,
                    code.replace("return node", "return deepcopy(node)"),
                    inputs,
                    inputs[0],
                )["passed"]
            )

        partial_graph = "class Solution:\n def cloneGraph(self,n): return Node(n.val, n.neighbors)"
        graph = self.grade(133, "cloneGraph", partial_graph, [[[2], [1]]], [[2], [1]])
        self.assertFalse(graph["passed"])
        self.assertIn("shares nodes", graph["error"])
        partial_list = "class Solution:\n def copyRandomList(self,n): return Node(n.val, random=n)"
        random_list = self.grade(138, "copyRandomList", partial_list, [[[9, 0]]], [[9, 0]])
        self.assertFalse(random_list["passed"])
        self.assertIn("leaves the copied list", random_list["error"])

    def test_in_place_prefix_uses_length_and_mutated_prefix(self):
        inputs = [["a", "a", "b"]]
        code = """class Solution:
    def compress(self, a):
        a[:] = ["a", "2", "b", "ignored"]
        return 3
"""
        self.assertTrue(self.grade(443, "compress", code, inputs, ["a", "2", "b"])["passed"])
        self.assertFalse(
            self.grade(
                443, "compress", code.replace("return 3", "return 4"), inputs, ["a", "2", "b"]
            )["passed"]
        )
        self.assertEqual(inputs, [["a", "a", "b"]])

    def test_stateful_trace_captures_each_return_before_later_mutation(self):
        code = """class Box:
    def __init__(self): self.values = []
    def take(self): return self.values
    def add(self): self.values.append(9)
"""
        result = self.grade(
            0,
            "__init__",
            code,
            [["Box", "take", "add", "take"], [[], [], [], []]],
            [None, [], None, [9]],
        )
        self.assertTrue(result["passed"], result)

    def test_interactive_and_codec(self):
        code = "class Solution:\n def firstBadVersion(self,n): return next(i for i in range(1,n+1) if isBadVersion(i))"
        self.assertTrue(self.grade(278, "firstBadVersion", code, [8, 5], 5)["passed"])
        codec = """class Codec:
    def serialize(self, r): return repr(r.val)
    def deserialize(self,s): return TreeNode(int(s))
"""
        self.assertTrue(self.grade(297, "serialize", codec, [[5]], [5])["passed"])
        self.assertFalse(self.grade(297, "serialize", codec, [[5, 4]], [5, 4])["passed"])

    def test_multi_answer_contracts(self):
        fixtures = [
            (
                49,
                [["a", "b", "ba", "ab"]],
                [["ab", "ba"], ["a"], ["b"]],
                [["b"], ["ba", "ab"], ["a"]],
                [["b"], ["ba", "ab"], ["b"]],
            ),
            (210, [3, [[2, 1]]], [1, 2, 0], [0, 1, 2], [0, 2, 1]),
            (
                108,
                [[1, 2, 3, 4]],
                [2, 1, 3, None, None, None, 4],
                [3, 2, 4, 1],
                [1, None, 2, None, 3, None, 4],
            ),
            (368, [[1, 2, 3]], [1, 2], [3, 1], [2, 3]),
            (451, ["tree"], "eert", "eetr", "etre"),
            (943, [["ab", "ba"]], "aba", "bab", "abb"),
            (373, [[1, 2], [1, 2], 2], [[1, 1], [1, 2]], [[2, 1], [1, 1]], [[1, 1], [1, 1]]),
            (1125, [["x", "y"], [["x", "y"], ["x"], ["x", "y"]]], [0], [2], [1]),
            (2097, [[[1, 2], [2, 1]]], [[1, 2], [2, 1]], [[2, 1], [1, 2]], [[1, 2], [1, 2]]),
        ]
        for number, args, expected, good, bad in fixtures:
            with self.subTest(number=number):
                self.assertTrue(compare(number, "equal", args, good, expected))
                self.assertFalse(compare(number, "equal", args, bad, expected))

    def test_submit_sampling_catches_biased_but_in_range_output(self):
        case = {"input": [["Solution", "pickIndex"], [[[1, 3, 6]], []]], "expected": [None, 0]}
        uniform = """class Solution:
    def __init__(self, w): self.w = w
    def pickIndex(self): return random.randrange(len(self.w))
"""

        def result(code):
            return grade_case(code, 528, "__init__", "equal", case)

        self.assertTrue(result(uniform)["passed"])
        case["sampleDistribution"] = True
        biased = result(uniform)
        self.assertFalse(biased["passed"])
        self.assertIn("Sampling check", biased["output"])
        weighted = uniform.replace(
            "random.randrange(len(self.w))", "random.choices(range(len(self.w)), self.w)[0]"
        )
        self.assertTrue(result(weighted)["passed"])
        direct = "class Solution:\n def rand10(self): return random.randint(1,10)"
        result = grade_case(
            direct, 470, "rand10", "equal", {"input": [], "expected": 5, "sampleDistribution": True}
        )
        self.assertFalse(result["passed"])
        self.assertIn("rand7()", result["output"])

    def test_random_operations_accept_valid_alternatives_and_reject_invalid_draws(self):
        args = [
            ["RandomizedSet", "insert", "insert", "getRandom", "remove", "getRandom"],
            [[], [1], [2], [], [2], []],
        ]
        expected = [None, True, True, 1, True, 1]
        self.assertTrue(compare(380, "equal", args, [None, True, True, 2, True, 1], expected, True))
        self.assertFalse(
            compare(380, "equal", args, [None, True, True, 2, True, 2], expected, True)
        )
        args = [["Solution", "flip", "flip"], [[1, 2], [], []]]
        expected = [None, [0, 1], [0, 0]]
        self.assertTrue(compare(519, "equal", args, [None, [0, 0], [0, 1]], expected, True))
        self.assertFalse(compare(519, "equal", args, [None, [0, 0], [0, 0]], expected, True))


if __name__ == "__main__":
    unittest.main()
