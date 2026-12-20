import test from 'node:test'; import assert from 'node:assert/strict';
import { METERS, getMeter, PATH, groupSizes } from '../js/meters.js';
const IDS = ['4-4','5-4','6-4','7-4','8-4','9-4','10-4','11-4','12-4','13-4','14-4','15-4','5-8','6-8','7-8','9-8','10-8','11-8','12-8','13-8','14-8','15-8'];
test('exactly the 22 meters', () => assert.deepEqual(METERS.map(m => m.id).sort(), [...IDS].sort()));
test('every grouping sums to the numerator and uses only 2s and 3s', () => {
  for (const m of METERS) for (const g of m.groupings) {
    assert.equal(groupSizes(g).reduce((a, b) => a + b, 0), m.num, `${m.id} ${g}`);
    assert.ok(groupSizes(g).every(s => s === 2 || s === 3));
  }
});
test('1 to 4 groupings each', () => { for (const m of METERS) assert.ok(m.groupings.length >= 1 && m.groupings.length <= 4); });
test('7/8 default grouping is 2+2+3', () => assert.equal(getMeter('7-8').groupings[0], '2+2+3'));
test('path covers every meter once, starting 4/4 then 6/8', () => {
  assert.deepEqual([...PATH].sort(), [...IDS].sort()); assert.deepEqual(PATH.slice(0, 2), ['4-4', '6-8']);
});
test('default tempo by unit', () => { assert.equal(getMeter('5-4').tempo, 84); assert.equal(getMeter('7-8').tempo, 168); });
test('plain explanation', () => assert.equal(getMeter('7-8').explain, 'Seven eighth notes a bar, usually felt as two, two, three.'));
