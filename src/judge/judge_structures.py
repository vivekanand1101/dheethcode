"""Construct and serialize the node types and judge-provided APIs used in the bank."""

from collections import deque
from contextlib import contextmanager


_case_list_nodes = None
_case_tree_nodes = None


@contextmanager
def linked_node_scope():
    # Releasing a long chain of Python objects recursively can exhaust the WASM stack.
    # Hold all original and returned nodes through judging, then unlink them iteratively.
    global _case_list_nodes, _case_tree_nodes
    previous = _case_list_nodes, _case_tree_nodes
    list_nodes = _case_list_nodes = []
    tree_nodes = _case_tree_nodes = []
    try:
        yield
    finally:
        _case_list_nodes, _case_tree_nodes = previous
        for node in list_nodes:
            node.next = None
        for node in tree_nodes:
            node.left = node.right = None


class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
        if _case_list_nodes is not None:
            _case_list_nodes.append(self)


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
        if _case_tree_nodes is not None:
            _case_tree_nodes.append(self)


class GraphNode:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = [] if neighbors is None else neighbors


class RandomNode:
    def __init__(self, x=0, next=None, random=None):
        self.val, self.next, self.random = x, next, random


class NaryNode:
    def __init__(self, val=None, children=None):
        self.val = val
        self.children = [] if children is None else children


class NestedInteger:
    def __init__(self, value):
        self.value = [NestedInteger(child) for child in value] if isinstance(value, list) else value

    def isInteger(self):
        return isinstance(self.value, int)

    def getList(self):
        return None if self.isInteger() else self.value

    def getInteger(self):
        return self.value if self.isInteger() else None


class Iterator:
    def __init__(self, items):
        self.items, self.index = items, 0

    def hasNext(self):
        return self.index < len(self.items)

    def next(self):
        if not self.hasNext():
            raise StopIteration
        self.index += 1
        return self.items[self.index - 1]


def make_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head


def linked_nodes(head):
    nodes, seen = [], set()
    while head is not None:
        if id(head) in seen:
            raise ValueError("Result contains a cycle in its next pointers.")
        seen.add(id(head))
        nodes.append(head)
        head = head.next
    return nodes


def make_tree(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    pending = deque([root])
    index = 1
    while index < len(values):
        parent = pending.popleft()
        for side in ("left", "right"):
            if index == len(values):
                break
            if values[index] is not None:
                child = TreeNode(values[index])
                setattr(parent, side, child)
                pending.append(child)
            index += 1
    return root


def tree_levels(root):
    values, seen = [], set()
    pending = deque([root])
    while pending:
        node = pending.popleft()
        if node is None:
            values.append(None)
        else:
            if id(node) in seen:
                raise ValueError("The returned tree contains a repeated node.")
            seen.add(id(node))
            values.append(node.val)
            pending.extend((node.left, node.right))
    while values and values[-1] is None:
        values.pop()
    return values


def tree_lookup(root):
    nodes = {}
    pending = [root]
    while pending:
        node = pending.pop()
        if node is not None:
            nodes[node.val] = node
            pending.extend((node.left, node.right))
    return nodes


def make_random_list(pairs):
    nodes = [RandomNode(val) for val, _ in pairs]
    for i, (_, index) in enumerate(pairs):
        nodes[i].next = nodes[i + 1] if i + 1 < len(nodes) else None
        nodes[i].random = nodes[index] if index is not None else None
    return nodes


def random_list_pairs(head, original):
    nodes = linked_nodes(head)
    indices = {id(node): i for i, node in enumerate(nodes)}
    if any(id(node) in indices for node in original):
        raise ValueError("The copy shares nodes with its input.")
    if any(node.random is not None and id(node.random) not in indices for node in nodes):
        raise ValueError("A random pointer leaves the copied list.")
    return [
        [node.val, indices[id(node.random)] if node.random is not None else None] for node in nodes
    ]


def make_graph(adj):
    nodes = [GraphNode(i + 1) for i in range(len(adj))]
    for node, row in zip(nodes, adj):
        node.neighbors = [nodes[n - 1] for n in row]
    return nodes


def graph_rows(root, original):
    if root is None:
        return []
    originals = {id(node) for node in original}
    pending, visited, rows = [root], set(), {}
    while pending:
        node = pending.pop()
        if id(node) in visited:
            continue
        if id(node) in originals:
            raise ValueError("The clone shares nodes with its input.")
        if node.val in rows:
            raise ValueError("Duplicate graph node value.")
        visited.add(id(node))
        rows[node.val] = sorted(n.val for n in node.neighbors)
        pending.extend(node.neighbors)
    if root.val != 1 or set(rows) != set(range(1, len(rows) + 1)):
        raise ValueError("Invalid clone node values.")
    return [rows[i] for i in range(1, len(rows) + 1)]


def make_nary(values):
    if not values or values[0] is None:
        return None
    root = NaryNode(values[0])
    parents = deque([root])
    for value in values[1:]:
        if value is None:
            parent = parents.popleft()
        else:
            child = NaryNode(value)
            parent.children.append(child)
            parents.append(child)
    return root
