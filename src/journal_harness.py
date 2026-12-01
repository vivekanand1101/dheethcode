"""Shared Python 3 judge. As a script, reads JSON submissions one per line."""

import __future__
import bisect
import builtins
import collections
import copy
import functools
import heapq
import itertools
import json
import math
import operator
import random
import re
import reprlib
import string
import sys
import traceback
import typing
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO

from judge_work import WorkMeter
from judge_checks import compare
from judge_input_reads import SearchInput
from judge_sampling import distribution_error
from judge_structures import (
    GraphNode,
    Iterator,
    ListNode,
    NaryNode,
    NestedInteger,
    RandomNode,
    TreeNode,
    graph_rows,
    linked_node_scope,
    linked_nodes,
    make_graph,
    make_list,
    make_nary,
    make_random_list,
    make_tree,
    random_list_pairs,
    tree_levels,
    tree_lookup,
)

TREE_INPUT = {
    94,
    98,
    101,
    102,
    103,
    104,
    107,
    110,
    112,
    113,
    124,
    129,
    144,
    145,
    199,
    222,
    226,
    230,
    235,
    236,
    257,
    337,
    437,
    450,
    513,
    543,
    637,
    662,
    687,
    700,
    701,
    958,
    968,
    979,
    987,
}
TREE_OUTPUT = {105, 106, 108, 226, 450, 700, 701, 889}
LIST_INPUT = {2, 19, 21, 24, 25, 61, 82, 83, 86, 92, 143, 148, 206, 234, 328, 876}
LIST_OUTPUT = {2, 19, 21, 23, 24, 25, 61, 82, 83, 86, 92, 143, 148, 206, 328, 876}
IN_PLACE = {37, 48, 73, 75, 88, 130, 283, 289, 324}
PREFIX = {26, 27, 80, 443}

# The workspace supplies common Python types, modules and library functions.
PRELUDE = {}
for module in (typing, collections, functools, itertools, heapq, bisect, math, random, operator):
    names = getattr(module, "__all__", (k for k in vars(module) if not k.startswith("_")))
    PRELUDE.update({name: getattr(module, name) for name in names if not hasattr(builtins, name)})
for module in (
    bisect,
    collections,
    copy,
    functools,
    heapq,
    itertools,
    math,
    operator,
    random,
    re,
    string,
    sys,
    typing,
):
    PRELUDE[module.__name__] = module
PRELUDE.update(
    TreeNode=TreeNode,
    ListNode=ListNode,
    NestedInteger=NestedInteger,
    Iterator=Iterator,
    deepcopy=copy.deepcopy,
    __name__="__main__",
)


class Output(StringIO):
    def write(self, text):
        super().write(text[: max(0, 4096 - self.tell())])
        return len(text)


@functools.lru_cache(maxsize=8)
def compiled(source):
    return compile(source, "solution.py", "exec", flags=__future__.annotations.compiler_flag)


def as_json(value):
    # Several Python solutions naturally return combinations, tuples or dict views.
    if isinstance(value, (tuple, list, set, collections.abc.ValuesView, collections.abc.Iterator)):
        return [as_json(v) for v in value]
    return value


def design_trace(namespace, number, args):
    operations, arguments = args
    if not operations or len(operations) != len(arguments):
        raise ValueError("Operations and arguments must have matching nonzero lengths.")
    ctor = arguments[0]
    if number == 284:
        ctor = [Iterator(ctor[0])]
    elif number == 341:
        ctor = [[NestedInteger(x) for x in ctor[0]]]
    elif number == 382:
        ctor = [make_list(ctor[0])]
    instance = namespace[operations[0]](*ctor)
    values = [None]
    for op, params in zip(operations[1:], arguments[1:]):
        if op.startswith("_"):
            raise ValueError("Expected a public operation.")
        values.append(copy.deepcopy(as_json(getattr(instance, op)(*params))))
    return values


def invoke(namespace, number, method, args):
    if number == 297:
        codec = namespace["Codec"]
        encoded = codec().serialize(make_tree(args[0]))
        if not isinstance(encoded, str):
            raise ValueError("serialize must return a string.")
        return tree_levels(codec().deserialize(encoded))
    if method == "__init__":
        return design_trace(namespace, number, args)
    if "Solution" not in namespace:
        raise NameError("Define a class named Solution in solution.py.")
    solve = getattr(namespace["Solution"](), method)
    if number == 278:
        return solve(args[0])
    if number == 470:
        return [solve() for _ in range(args[0])] if args else solve()
    if number in (141, 142):
        nodes = linked_nodes(make_list(args[0]))
        pos = args[1]
        if pos != -1:
            if not 0 <= pos < len(nodes):
                raise ValueError("Cycle position must identify an existing node or be -1.")
            nodes[-1].next = nodes[pos]
        answer = solve(nodes[0] if nodes else None)
        return answer if number == 141 or answer is None else nodes.index(answer)
    if number == 160:
        a, b, i, j = args
        if a[i:] != b[j:]:
            raise ValueError("The tails at skipA and skipB must match.")
        shared = make_list(a[i:])

        def prefix_with_tail(values):
            node = shared
            for value in reversed(values):
                node = ListNode(value, node)
            return node

        found = solve(prefix_with_tail(a[:i]), prefix_with_tail(b[:j]))
        if found is not None and found is not shared:
            raise ValueError("Return the first node shared by both lists.")
        return found.val if found is not None else None
    if number == 138:
        original = make_random_list(args[0])
        copied = solve(original[0] if original else None)
        return random_list_pairs(copied, original)
    if number == 133:
        original = make_graph(args[0])
        clone = solve(original[0] if original else None)
        return graph_rows(clone, original)
    if number in (235, 236):
        root = make_tree(args[0])
        nodes = tree_lookup(root)
        result = solve(root, nodes[args[1]], nodes[args[2]])
        if result is None or nodes.get(result.val) is not result:
            raise ValueError("Expected a node from the input tree.")
        return result.val
    if number == 100:
        args = [make_tree(v) for v in args]
    elif number in TREE_INPUT:
        args[0] = make_tree(args[0])
    elif number in (429, 589, 590):
        args[0] = make_nary(args[0])
    elif number == 23:
        args[0] = [make_list(v) for v in args[0]]
    elif number in LIST_INPUT:
        args[0] = make_list(args[0])
        if number in (2, 21):
            args[1] = make_list(args[1])

    result = solve(*args)
    if number in TREE_OUTPUT:
        return tree_levels(result)
    if number in LIST_OUTPUT:
        return [node.val for node in linked_nodes(args[0] if number == 143 else result)]
    if number in IN_PLACE:
        return args[0]
    if number in PREFIX:
        if type(result) is not int or not 0 <= result <= len(args[0]):
            raise ValueError("Return the valid length of the modified prefix.")
        return args[0][:result]
    return result


def grade_case(source, number, method, checker, case, reference_output=False):
    capture = Output()
    result = {"passed": False, "actual": None, "error": None}
    measured = None
    work = None
    try:
        inputs = case["input"]
        namespace = PRELUDE.copy()
        namespace["Node"] = (
            GraphNode if number == 133 else RandomNode if number == 138 else NaryNode
        )
        if number == 278:
            namespace["isBadVersion"] = lambda version: version >= inputs[1]
        if number == 470:
            rand7_calls = 0

            def rand7():
                nonlocal rand7_calls
                rand7_calls += 1
                return random.randint(1, 7)

            namespace["rand7"] = rand7
        with redirect_stdout(capture), redirect_stderr(capture), linked_node_scope():
            exec(compiled(source), namespace)
            args = copy.deepcopy(inputs)
            if number in (33, 153, 704) and "inputReadLimit" in case and not reference_output:
                measured = SearchInput(args[0], case["inputReadLimit"])
                args[0] = measured
            if "workLimit" in case and not reference_output:
                work = WorkMeter(compiled(source), case["workLimit"])
                with work:
                    value = invoke(namespace, number, method, args)
                    if number and number != 739:
                        value = as_json(value)  # Include lazy iterators produced by the submission.
            else:
                value = invoke(namespace, number, method, args)
            if measured is not None:
                measured.active = False  # Exclude the judge's own validation and display.
            if work is None and number and number != 739:
                value = as_json(value)
            result["passed"] = compare(
                number, checker, inputs, value, case.get("expected"), method == "__init__"
            )
            if result["passed"] and case.get("sampleDistribution") and not reference_output:
                diagnostic = distribution_error(number, namespace)
                if number == 470 and not rand7_calls:
                    diagnostic = "Use the provided rand7() API to generate random values."
                if diagnostic:
                    result["passed"] = False
                    capture.write("\n" + diagnostic)
            try:
                encoded = json.dumps(value, allow_nan=False)
                result["actual"] = (
                    value if reference_output or len(encoded) <= 8192 else reprlib.repr(value)
                )
            except (TypeError, ValueError, OverflowError, RecursionError):
                result["actual"] = reprlib.repr(value)
    except BaseException as exc:
        frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename == "solution.py"]
        result["error"] = "".join(
            traceback.format_list(frames) + traceback.format_exception_only(type(exc), exc)
        ).strip()[:4096]
    if measured is not None:
        result.update(inputReads=measured.reads, inputReadLimit=measured.limit)
        if measured.reads > measured.limit:
            result.update(
                passed=False, actual=None, reason="input-read-limit",
                error=f"Time limit exceeded (input read budget). Attempted {measured.reads} element reads "
                      f"with a limit of {measured.limit} for {len(inputs[0])} elements.",
            )
    if work is not None:
        result["workSteps"] = work.steps
        if work.steps > work.limit:
            result.update(passed=False, actual=None, reason="work-limit",
                          error=f"Time limit exceeded (Python work budget). Used {work.steps:,} "
                                f"loop steps and calls with a limit of {work.limit:,}.")
    result["output"] = capture.getvalue()
    return result


def run_case_json(source, number, method, checker, test_case, reference_output):
    return json.dumps(
        grade_case(source, number, method, checker, json.loads(test_case), reference_output),
        allow_nan=False,
    )


def main():
    # Native validation can recover from an accidentally non-terminating reference.
    import signal

    def timeout(*_):
        raise TimeoutError("Native reference exceeded the case time limit.")

    signal.signal(signal.SIGALRM, timeout)
    for line in sys.stdin:
        submission = json.loads(line)
        results = []
        for index, case in enumerate(submission["cases"]):
            if "--calibrate-work" in sys.argv:
                random.seed(str(submission["number"]) + "/" + str(index))
            signal.alarm(5)
            try:
                results.append(
                    grade_case(
                        submission["code"],
                        submission.get("number", 0),
                        submission["method"],
                        submission.get("checker", "equal"),
                        case,
                        submission.get("referenceOutput", False),
                    )
                )
            finally:
                signal.alarm(0)
        print(json.dumps({"results": results}), flush=True)


if __name__ == "__main__" and sys.platform != "emscripten":
    main()
