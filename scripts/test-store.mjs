import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

const { openStore, schemaVersion } = createRequire(import.meta.url)('../desktop/store.cjs');
const directory = await mkdtemp(path.join(tmpdir(), 'dheethcode-store-'));
after(() => rm(directory, { recursive: true, force: true }));
let count = 0;
const fresh = () => openStore(path.join(directory, `practice-${count++}.sqlite`));

test('round-trips every renderer key through real tables', () => {
  const store = fresh();
  const history = [
    { accepted: true, label: 'Accepted', passed: 9, total: 9, at: 2000, code: 'second' },
    { accepted: false, label: 'Wrong Answer', passed: 3, total: 9, at: 1000, code: 'first', note: 'kept' },
  ];
  const values = {
    'submissions:two-sum': JSON.stringify(history),
    'solved:two-sum': 'yes',
    'draft:two-sum': 'class Solution:\n    pass',
    'cases:two-sum': JSON.stringify([['[1]', '1']]),
    'published-cases:two-sum': JSON.stringify([['[2]', '2']]),
    'plan:2026-12-11': JSON.stringify(['two-sum', 'lru-cache']),
    'clock-v2:two-sum': JSON.stringify({ mode: 'stopwatch', duration: 60000, elapsed: 5, started: null }),
    'vim-enabled': 'yes',
    active: 'two-sum',
  };
  for (const [key, value] of Object.entries(values)) store.set(key, value);
  const snapshot = store.snapshot();
  for (const [key, value] of Object.entries(values)) {
    if (key.startsWith('submissions:')) assert.deepEqual(JSON.parse(snapshot[key]), history);
    else assert.equal(snapshot[key], value, key);
  }
  store.close();

  const db = new DatabaseSync(store.file);
  assert.equal(db.prepare('SELECT count(*) n FROM submissions WHERE problem_id = ?').get('two-sum').n, 2);
  assert.equal(db.prepare('SELECT code FROM submissions ORDER BY at DESC LIMIT 1').get().code, 'second');
  assert.equal(db.prepare('SELECT count(*) n FROM settings WHERE key LIKE ?').get('submissions:%').n, 0);
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, schemaVersion);
  db.close();
});

test('keeps malformed values verbatim instead of dropping them', () => {
  const store = fresh();
  store.set('submissions:two-sum', 'not json');
  store.set('plan:2026-12-11', '{"oops":1}');
  assert.equal(store.snapshot()['submissions:two-sum'], 'not json');
  assert.equal(store.snapshot()['plan:2026-12-11'], '{"oops":1}');
  store.set('submissions:two-sum', '[]');
  store.set('plan:2026-12-11', '[]');
  assert.equal(store.snapshot()['submissions:two-sum'], undefined);
  assert.equal(store.snapshot()['plan:2026-12-11'], '[]');
  store.close();
});

test('removes keys from their tables', () => {
  const store = fresh();
  store.set('draft:a', 'x');
  store.set('clock-v1', '{}');
  store.remove('draft:a');
  store.remove('clock-v1');
  assert.deepEqual(store.snapshot(), {});
  store.close();
});

test('imports localStorage once without overwriting newer data', () => {
  const store = fresh();
  assert.equal(store.needsLegacyImport(), true);
  store.set('draft:a', 'newer');
  store.importLegacy({ 'draft:a': 'older', 'solved:a': 'yes' });
  assert.equal(store.needsLegacyImport(), false);
  store.importLegacy({ 'draft:b': 'ignored' });
  assert.deepEqual(store.snapshot(), { 'draft:a': 'newer', 'solved:a': 'yes' });
  store.close();
});

test('refuses a file written by a newer schema', () => {
  const file = path.join(directory, 'future.sqlite');
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA user_version = ${schemaVersion + 1}`);
  db.close();
  assert.throws(() => openStore(file), /newer dheethcode/);
});

test('survives reopening the same file', () => {
  const file = path.join(directory, 'reopen.sqlite');
  const first = openStore(file);
  first.set('draft:a', 'kept');
  first.close();
  const second = openStore(file);
  assert.equal(second.snapshot()['draft:a'], 'kept');
  second.close();
});
