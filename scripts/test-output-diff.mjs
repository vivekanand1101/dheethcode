import assert from 'node:assert/strict';
import test from 'node:test';
import {diffCharacters} from '../src/workspace/output-diff.js';

test('aligns repeated empty strings with their expected values', () => {
  const expected = '[None, None, "bar", "bar", None, "bar2", "bar2"]';
  const returned = '[None, None, "", "", None, "", ""]';
  const runs = diffCharacters(expected, returned);
  assert.deepEqual(runs.filter(run => run.type === 'delete').map(run => run.text), ['bar', 'bar', 'bar2', 'bar2']);
  assert.equal(runs.some(run => run.type === 'insert'), false);
});

test('compares complete Unicode graphemes and preserves whitespace and empty sides', () => {
  for (const [a, b] of [['👩‍💻','👩‍🔬'], ['a\u0301','a\u0300'], ['👍🏻','👍🏾'], ['\r\n', '\n']]) {
    assert.deepEqual(diffCharacters('(' + a + ')', '(' + b + ')'), [
      {type: 'equal', text: '('}, {type: 'delete', text: a}, {type: 'insert', text: b}, {type: 'equal', text: ')'},
    ]);
  }
  assert.deepEqual(diffCharacters('', ''), []);
  assert.deepEqual(diffCharacters('', ' '), [{type: 'insert', text: ' '}]);
  assert.deepEqual(diffCharacters('a', ''), [{type: 'delete', text: 'a'}]);
});

test('small comparisons reconstruct both originals with a shortest edit script', () => {
  const strings = [''];
  for (let i = 0; i < 31; i++) strings.push(strings[i] + 'a', strings[i] + 'b');
  for (const a of strings) for (const b of strings) {
    const runs = diffCharacters(a, b);
    assert.equal(runs.filter(r => r.type !== 'insert').map(r => r.text).join(''), a);
    assert.equal(runs.filter(r => r.type !== 'delete').map(r => r.text).join(''), b);
    const costs = Array.from({length: b.length + 1}, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let diagonal = costs[0];
      costs[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const above = costs[j];
        costs[j] = a[i - 1] === b[j - 1] ? diagonal : 1 + Math.min(above, costs[j - 1]);
        diagonal = above;
      }
    }
    assert.equal(runs.reduce((n, r) => n + (r.type === 'equal' ? 0 : r.text.length), 0), costs[b.length]);
  }
});

test('keeps long matching ends and safely bounds unrelated interiors', () => {
  const prefix = '0, '.repeat(100_000), suffix = ']';
  assert.deepEqual(diffCharacters(prefix + '90]', prefix + '93]'), [
    {type: 'equal', text: prefix + '9'}, {type: 'delete', text: '0'},
    {type: 'insert', text: '3'}, {type: 'equal', text: suffix},
  ]);
  const a = 'a'.repeat(100_000), b = 'b'.repeat(100_000);
  assert.deepEqual(diffCharacters(prefix + a + suffix, prefix + b + suffix), [
    {type: 'equal', text: prefix}, {type: 'delete', text: a}, {type: 'insert', text: b}, {type: 'equal', text: suffix},
  ]);
});
