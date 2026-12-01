import assert from 'node:assert/strict';
import test from 'node:test';
import {compare, localStatement} from './compare.mjs';

const sample = {number: 7, title: 'Test', params: ['v'], description: 'What is v?',
  examples: [{input: [true], expected: null, explanation: 'It is empty.'}], constraints: ['v ≤ 2']};

test('the saved node tree retains inline words and block boundaries', () => {
  const nodes = [{tag: 'p', children: ['Find the i', {tag: 'sup', children: ['th']}, ' entry.']},
    {tag: 'p', children: ['Constraints:']}, {tag: 'ul', children: [
      {tag: 'li', children: ['first']}, {tag: 'li', children: ['second']}]},
    {tag: 'img', alt: 'Illustration', image: 'data:image/png;base64,AAAA', children: []}];
  const local = localStatement(sample, {nodes});
  const ref = {title: 'Test', blocks: ['Find the ith entry.', 'Constraints:', 'first', 'second']};
  const result = compare(local, ref);
  assert.equal(result.whole_text_match, true);
  assert.equal(result.first_mismatch_token_1based, null);
  assert.equal(result.source_token_count, 10);
});

test('formatting, section order, follow-ups and a changed constraint have distinct verdicts', () => {
  const local = localStatement({...sample, publishedExamples: [sample.examples[0]]});
  const blocks = ['What is v?', 'Example 1:', 'Input: v=True', 'Output: None',
    'Explanation: It is empty.', 'Constraints:', 'v ≤ 2'];
  assert.equal(compare(local, {title: 'Test', blocks}).whole_text_match, true);
  const changed = compare(local, {title: 'Test', blocks: blocks.with(-1, 'v < 2')});
  assert.equal(changed.constraints_match, false);
  assert.equal(changed.examples_match, true);
  assert.equal(changed.first_mismatch_token_1based, 26);
  const reordered = compare(local, {title: 'Test', blocks: [blocks[0], ...blocks.slice(-2), ...blocks.slice(1,-2)]});
  assert.equal(reordered.examples_match, true);
  assert.equal(reordered.constraints_match, true);
  assert.equal(reordered.statement_body_match, false);
  const followUp = compare(local, {title: 'Test', blocks: [...blocks, 'Follow-up: Why?']});
  assert.equal(followUp.follow_up_match, false);
  assert.equal(followUp.constraints_match, true);
});

test('a title-only difference leaves the statement body intact', () => {
  const local = localStatement(sample);
  const result = compare(local, {...local, title: 'Test II'});
  assert.equal(result.whole_text_match, false);
  assert.equal(result.statement_body_match, true);
  assert.equal(result.first_mismatch_token_1based, 2);
});
