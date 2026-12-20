import test from 'node:test'; import assert from 'node:assert/strict';
import { judgeHit, summarize } from '../js/judge.js';
const T = [0, 1, 2, 3].map(i => ({ time: i * 0.5, bar: 0, beat: i, group: i < 2 ? 0 : 1 }));
test('on, early, late, stray', () => {
  assert.equal(judgeHit(0.52, T).verdict, 'on');
  assert.equal(judgeHit(0.43, T).verdict, 'early');
  assert.deepEqual(judgeHit(1.08, T), { target: 2, verdict: 'late', deltaMs: 80 });
  assert.equal(judgeHit(0.75, T), null);
});
test('latency offset (Bluetooth headphones)', () => assert.equal(judgeHit(1.2, T, { offsetMs: 200 }).verdict, 'on'));
test('summary finds the rushed group and the missed one', () => {
  const r = [{ target: 1, verdict: 'on', deltaMs: 0 }, { target: 2, verdict: 'early', deltaMs: -60 }, { target: 3, verdict: 'early', deltaMs: -70 }];
  assert.deepEqual(summarize(r, T), { total: 4, onTime: 1, rushGroup: 1, dragGroup: null, lostOne: 1 });
});
