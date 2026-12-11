"""Bounded, reproducible distribution checks for the bank's randomized Submit fixtures."""

from collections import Counter
from itertools import permutations
from math import sqrt
import random

from judge_structures import make_list


def experiment(number, namespace):
    if number in (380, 381):
        values = [3, 9, 18] if number == 380 else [3, 9, 9, 9]
        instance = namespace["RandomizedSet" if number == 380 else "RandomizedCollection"]()
        for n in values:
            instance.insert(n)
        return instance.getRandom, Counter(values)

    cls = namespace["Solution"]
    if number == 382:
        values = [6, 13, 13, 25]
        return cls(make_list(values)).getRandom, Counter(values)
    if number == 384:
        nums = [1, 2, 3]
        instance = cls(nums[:])
        return lambda: tuple(instance.shuffle()), Counter(permutations(nums))
    if number == 398:
        instance = cls([17, 23, 17, 17, 23])
        return lambda: instance.pick(17), Counter([0, 2, 3])
    if number == 470:
        return cls().rand10, Counter(range(1, 11))
    if number == 478:
        x, y, radius = 5.0, -3.0, 3.5
        instance = cls(radius, x, y)

        def region():
            a, b = instance.randPoint()
            distance2 = (a - x) ** 2 + (b - y) ** 2
            if not distance2 <= radius**2 * (1 + 1e-10):
                return "outside disk"
            return a >= x, b >= y, distance2 <= radius**2 / 4

        # Half-radius disk has one fourth the area. Each quadrant is equally likely.
        return region, {
            (east, north, inner): 1 if inner else 3
            for east in (True, False)
            for north in (True, False)
            for inner in (True, False)
        }
    if number == 497:
        instance = cls([[-2, 0, -2, 0], [5, 2, 7, 2]])
        return lambda: tuple(instance.pick()), Counter([(-2, 0), (5, 2), (6, 2), (7, 2)])
    if number == 519:
        instance = cls(1, 3)

        def full_matrix():
            instance.reset()
            return tuple(tuple(instance.flip()) for _ in range(3))

        return full_matrix, Counter(permutations([(0, 0), (0, 1), (0, 2)]))
    if number == 528:
        weights = [1, 3, 6]
        return cls(weights[:]).pickIndex, dict(enumerate(weights))
    if number == 710:
        return cls(7, [0, 3, 6]).pick, Counter([1, 2, 4, 5])
    raise ValueError(f"No sampling experiment for {number}")


def distribution_error(number, namespace):
    state = random.getstate()
    random.seed(7039 + number)
    try:
        draw, weights = experiment(number, namespace)
        counts = Counter()
        total = 2048
        for _ in range(total):
            outcome = draw()
            if outcome not in weights:
                return f"Sampling check returned an invalid outcome: {outcome!r}."
            counts[outcome] += 1
        mass = sum(weights.values())
        for outcome, weight in weights.items():
            p = weight / mass
            mean = total * p
            # Eight standard deviations allow normal variation across correct algorithms.
            if abs(counts[outcome] - mean) > 8 * sqrt(total * p * (1 - p)):
                return (
                    f"Sampling check observed {outcome!r} {counts[outcome]} times in "
                    f"{total} draws; the expected count is about {round(mean)}."
                )
        return None
    finally:
        random.setstate(state)
