import test from 'node:test'; import assert from 'node:assert/strict';
import { createStore } from '../js/store.js';
import { newProgression } from '../js/progression.js';
const mem = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
test('save, list, reload', () => {
  const s = mem(); const id = createStore(s).save(newProgression('7-8'));
  assert.equal(createStore(s).get(id).meterId, '7-8'); assert.equal(createStore(s).list('7-8').length, 1);
});
test('unreadable saved data opens empty, without throwing', () => assert.deepEqual(createStore(mem({ 'oddtime.v1': '{oops' })).list(), []));
test('storage that throws still works in memory', () => {
  const bad = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const st = createStore(bad); const id = st.save(newProgression('5-4'));
  assert.equal(st.get(id).meterId, '5-4');
});
test('bad backup changes nothing', () => {
  const s = mem(); const st = createStore(s); st.save(newProgression('7-8'));
  assert.equal(st.importText('hello').added, 0); assert.ok(st.importText('hello').error);
  assert.equal(st.list().length, 1);
});
test('backup round trip skips duplicates', () => {
  const a = createStore(mem()); a.save(newProgression('7-8')); const text = a.exportText();
  const b = createStore(mem()); assert.equal(b.importText(text).added, 1); assert.equal(b.importText(text).added, 0);
});
test('backup entries with bad chords or meters are skipped', () => {
  const good = newProgression('7-8'); good.id = 'g';
  const bad = { ...newProgression('7-8'), id: 'b', chords: { '0-0': { num: 'zz' } } };
  const alien = { ...newProgression('7-8'), id: 'a', meterId: '3-4' };
  const text = JSON.stringify({ v: 1, progressions: [good, bad, alien] });
  assert.equal(createStore(mem()).importText(text).added, 1);
});
test('remove, visited, latency', () => {
  const st = createStore(mem()); const id = st.save(newProgression('7-8'));
  st.remove(id); assert.equal(st.list().length, 0);
  st.markVisited('7-8'); assert.deepEqual(st.visited(), ['7-8']);
  st.setLatencyMs(180); assert.equal(st.latencyMs(), 180);
});
test('a broken saved draft is dropped, not handed to Write', () => {
  const bad = { ...newProgression('7-8'), chords: { '0-0': { num: 'zz' } } };
  assert.equal(createStore(mem({ 'oddtime.v1': JSON.stringify({ v: 1, progressions: [], draft: bad }) })).draft(), null);
  const s = createStore(mem()); s.setDraft(newProgression('7-8')); assert.equal(s.draft().meterId, '7-8');
});
test('backup entries with a bad key, tempo or bar count are skipped', () => {
  const ok = { ...newProgression('7-8'), id: 'a' };
  const text = JSON.stringify({ progressions: [ok, { ...ok, id: 'b', key: 'H' }, { ...ok, id: 'c', bars: 99 }, { ...ok, id: 'd', tempo: 'fast' }] });
  assert.equal(createStore(mem()).importText(text).added, 1);
});
