// Durable practice data for the desktop app, kept in one SQLite file.
//
// The renderer still speaks the small key/value vocabulary it used with
// localStorage (`submissions:<id>`, `draft:<id>`, `plan:<date>`, ...). This
// module maps those keys onto real tables so history can be queried, imported
// and migrated, and returns them as the same strings when the app loads.
const { DatabaseSync } = require('node:sqlite');

const migrations = [
  `CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
   CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
   CREATE TABLE submissions (
     id INTEGER PRIMARY KEY,
     problem_id TEXT NOT NULL,
     at INTEGER,
     accepted INTEGER NOT NULL,
     label TEXT,
     passed INTEGER,
     total INTEGER,
     code TEXT,
     extra TEXT
   );
   CREATE INDEX submissions_by_problem ON submissions (problem_id, at DESC);
   CREATE INDEX submissions_by_time ON submissions (at);
   CREATE TABLE solved (problem_id TEXT PRIMARY KEY, solved_at INTEGER);
   CREATE TABLE drafts (problem_id TEXT PRIMARY KEY, code TEXT NOT NULL, updated_at INTEGER NOT NULL);
   CREATE TABLE testcases (problem_id TEXT NOT NULL, kind TEXT NOT NULL, rows TEXT NOT NULL, PRIMARY KEY (problem_id, kind));
   CREATE TABLE plan_items (day TEXT NOT NULL, position INTEGER NOT NULL, problem_id TEXT NOT NULL, PRIMARY KEY (day, problem_id));
   CREATE TABLE clocks (problem_id TEXT PRIMARY KEY, state TEXT NOT NULL);`,
];

const knownRecordFields = new Set(['accepted', 'label', 'passed', 'total', 'at', 'code']);

function openStore(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON;');
  migrate(db);

  const sql = {
    setting: db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'),
    unsetSetting: db.prepare('DELETE FROM settings WHERE key = ?'),
    clearSubmissions: db.prepare('DELETE FROM submissions WHERE problem_id = ?'),
    submission: db.prepare('INSERT INTO submissions (problem_id, at, accepted, label, passed, total, code, extra) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'),
    solve: db.prepare('INSERT INTO solved (problem_id, solved_at) VALUES (?, ?) ON CONFLICT (problem_id) DO NOTHING'),
    unsolve: db.prepare('DELETE FROM solved WHERE problem_id = ?'),
    draft: db.prepare('INSERT INTO drafts (problem_id, code, updated_at) VALUES (?, ?, ?) ON CONFLICT (problem_id) DO UPDATE SET code = excluded.code, updated_at = excluded.updated_at'),
    undraft: db.prepare('DELETE FROM drafts WHERE problem_id = ?'),
    testcases: db.prepare('INSERT INTO testcases (problem_id, kind, rows) VALUES (?, ?, ?) ON CONFLICT (problem_id, kind) DO UPDATE SET rows = excluded.rows'),
    untestcases: db.prepare('DELETE FROM testcases WHERE problem_id = ? AND kind = ?'),
    clearPlanDay: db.prepare('DELETE FROM plan_items WHERE day = ?'),
    planItem: db.prepare('INSERT OR IGNORE INTO plan_items (day, position, problem_id) VALUES (?, ?, ?)'),
    clock: db.prepare('INSERT INTO clocks (problem_id, state) VALUES (?, ?) ON CONFLICT (problem_id) DO UPDATE SET state = excluded.state'),
    unclock: db.prepare('DELETE FROM clocks WHERE problem_id = ?'),
    meta: db.prepare('SELECT value FROM meta WHERE key = ?'),
    setMeta: db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'),
  };

  function transaction(work) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  // Writes one renderer key into its table. A value that does not have the
  // expected shape is kept verbatim in settings so nothing is silently lost.
  function write(key, value) {
    const [, kind, id] = /^(submissions|solved|draft|cases|published-cases|plan|clock-v2):(.+)$/.exec(key) ?? [];
    sql.unsetSetting.run(key);
    try {
      switch (kind) {
        case 'submissions': return writeSubmissions(id, JSON.parse(value));
        case 'solved':
          if (value !== 'yes') throw new TypeError('unexpected solved marker');
          return sql.solve.run(id, Date.now());
        case 'draft': return sql.draft.run(id, value, Date.now());
        case 'cases':
        case 'published-cases':
          if (!Array.isArray(JSON.parse(value))) throw new TypeError('testcases must be an array');
          return sql.testcases.run(id, kind, value);
        case 'plan': return writePlan(id, JSON.parse(value));
        case 'clock-v2':
          if (typeof JSON.parse(value) !== 'object') throw new TypeError('clock state must be an object');
          return sql.clock.run(id, value);
      }
    } catch {
      // Fall through to keep the raw value.
    }
    clear(kind, id);
    sql.setting.run(key, value);
  }

  function writeSubmissions(problemId, records) {
    if (!Array.isArray(records)) throw new TypeError('submissions must be an array');
    sql.clearSubmissions.run(problemId);
    // The renderer orders history newest first; insert oldest first so row ids
    // follow the order the submissions were made.
    for (const record of [...records].reverse()) {
      const extra = Object.fromEntries(Object.entries(record ?? {}).filter(([field]) => !knownRecordFields.has(field)));
      sql.submission.run(
        problemId,
        Number.isFinite(record?.at) ? record.at : null,
        record?.accepted ? 1 : 0,
        typeof record?.label === 'string' ? record.label : null,
        Number.isFinite(record?.passed) ? record.passed : null,
        Number.isFinite(record?.total) ? record.total : null,
        typeof record?.code === 'string' ? record.code : null,
        Object.keys(extra).length ? JSON.stringify(extra) : null,
      );
    }
  }

  function writePlan(day, ids) {
    if (!Array.isArray(ids) || !ids.every(id => typeof id === 'string')) throw new TypeError('plan must list problem ids');
    sql.clearPlanDay.run(day);
    ids.forEach((id, position) => sql.planItem.run(day, position, id));
    // Remember an explicitly emptied day so it still reads back as [].
    if (!ids.length) sql.setting.run('plan:' + day, '[]');
  }

  function clear(kind, id) {
    switch (kind) {
      case 'submissions': return sql.clearSubmissions.run(id);
      case 'solved': return sql.unsolve.run(id);
      case 'draft': return sql.undraft.run(id);
      case 'cases':
      case 'published-cases': return sql.untestcases.run(id, kind);
      case 'plan': return sql.clearPlanDay.run(id);
      case 'clock-v2': return sql.unclock.run(id);
    }
  }

  function snapshot() {
    const values = {};
    for (const { key, value } of db.prepare('SELECT key, value FROM settings').all()) values[key] = value;
    const histories = new Map();
    for (const row of db.prepare('SELECT * FROM submissions ORDER BY id DESC').all()) {
      const record = { ...(row.extra ? JSON.parse(row.extra) : {}), accepted: row.accepted === 1 };
      if (row.label !== null) record.label = row.label;
      if (row.passed !== null) record.passed = row.passed;
      if (row.total !== null) record.total = row.total;
      if (row.at !== null) record.at = row.at;
      if (row.code !== null) record.code = row.code;
      if (!histories.has(row.problem_id)) histories.set(row.problem_id, []);
      histories.get(row.problem_id).push(record);
    }
    for (const [id, records] of histories) values['submissions:' + id] = JSON.stringify(records);
    for (const { problem_id } of db.prepare('SELECT problem_id FROM solved').all()) values['solved:' + problem_id] = 'yes';
    for (const { problem_id, code } of db.prepare('SELECT problem_id, code FROM drafts').all()) values['draft:' + problem_id] = code;
    for (const { problem_id, kind, rows } of db.prepare('SELECT * FROM testcases').all()) values[kind + ':' + problem_id] = rows;
    const days = new Map();
    for (const { day, problem_id } of db.prepare('SELECT day, problem_id FROM plan_items ORDER BY day, position').all()) {
      if (!days.has(day)) days.set(day, []);
      days.get(day).push(problem_id);
    }
    for (const [day, ids] of days) values['plan:' + day] = JSON.stringify(ids);
    for (const { problem_id, state } of db.prepare('SELECT * FROM clocks').all()) values['clock-v2:' + problem_id] = state;
    return values;
  }

  return {
    file,
    snapshot,
    needsLegacyImport: () => !sql.meta.get('legacy-import'),
    set(key, value) {
      transaction(() => write(key, String(value)));
    },
    remove(key) {
      transaction(() => {
        const [, kind, id] = /^(submissions|solved|draft|cases|published-cases|plan|clock-v2):(.+)$/.exec(key) ?? [];
        clear(kind, id);
        sql.unsetSetting.run(key);
      });
    },
    // Copies the renderer's former localStorage once. Values already written to
    // this file win, so importing can never overwrite newer work.
    importLegacy(entries) {
      transaction(() => {
        if (sql.meta.get('legacy-import')) return;
        const existing = snapshot();
        for (const [key, value] of Object.entries(entries)) {
          if (typeof value === 'string' && !(key in existing)) write(key, value);
        }
        sql.setMeta.run('legacy-import', JSON.stringify({ at: Date.now(), keys: Object.keys(entries).length }));
      });
    },
    close: () => db.close(),
  };
}

function migrate(db) {
  const version = db.prepare('PRAGMA user_version').get().user_version;
  if (version > migrations.length) {
    throw new Error(`Practice data was written by a newer dheethcode (schema ${version}). Update the app to open it.`);
  }
  for (let next = version; next < migrations.length; next++) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec(migrations[next]);
      db.exec(`PRAGMA user_version = ${next + 1}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}

module.exports = { openStore, schemaVersion: migrations.length };
