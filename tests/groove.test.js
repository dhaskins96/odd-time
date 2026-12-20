import test from 'node:test'; import assert from 'node:assert/strict';
import { groovePattern, bassLine } from '../js/groove.js';
import { groupStarts } from '../js/count.js';
import { setChord, newProgression } from '../js/progression.js';
const at = (h, b, s = 0) => h.filter(x => x.beat === b && x.sub === s).map(x => x.drum);
test('kick on 1', () => assert.ok(at(groovePattern('7-8', '2+2+3', 'pocket'), 0).includes('kick')));
test('every group start has kick or snare', () => {
  for (const g of ['2+2+3', '3+2+2']) for (const b of groupStarts(g)) {
    const d = at(groovePattern('7-8', g, 'pocket'), b); assert.ok(d.includes('kick') || d.includes('snare'), `${g} beat ${b}`);
  }
});
test('groupings sound different', () => assert.notDeepEqual(groovePattern('7-8', '2+2+3', 'pocket'), groovePattern('7-8', '3+2+2', 'pocket')));
test('4/4 has the backbeat on 2 and 4', () => { const h = groovePattern('4-4', '2+2', 'pocket'); assert.ok(at(h, 1).includes('snare') && at(h, 3).includes('snare')); });
test('light style: rim instead of snare', () => assert.ok(!groovePattern('7-8', '2+2+3', 'light').some(x => x.drum === 'snare')));
test('a hat on every beat', () => { const h = groovePattern('11-8', '3+3+3+2', 'pocket'); for (let b = 0; b < 11; b++) assert.ok(at(h, b).includes('hat'), `beat ${b}`); });
test('bass on group starts with the chord root', () => {
  const p = setChord(newProgression('7-8'), 0, 0, '1'); const b = bassLine(p, 0);
  assert.deepEqual(b.map(x => x.beat), [0, 2, 4]); assert.ok(b.every(x => x.midi % 12 === 8 && x.midi >= 28 && x.midi <= 43));
});
test('slash chord bass plays the slash note', () => {
  const p = setChord(newProgression('7-8'), 0, 0, '4/5'); assert.equal(bassLine(p, 0)[0].midi % 12, 3); // Eb in Ab
});
