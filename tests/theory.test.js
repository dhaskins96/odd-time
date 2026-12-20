import test from 'node:test'; import assert from 'node:assert/strict';
import { parseChordNum as p, formatChordNum, chordName, chordPcs, voicing, detectChord } from '../js/theory.js';
test('parse', () => {
  assert.deepEqual(p('6m9'), { degree: 6, acc: 0, quality: 'm9', bass: null });
  assert.deepEqual(p('4/5'), { degree: 4, acc: 0, quality: '', bass: { degree: 5, acc: 0 } });
  assert.deepEqual(p('b7'), { degree: 7, acc: -1, quality: '', bass: null });
  assert.equal(p('x'), null); assert.equal(p('8'), null); assert.equal(p('1zz'), null);
});
test('round trip', () => { for (const s of ['1','2m7','4/5','b7','#4dim7','1/3','5sus4']) assert.equal(formatChordNum(p(s)), s); });
test('names', () => {
  assert.equal(chordName(p('6m9'), 'Ab'), 'Fm9');
  assert.equal(chordName(p('4/5'), 'Ab'), 'Db/Eb');
  assert.equal(chordName(p('b7'), 'C'), 'Bb');
  assert.equal(chordName(p('2m7'), 'E'), 'F#m7');
  assert.equal(chordName(p('1maj9'), 'Ab'), 'Abmaj9');
});
test('pitch classes', () => {
  assert.deepEqual(chordPcs(p('1maj7'), 'C'), { root: 0, pcs: [0, 4, 7, 11], bass: 0 });
  assert.equal(chordPcs(p('4/5'), 'C').bass, 7);
});
test('voicing: range, size, colour tones', () => {
  const v = voicing(p('1maj7'), 'C');
  assert.ok(v.every(n => n >= 36 && n <= 79)); assert.ok(v.length >= 4);
  assert.ok(v.some(n => n % 12 === 4) && v.some(n => n % 12 === 11)); // 3rd and 7th
});
test('voicing leads smoothly from the previous chord', () => {
  const a = voicing(p('1maj7'), 'C'), b = voicing(p('4maj7'), 'C', a);
  const hi = x => x.filter(n => n >= 55);
  const move = hi(b).reduce((s, n, i) => s + Math.abs(n - (hi(a)[i] ?? n)), 0);
  assert.ok(move <= 8, `moved ${move}`);
});
test('slash chord puts the bass note lowest', () => {
  const v = voicing(p('4/5'), 'C'); assert.equal(v[0] % 12, 7);
});
test('detect', () => {
  assert.equal(detectChord([56, 60, 63, 67], 'Ab'), '1maj7');
  assert.equal(detectChord([51, 61, 65, 68], 'Ab'), '4/5');
  assert.equal(detectChord([53, 56, 60, 63], 'Ab'), '6m7');
  assert.equal(detectChord([60], 'C'), null);
  assert.equal(detectChord([60, 64], 'C'), null);
});
test('detect a non-diatonic chord', () => assert.equal(detectChord([58, 62, 65], 'C'), 'b7'));
