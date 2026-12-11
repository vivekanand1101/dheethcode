"""Measure Python calls and loop back-edges in the submitted code on marked cases."""

import sys
from types import CodeType


class WorkLimitExceeded(Exception):
    pass


class WorkMeter:
    def __init__(self, code, limit):
        self.codes = []
        pending = [code]
        while pending:
            current = pending.pop()
            self.codes.append(current)
            pending.extend(value for value in current.co_consts if isinstance(value, CodeType))
        self.limit = limit
        self.steps = 0

    def step(self, *_):
        self.steps += 1
        if self.steps > self.limit:
            raise WorkLimitExceeded

    def jump(self, code, offset, destination):
        if destination <= offset:
            self.step()

    def __enter__(self):
        monitor = sys.monitoring
        events = monitor.events
        # The worker owns its interpreter. Pick a free slot so native coverage and debuggers can coexist.
        self.tool = next(i for i in range(5, -1, -1) if monitor.get_tool(i) is None)
        monitor.use_tool_id(self.tool, "practice-work")
        # CPython 3.14 split BRANCH into two events.
        branches = (events.BRANCH_LEFT, events.BRANCH_RIGHT) if hasattr(events, "BRANCH_LEFT") else (events.BRANCH,)
        self.events = [(events.PY_START, self.step), (events.JUMP, self.jump)] + [(event, self.jump) for event in branches]
        mask = 0
        for event, callback in self.events:
            monitor.register_callback(self.tool, event, callback)
            mask |= event
        for code in self.codes:
            monitor.set_local_events(self.tool, code, mask)
        return self

    def __exit__(self, *_):
        monitor = sys.monitoring
        for code in self.codes:
            monitor.set_local_events(self.tool, code, 0)
        for event, _ in self.events:
            monitor.register_callback(self.tool, event, None)
        monitor.free_tool_id(self.tool)
