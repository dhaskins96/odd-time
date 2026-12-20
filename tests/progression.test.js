import test from 'node:test'; import assert from 'node:assert/strict';
import { newProgression, setChord, clearChord, setGrouping, setBars, chordAt, demoProgression } from '../js/progression.js';
test('regrouping keeps chords on their beats', () => {
  let p = setChord(newProgression('7-8'), 0, 4, '6m9');
  p = setGrouping(p, '3+2+2');
  assert.equal(p.chords['0-4'].num, '6m9');
});
test('shrinking bars keeps the data for later', () => {
  let p = setBars(setChord(setBars(newProgression('7-8'), 4), 3, 0, '5'), 2);
  assert.equal(p.bars, 2); assert.equal(setBars(p, 4).chords['3-0'].num, '5');
});
test('chordAt carries across beats and wraps', () => {
  const p = setChord(newProgression('5-4'), 0, 0, '1');
  assert.equal(chordAt(p, 1, 3).num, '1');
});
test('chordAt wraps from the last bar into the first', () => {
  const p = setChord(newProgression('5-4'), 1, 2, '4');
  assert.equal(chordAt(p, 0, 0).num, '4');
});
test('chords in hidden bars do not sound', () => {
  const p = setBars(setChord(setBars(newProgression('5-4'), 4), 3, 0, '5'), 2);
  assert.equal(chordAt(p, 0, 0), null);
});
test('chordAt is null on an empty progression', () => assert.equal(chordAt(newProgression('7-8'), 0, 0), null));
test('clear', () => assert.equal(chordAt(clearChord(setChord(newProgression('7-8'), 0, 0, '1'), 0, 0), 0, 0), null));
test('demo for 7/8', () => {
  const d = demoProgression('7-8');
  assert.deepEqual(Object.keys(d.chords).sort(), ['0-0', '0-4', '1-0', '1-4']);
  assert.equal(d.key, 'Ab'); assert.equal(d.chords['1-4'].num, '4/5');
});
test('new progression defaults', () => {
  const p = newProgression('7-8');
  assert.equal(p.bars, 2); assert.equal(p.tempo, 168); assert.equal(p.grouping, '2+2+3');
  assert.deepEqual(p.layers, { drums: true, bass: true, count: true, click: false });
});
test('rejects a bad chord number', () => assert.throws(() => setChord(newProgression('7-8'), 0, 0, 'zz')));
