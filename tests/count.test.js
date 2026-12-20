import test from 'node:test'; import assert from 'node:assert/strict';
import { countWords, groupStarts, groupOfBeat, groupColor } from '../js/count.js';
test('7/8 2+2+3 words', () => {
  const w = countWords('7-8', '2+2+3');
  assert.deepEqual(w.map(x => x.word), ['ONE','two','THREE','four','FIVE','six','seven']);
  assert.deepEqual(w.map(x => x.group), [0,0,1,1,2,2,2]);
});
test('15/4 counts to fifteen', () => assert.equal(countWords('15-4', '3+3+3+3+3').at(-1).word, 'fifteen'));
test('group starts', () => assert.deepEqual(groupStarts('3+2+2'), [0, 3, 5]));
test('group of beat', () => assert.equal(groupOfBeat('2+2+3', 6), 2));
test('colors cycle', () => { assert.equal(groupColor(0), '#FFB547'); assert.equal(groupColor(3), '#FFB547'); assert.equal(groupColor(4), '#4FD1C5'); });
