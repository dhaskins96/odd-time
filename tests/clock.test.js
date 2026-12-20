import test from 'node:test'; import assert from 'node:assert/strict';
import { beatDur, Transport } from '../js/clock.js';
const fake = () => { let t = 0; return { clock: { now: () => t, setTimer: () => 1, clearTimer() {} }, set: v => { t = v; } }; };
test('beat duration', () => assert.equal(beatDur(120), 0.5));
test('schedules steps inside the look-ahead window', () => {
  const f = fake(), steps = [];
  const tr = new Transport({ ...f.clock, lookahead: 0.1 });
  tr.start({ startTime: 0.1, tempo: 120, beatsPerBar: 7, bars: 2, onStep: s => steps.push(s) });
  f.set(0.05); tr.tick(); f.set(0.55); tr.tick();
  assert.deepEqual(steps.map(s => s.time), [0.1, 0.6]);
});
test('bars loop', () => {
  const f = fake(), steps = [];
  const tr = new Transport({ ...f.clock, lookahead: 0.1 });
  tr.start({ startTime: 0, tempo: 600, beatsPerBar: 7, bars: 2, onStep: s => steps.push(s) });
  for (let t = 0; t <= 1.45; t += 0.025) { f.set(t); tr.tick(); } // normal timer cadence
  assert.equal(steps[14].bar, 0); assert.equal(steps[14].beat, 0); assert.equal(steps[7].bar, 1);
});
test('after a long pause (phone locked) missed steps are skipped, not burst', () => {
  const f = fake(), steps = [];
  const tr = new Transport({ ...f.clock, lookahead: 0.1 });
  tr.start({ startTime: 0, tempo: 120, beatsPerBar: 4, bars: 1, onStep: s => steps.push(s) });
  tr.tick(); const before = steps.length;
  f.set(30); tr.tick();
  assert.ok(steps.length - before <= 2, `burst of ${steps.length - before}`);
  assert.ok(steps.at(-1).time >= 30);
});
test('tempo change applies from the next bar', () => {
  const f = fake(), steps = [];
  const tr = new Transport({ ...f.clock, lookahead: 0.1 });
  tr.start({ startTime: 0, tempo: 60, beatsPerBar: 2, bars: 1, onStep: s => steps.push(s) });
  tr.setTempo(120);
  for (let t = 0; t <= 3; t += 0.025) { f.set(t); tr.tick(); }
  assert.deepEqual(steps.slice(0, 4).map(s => s.time), [0, 1, 2, 2.5]);
});
test('stop ends scheduling', () => {
  const f = fake(), steps = [];
  const tr = new Transport({ ...f.clock, lookahead: 0.1 });
  tr.start({ startTime: 0, tempo: 120, beatsPerBar: 4, bars: 1, onStep: s => steps.push(s) });
  tr.stop(); f.set(2); tr.tick(); assert.equal(steps.length, 1); assert.equal(tr.running, false);
});
