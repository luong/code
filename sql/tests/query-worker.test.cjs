const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const initSqlJs = require('../vendor/sql-wasm.js');

const runtime = initSqlJs({locateFile: file => path.join(__dirname, '../vendor', file)});
async function restore(query) {
  const SQL = await runtime;
  let result;
  const context = vm.createContext({
    importScripts() {},
    initSqlJs: async () => SQL,
    postMessage(message) { result = message; }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../query-worker.js'), 'utf8'), context);
  await context.onmessage({data: {restore: true, query}});
  return result;
}

const childFirst = `
CREATE TABLE child (id INTEGER PRIMARY KEY, parent_id INTEGER REFERENCES parent(id));
INSERT INTO child VALUES (1, 7);
CREATE TABLE parent (id INTEGER PRIMARY KEY);
INSERT INTO parent VALUES (7);`;

test('restore accepts child data before the parent table, with or without COMMIT', async () => {
  const SQL = await runtime;
  for (const query of [childFirst, `BEGIN; ${childFirst} COMMIT;`, `BEGIN; ${childFirst}`]) {
    const result = await restore(query);
    assert.equal(result.error, undefined);
    const db = new SQL.Database(result.database);
    try {
      assert.deepEqual(db.exec('SELECT parent.id FROM child JOIN parent ON child.parent_id = parent.id')[0].values, [[7]]);
      assert.deepEqual(db.exec('PRAGMA foreign_key_check'), []);
    } finally { db.close(); }
  }
});

test('restore rejects invalid or missing foreign-key targets without exporting data', async () => {
  for (const query of [childFirst.replace('INSERT INTO parent VALUES (7);', ''),
    'CREATE TABLE child (parent_id REFERENCES missing(id)); INSERT INTO child VALUES (1);']) {
    const result = await restore(query);
    assert.ok(result.error);
    assert.equal(result.database, null);
  }
});

test('restore rejects empty files and invalid SQL', async () => {
  for (const query of ['', 'SELECT 1;', 'CREATE TABLE example(id); INVALID SQL;']) {
    const result = await restore(query);
    assert.ok(result.error);
    assert.equal(result.database, null);
  }
});
