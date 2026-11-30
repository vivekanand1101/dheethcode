"""Independent adapter regression tests for JSON fixtures and Python submissions."""

from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from journal_harness import grade_case
from judge_checks import compare


class JudgeTests(unittest.TestCase):
    def grade(self, number, method, code, inputs, expected):
        return grade_case(code, number, method, "equal", {"input": inputs, "expected": expected})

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
