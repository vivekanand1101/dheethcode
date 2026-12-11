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
from contextlib import nullcontext, redirect_stderr, redirect_stdout
from io import StringIO

from judge_work import WorkMeter
from judge_checks import compare
from judge_input_reads import ReadBudget, SearchInput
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

sys.setrecursionlimit(100_000)

if sys.platform == "emscripten":
    # The C cache wrapper consumes a WebAssembly stack frame per recursive
    # call. Use functools' own Python implementation for submission caches.
    import ast

    source = functools.__loader__.get_source("functools")
    wrapper = next(node for node in ast.parse(source).body
                   if isinstance(node, ast.FunctionDef) and node.name == "_lru_cache_wrapper")
    exec(compile(ast.Module(body=[wrapper], type_ignores=[]), functools.__file__, "exec"),
         vars(functools))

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


# Use fixed-size JSON blocks to compare large failures without copying the whole
# result into a second string or sending megabytes for each failed fixture.
_OUTPUT_BLOCK = 8192
_FAILURE_LIMIT = 1024 * 1024
_WINDOW_RADIUS = 96


def _json_pieces(value, needs_spelling):
    if isinstance(value, (list, tuple)):
        yield "["
        for i, item in enumerate(value):
            if i:
                yield ", "
            yield from _json_pieces(item, needs_spelling)
        yield "]"
    elif isinstance(value, dict):
        yield "{"
        for i, (key, item) in enumerate(value.items()):
            if i:
                yield ", "
            if not isinstance(key, str):
                if key is not None and not isinstance(key, (int, float, bool)):
                    raise TypeError("Unsupported object key")
                key = json.dumps(key, allow_nan=False)
            yield from _json_pieces(key, needs_spelling)
            yield ": "
            yield from _json_pieces(item, needs_spelling)
        yield "}"
    elif isinstance(value, str):
        yield '"'
        for i in range(0, len(value), _OUTPUT_BLOCK):
            yield json.dumps(value[i:i + _OUTPUT_BLOCK], ensure_ascii=False)[1:-1]
        yield '"'
    elif type(value) is int:
        if not -(2**53 - 1) <= value <= 2**53 - 1:
            needs_spelling[0] = True
        yield str(value)
    else:
        if type(value) is float and value.is_integer():
            needs_spelling[0] = True
        yield json.dumps(value, allow_nan=False)


def _json_blocks(value, needs_spelling):
    buf = StringIO()
    for piece in _json_pieces(value, needs_spelling):
        while buf.tell() + len(piece) >= _OUTPUT_BLOCK:
            take = _OUTPUT_BLOCK - buf.tell()
            buf.write(piece[:take])
            yield buf.getvalue()
            buf.seek(0)
            buf.truncate()
            piece = piece[take:]
        buf.write(piece)
    if buf.tell():
        yield buf.getvalue()


def _failed_output(result, value, expected):
    if type(value) in (int, float) and type(expected) in (int, float):
        # Keep Python's exact digits and float spelling across the JSON boundary.
        result["numericComparison"] = {
            "expected": json.dumps(expected, allow_nan=False),
            "actual": json.dumps(value, allow_nan=False),
        }
        result["actual"] = value
        return
    needs_spelling = [False]  # JavaScript drops integral float spelling and can round large integers.
    left, right = _json_blocks(expected, needs_spelling), _json_blocks(value, needs_spelling)
    offset = 0
    prior = ""
    window = None
    wire_size = 0
    for a, b in itertools.zip_longest(left, right, fillvalue=""):
        # The worker envelope escapes non-ASCII characters. Bound that representation too.
        block_size = max(len(chunk) if chunk.isascii() else len(json.dumps(chunk)) for chunk in (a, b))
        wire_size += block_size
        if not window and a != b:
            i = next((j for j, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            common = (prior + a[:i])[-_WINDOW_RADIUS:]
            window = {
                "start": offset + i - len(common),
                "expected": common,
                "actual": common,
                "expectedTruncated": False,
                "actualTruncated": False,
            }
            a_tail, b_tail = a[i:], b[i:]
            window_length = len(common) + _WINDOW_RADIUS
        else:
            a_tail, b_tail = a, b
        if window:
            for key, tail in (("expected", a_tail), ("actual", b_tail)):
                room = window_length - len(window[key])
                window[key] += tail[:room]
                if len(tail) > room:
                    window[key + "Truncated"] = True
        if wire_size > _FAILURE_LIMIT and window and all(
            window[key + "Truncated"] or len(chunk) < _OUTPUT_BLOCK
            for key, chunk in (("expected", a), ("actual", b))
        ):
            result["comparisonWindow"] = window
            return
        offset += max(len(a), len(b))
        prior = a[-_WINDOW_RADIUS:]
    if wire_size > _FAILURE_LIMIT:
        result["comparisonWindow"] = window or {
            "start": offset - len(prior), "expected": prior, "actual": prior,
            "expectedTruncated": False, "actualTruncated": False,
        }
    else:
        result["actual"] = value
        if needs_spelling[0] and window:
            result["comparisonWindow"] = window


def submission_error(exc, source):
    # The submitted file exists only in memory. Read frame text from the code that ran.
    lines = StringIO(source, newline=None).readlines()
    frames = []
    for frame, lineno in traceback.walk_tb(exc.__traceback__):
        code = frame.f_code
        if code.co_filename == "solution.py":
            line = lines[lineno - 1] if 1 <= lineno <= len(lines) else ""
            frames.append(traceback.FrameSummary("solution.py", lineno, code.co_name, line=line))
    diagnostic = traceback.TracebackException.from_exception(exc, lookup_lines=False)
    message = diagnostic.msg if isinstance(exc, SyntaxError) and isinstance(diagnostic.msg, str) else str(diagnostic)
    detail = "".join(diagnostic.format_exception_only()).strip()
    stack = "".join(traceback.format_list(frames))
    # Keep the innermost call and the exception when a deep stack exceeds the display limit.
    if len(stack) > 4096:
        stack = "…\n" + stack[-4096:]
    result = {"errorType": type(exc).__name__, "errorMessage": message[:4096],
              "error": (stack + detail[:4096]).strip()}
    if isinstance(exc, SyntaxError) and exc.filename == "solution.py" and exc.lineno:
        result["errorLine"] = exc.lineno
    elif frames:
        result["errorLine"] = frames[-1].lineno
    return result


def grade_case(source, number, method, checker, case, reference_output=False):
    capture = Output()
    result = {"passed": False, "actual": None, "error": None}
    exception_details = None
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
            args = copy.deepcopy(inputs)
            if number in (4, 33, 153, 238, 704, 1480) and "inputReadLimit" in case and not reference_output:
                measured = ReadBudget(case["inputReadLimit"])
                for i in range(2 if number == 4 else 1):
                    args[i] = SearchInput(args[i], measured)
            code = compiled(source)
            if "workLimit" in case and not reference_output:
                work = WorkMeter(code, case["workLimit"])
            with work or nullcontext():
                exec(code, namespace)
                value = invoke(namespace, number, method, args)
                if measured is not None:
                    measured.active = False  # Exclude the judge's own validation and display.
                if number and number != 739:
                    value = as_json(value)  # Include lazy iterators produced by the submission.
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
                if result["passed"] or reference_output:
                    encoded = json.dumps(value, allow_nan=False)
                    if reference_output or len(encoded) <= 8192:
                        result["actual"] = value
                    else:
                        result["actualPreview"] = reprlib.repr(value)
                else:
                    _failed_output(result, value, case.get("expected"))
            except (TypeError, ValueError, OverflowError, RecursionError):
                result["actualPreview"] = reprlib.repr(value)
    except BaseException as exc:
        exception_details = submission_error(exc, source)
        result["passed"] = False
    if measured is not None:
        result.update(inputReads=measured.reads, inputReadLimit=measured.limit)
        if measured.reads > measured.limit:
            result.update(
                passed=False, actual=None, reason="input-read-limit",
                error=f"Time limit exceeded (input read budget). Attempted {measured.reads} element reads "
                      f"with a limit of {measured.limit}.",
            )
    if work is not None:
        result["workSteps"] = work.steps
        if work.steps > work.limit:
            result.update(passed=False, actual=None, reason="work-limit",
                          error=f"Time limit exceeded (Python work budget). Used {work.steps:,} "
                                f"loop steps and calls with a limit of {work.limit:,}.")
    if exception_details is not None and "reason" not in result:
        result.update(exception_details)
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
