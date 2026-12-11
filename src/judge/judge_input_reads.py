"""Count ordinary list reads for search problems with a logarithmic work requirement."""

import copy
import operator
import sys


class InputReadLimit(Exception):
    pass


class ReadBudget:
    def __init__(self, limit):
        self.limit = limit
        self.reads = 0
        self.active = True

    def charge(self, count):
        if self.active:
            if self.reads <= self.limit:
                self.reads += count
            if self.reads > self.limit:
                raise InputReadLimit


class SearchInput(list):
    """All arrays in the same search share one allowance for element reads."""

    def __init__(self, values, budget):
        super().__init__(values)
        self._charge = budget.charge

    def __getitem__(self, key):
        if isinstance(key, slice):
            self._charge(len(range(*key.indices(len(self)))))
            return super().__getitem__(key)
        value = super().__getitem__(key)
        self._charge(1)
        return value

    def __iter__(self):
        for value in super().__iter__():
            self._charge(1)
            yield value

    def __reversed__(self):
        for value in super().__reversed__():
            self._charge(1)
            yield value

    def __contains__(self, item):
        return any(value is item or value == item for value in self)

    def index(self, item, start=0, stop=sys.maxsize, /):
        bounds = slice(operator.index(start), operator.index(stop)).indices(len(self))
        for index in range(*bounds):
            value = self[index]
            if value is item or value == item:
                return index
        raise ValueError(f"{item!r} is not in list")

    def count(self, item, /):
        return sum(value is item or value == item for value in self)

    def copy(self):
        self._charge(len(self))
        return super().copy()

    __copy__ = copy

    def __deepcopy__(self, memo):
        self._charge(len(self))
        result = []
        memo[id(self)] = result
        result.extend(copy.deepcopy(value, memo) for value in super().__iter__())
        return result

    def __add__(self, other):
        if not isinstance(other, list):
            return NotImplemented
        self._charge(len(self))
        if isinstance(other, SearchInput):
            other._charge(len(other))
        return list.__add__(self, other)

    def __radd__(self, other):
        if not isinstance(other, list):
            return NotImplemented
        self._charge(len(self))
        return list.__add__(other, self)

    def __mul__(self, copies):
        copies = operator.index(copies)
        self._charge(len(self) * max(copies, 0))
        return list.__mul__(self, copies)

    __rmul__ = __mul__

    def __imul__(self, copies):
        copies = operator.index(copies)
        self._charge(len(self) * max(0, copies - 1))
        return super().__imul__(copies)

    def __iadd__(self, values):
        self.extend(values)
        return self

    def extend(self, values, /):
        if values is self:
            self._charge(len(self))
        return super().extend(values)

    def sort(self, *, key=None, reverse=False):
        self._charge(len(self))
        return super().sort(key=key, reverse=reverse)

    def reverse(self):
        self._charge(len(self))
        return super().reverse()

    def pop(self, index=-1, /):
        size = len(self)
        index = operator.index(index)
        value = super().pop(index)
        self._charge(size - (index if index >= 0 else size + index))
        return value

    def insert(self, index, value, /):
        start, _, _ = slice(operator.index(index), None).indices(len(self))
        self._charge(len(self) - start)
        super().insert(start, value)

    def __delitem__(self, key):
        size = len(self)
        if isinstance(key, slice):
            positions = range(*key.indices(size))
            if positions:
                self._charge(size - min(positions[0], positions[-1]))
            return super().__delitem__(key)
        index = operator.index(key)
        super().__delitem__(index)
        self._charge(size - (index if index >= 0 else size + index))

    def __setitem__(self, key, value):
        if not isinstance(key, slice):
            return super().__setitem__(key, value)
        # A size-changing slice assignment shifts the trailing elements as well.
        start, stop, step = key.indices(len(self))
        positions = range(start, stop, step)
        replacement = list(value)
        if step == 1 and len(positions) != len(replacement):
            self._charge(len(self) - start)
        elif len(positions) == len(replacement):
            self._charge(len(positions))
        return super().__setitem__(key, replacement)

    def clear(self):
        self._charge(len(self))
        super().clear()

    def remove(self, item, /):
        del self[self.index(item)]

    def __repr__(self):
        self._charge(len(self))
        return super().__repr__()

    def _compare(self, other, op):
        if not isinstance(other, list):
            return NotImplemented
        if self is other or op in (operator.eq, operator.ne) and len(self) != len(other):
            return op(len(self), len(other))
        for i in range(min(len(self), len(other))):
            a, b = self[i], other[i]
            if a is not b and a != b:
                return op(a, b)
        return op(len(self), len(other))

    def __eq__(self, other):
        return self._compare(other, operator.eq)

    def __ne__(self, other):
        return self._compare(other, operator.ne)

    def __lt__(self, other):
        return self._compare(other, operator.lt)

    def __le__(self, other):
        return self._compare(other, operator.le)

    def __gt__(self, other):
        return self._compare(other, operator.gt)

    def __ge__(self, other):
        return self._compare(other, operator.ge)
