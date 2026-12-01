import { familyCases, series } from './family.js';
import { trace, letters } from './state-trace.js';
import { trieRules } from './generated-tries.js';
import { samplingRules } from './generated-sampling.js';

const rules = { ...trieRules, ...samplingRules };
function rule(id, label, limit, generate) {
  rules[id] = [label, limit, generate];
}
export const stateCases = (number) => familyCases(rules[number]);

rule(303, 'Overlapping ranges of alternating gains and losses', 9500, (n, a) => {
  const nums = series(n, (i) => (i % 2 ? -a : a));
  return trace('NumArray', [nums], (call) => {
    for (let left = 0; left < n; left++) {
      const right = Math.min(n - 1, left + ((left + a) % n));
      call('sumRange', [left, right], (right - left) % 2 ? 0 : nums[left]);
    }
  });
});
rule(901, 'A new high absorbs each descending run', 9500, (n, a) =>
  trace('StockSpanner', [], (call) => {
    for (let i = 0; i < n; i++) {
      const position = i % (a + 1);
      call('next', [2 * n + a + Math.floor(i / (a + 1)) - position], position ? 1 : i + 1);
    }
  }),
);
rule(295, 'Medians before and after each symmetric pair', 8500, (n, a) =>
  trace('MedianFinder', [], (call) => {
    for (let i = 0; i < n; i++) {
      call('addNum', [-a - i]);
      call('findMedian', [], -a);
      call('addNum', [a + i]);
      call('findMedian', [], 0);
    }
  }),
);
rule(155, 'Repeated minima survive the first removal', 3400, (n, a) =>
  trace('MinStack', [], (call) => {
    for (let i = 0; i < n; i++) {
      call('push', [-i - a]);
      call('push', [-i - a]);
    }
    for (let i = n - 1; i >= 0; i--) {
      call('pop');
      call('getMin', [], -i - a);
      call('top', [], -i - a);
      call('pop');
    }
  }),
);
for (const [id, name, peek] of [
  [232, 'MyQueue', 'peek'],
  [225, 'MyStack', 'top'],
]) {
  rule(id, 'Inspect and drain the entire structure', 32, (n, a) =>
    trace(name, [], (call) => {
      const nums = series(n, (i) => 1 + ((i + a) % 9));
      for (const num of nums) call('push', [num]);
      if (id === 225) nums.reverse();
      for (const num of nums) {
        call(peek, [], num);
        call('pop', [], num);
      }
      call('empty', [], true);
    }),
  );
}
rule(933, 'Dense bursts and the exact inclusive time boundary', 9700, (n, a) =>
  trace('RecentCounter', [], (call) => {
    const times = [];
    let start = 0,
      t = a;
    for (let i = 0; i < n; i++) {
      t += i % 9 === 8 ? 3000 : 1 + (a % 3);
      times.push(t);
      while (times[start] < t - 3000) start++;
      call('ping', [t], i - start + 1);
    }
  }),
);
for (const [id, name] of [
  [146, 'LRUCache'],
  [460, 'LFUCache'],
]) {
  rule(id, 'An extra insertion evicts the least-used oldest key', 2400, (n, a) =>
    trace(name, [n], (call) => {
      for (let i = 0; i < n; i++) call('put', [i, i + a]);
      // Visit all but the middle key. It alone has frequency one and the oldest access.
      const cold = a % n;
      for (let i = 0; i < n; i++) if (i !== cold) call('get', [i], i + a);
      call('put', [n, n + a]);
      call('get', [cold], -1);
      for (let i = 0; i <= n; i++) if (i !== cold) call('get', [i], i + a);
    }),
  );
}
rule(355, 'Merged chronological feeds and unfollow', 2600, (n, a) =>
  trace('Twitter', [], (call) => {
    const users = [1, 2, 3],
      recent = [];
    call('follow', [1, 2]);
    call('follow', [1, 3]);
    for (let i = 0; i < n; i++) {
      const user = users[(i + a) % 3],
        tweet = i + a;
      call('postTweet', [user, tweet]);
      recent.push({ user, tweet });
      if (i % 7 === 0)
        call(
          'getNewsFeed',
          [1],
          recent
            .slice(-10)
            .reverse()
            .map((x) => x.tweet),
        );
    }
    call('unfollow', [1, 2]);
    call(
      'getNewsFeed',
      [1],
      recent
        .filter((x) => x.user !== 2)
        .slice(-10)
        .reverse()
        .map((x) => x.tweet),
    );
  }),
);
rule(895, 'Frequency and recency on a fully drained stack', 3200, (n, a) =>
  trace('FreqStack', [], (call) => {
    for (let count = 0; count < 3; count++) for (let i = 0; i < n; i++) call('push', [i + a]);
    for (let count = 0; count < 3; count++) for (let i = n - 1; i >= 0; i--) call('pop', [], i + a);
  }),
);
for (const [id, name] of [
  [380, 'RandomizedSet'],
  [381, 'RandomizedCollection'],
]) {
  rule(id, 'Remove duplicate and distinct values before sampling survivors', 1600, (n, a) =>
    trace(name, [], (call) => {
      for (let i = 0; i < n; i++) {
        call('insert', [i + a], true);
        call('insert', [i + a], false);
      }
      for (let i = 0; i < n - 1; i++) {
        call('remove', [i + a], true);
        call('remove', [i + a], id === 381);
      }
      call('getRandom', [], n - 1 + a);
      call('remove', [n - 1 + a], true);
      call('remove', [n - 1 + a], id === 381);
      call('insert', [a], true);
      call('getRandom', [], a);
    }),
  );
}
rule(432, 'Distinct minima and maxima after key deletion', 3000, (n, a) =>
  trace('AllOne', [], (call) => {
    const first = letters(a),
      second = letters(a + 1);
    for (let i = 0; i < n; i++) call('inc', [first]);
    call('inc', [second]);
    call('getMinKey', [], second);
    call('getMaxKey', [], first);
    call('dec', [second]);
    for (let i = 0; i < n; i++) call('dec', [first]);
    call('getMinKey', [], '');
    call('getMaxKey', [], '');
  }),
);
for (const [id, name] of [
  [622, 'MyCircularQueue'],
  [641, 'MyCircularDeque'],
]) {
  rule(id, 'Reuse a full ring after reads and opposite-end removals', 300, (n, a) =>
    trace(name, [n], (call) => {
      const deque = id === 641,
        put = deque ? 'insertLast' : 'enQueue',
        drop = deque ? 'deleteFront' : 'deQueue';
      const front = deque ? 'getFront' : 'Front',
        rear = deque ? 'getRear' : 'Rear';
      for (let i = 0; i < n; i++) call(put, [i], true);
      call('isFull', [], true);
      call(put, [a], false);
      for (let i = 0; i < n; i++) {
        call(front, [], i);
        call(drop, [], true);
        call(put, [i + a], true);
        call(rear, [], i + a);
      }
      if (deque) {
        call('deleteLast', [], true);
        call('insertFront', [a], true);
        call(front, [], a);
      }
    }),
  );
}
rule(1472, 'Discard an entire forward branch after a new visit', 850, (n, a) =>
  trace('BrowserHistory', ['home.io'], (call) => {
    const page = (i) => letters(i + a) + '.io';
    for (let i = 0; i < n; i++) call('visit', [page(i)]);
    const steps = Math.min(n, 1 + (a % 100));
    call('back', [steps], steps === n ? 'home.io' : page(n - steps - 1));
    call('visit', ['branch.io']);
    call('forward', [100], 'branch.io');
    call('back', [1], steps === n ? 'home.io' : page(n - steps - 1));
  }),
);
rule(1396, 'Concurrent riders and independent reverse-route averages', 2100, (n, a) =>
  trace('UndergroundSystem', [], (call) => {
    for (let i = 0; i < n; i++) call('checkIn', [i + 1, 'A', i + 1]);
    for (let i = 0; i < n; i++) call('checkOut', [i + 1, 'B', n + a + 2 * i]);
    call('getAverageTime', ['A', 'B'], n + a - 1 + (n - 1) / 2);
    call('checkIn', [1, 'B', 4 * n + a]);
    call('checkOut', [1, 'A', 4 * n + 2 * a]);
    call('getAverageTime', ['B', 'A'], a);
  }),
);
rule(981, 'Lookups between consecutive timestamps and before creation', 2900, (n, a) =>
  trace('TimeMap', [], (call) => {
    const time = (i) => 2 * i + 2 + a,
      value = (i) => 'v' + (i + a);
    for (let i = 0; i < n; i++) call('set', ['key', value(i), time(i)]);
    call('get', ['key', time(0) - 1], '');
    for (let i = n - 1; i >= 0; i--) call('get', ['key', time(i) + 1], value(i));
  }),
);
rule(1146, 'Sparse and overwritten snapshot entries', 3200, (n, a) =>
  trace('SnapshotArray', [n], (call) => {
    for (let i = 0; i < n; i++) {
      call('set', [i, a]);
      call('set', [i, 2 * a + i]);
      call('snap', [], i);
    }
    for (let i = n - 1; i >= 0; i--) {
      call('get', [i, i], 2 * a + i);
      if (i) call('get', [i, i - 1], 0);
    }
  }),
);
rule(1352, 'Long identity runs separated by zeros', 3600, (n, a) =>
  trace('ProductOfNumbers', [], (call) => {
    for (let i = 0; i < n; i++) {
      call('add', [0]);
      call('add', [a]);
      call('add', [1]);
      call('getProduct', [2], a);
      call('getProduct', [3], 0);
    }
  }),
);
rule(1797, 'Exact expiry and timely renewal of interleaved tokens', 340, (n, a) =>
  trace('AuthenticationManager', [a + 2], (call) => {
    for (let i = 0; i < n; i++) {
      const t = 1 + i * (2 * a + 10),
        token = letters(i);
      call('generate', [token, t]);
      call('renew', [token, t + a], null);
      call('countUnexpiredTokens', [t + 2 * a + 1], 1);
      call('renew', [token, t + 2 * a + 2]);
      call('countUnexpiredTokens', [t + 2 * a + 3], 0);
    }
  }),
);
rule(284, 'Repeated peeks through the last iterator value', 240, (n, a) =>
  trace('PeekingIterator', [series(n, (i) => 1 + ((i + a) % 997))], (call) => {
    for (let i = 0; i < n; i++) {
      const value = 1 + ((i + a) % 997);
      call('peek', [], value);
      call('peek', [], value);
      call('next', [], value);
    }
    call('hasNext', [], false);
  }),
);
rule(341, 'Empty branches around nested signed values', 450, (n, a) => {
  const nums = series(n, (i) => i - a);
  return trace('NestedIterator', [nums.map((x) => [[], [[x]], []])], (call) => {
    for (const num of nums) {
      call('hasNext', [], true);
      call('hasNext', [], true);
      call('next', [], num);
    }
    call('hasNext', [], false);
  });
});
rule(1670, 'Front, middle and back removal across both parities', 320, (n, a) =>
  trace('FrontMiddleBackQueue', [], (call) => {
    const nums = [];
    for (let i = 0; i < n; i++) {
      const mode = i % 3,
        value = i + a;
      if (mode === 0) {
        call('pushFront', [value]);
        nums.unshift(value);
      } else if (mode === 1) {
        call('pushMiddle', [value]);
        nums.splice(Math.floor(nums.length / 2), 0, value);
      } else {
        call('pushBack', [value]);
        nums.push(value);
      }
    }
    for (let i = 0; i < n; i++) {
      if (i % 3 === 0) call('popMiddle', [], nums.splice(Math.floor((nums.length - 1) / 2), 1)[0]);
      else if (i % 3 === 1) call('popBack', [], nums.pop());
      else call('popFront', [], nums.shift());
    }
    call('popMiddle', [], -1);
  }),
);
rule(2013, 'Independent missing corners and duplicate frequencies', 800, (n, a) =>
  trace('DetectSquares', [], (call) => {
    for (let i = 0; i < n; i++) {
      call('add', [[a, a]]);
      call('add', [[a, a + 1]]);
      call('add', [[a + 1, a]]);
    }
    call('count', [[a + 1, a + 1]], n ** 3);
    call('count', [[a + 2, a + 1]], 0);
  }),
);
