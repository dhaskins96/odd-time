import test from 'node:test'; import assert from 'node:assert/strict';
import { toAudioTime, handFor, ChordCapture, InputHub } from '../js/input.js';
test('event time converts to audio time', () => assert.ok(Math.abs(toAudioTime(1000, 1050, 10) - 9.95) < 1e-9));
test('hands', () => { assert.equal(handFor('midi', 59), 'L'); assert.equal(handFor('midi', 60), 'R'); assert.equal(handFor('key', 'KeyJ'), 'R'); assert.equal(handFor('key', 'KeyF'), 'L'); assert.equal(handFor('pad', 'L'), 'L'); });
test('chord capture emits once per gesture', () => {
  const got = []; const c = new ChordCapture({ onChord: n => got.push(n) });
  c.noteOn(60, 0); c.noteOn(64, 20); c.noteOn(67, 40); c.flush(200);
  assert.deepEqual(got, [[60, 64, 67]]); c.flush(400); assert.equal(got.length, 1);
});
test('chord capture emits when all keys are released early', () => {
  const got = []; const c = new ChordCapture({ onChord: n => got.push(n) });
  c.noteOn(60, 0); c.noteOn(64, 5); c.noteOn(67, 10); c.noteOff(60, 50); c.noteOff(64, 50); c.noteOff(67, 60);
  assert.deepEqual(got, [[60, 64, 67]]);
});
test('two notes is not a chord', () => { const got = []; const c = new ChordCapture({ onChord: n => got.push(n) }); c.noteOn(60, 0); c.noteOn(67, 5); c.flush(300); assert.equal(got.length, 0); });
test('unplugging the keyboard switches to tap mode and back', () => {
  const inputs = new Map([['a', { name: 'Yamaha P-125', onmidimessage: null }]]);
  const access = { inputs, onstatechange: null };
  const hub = new InputHub({ midiAccess: access }); const modes = []; hub.on('mode', m => modes.push(m));
  assert.equal(hub.mode, 'midi'); assert.equal(hub.deviceName, 'Yamaha P-125');
  inputs.clear(); access.onstatechange({ port: { type: 'input', state: 'disconnected' } });
  inputs.set('b', { name: 'Keystation', onmidimessage: null }); access.onstatechange({ port: { type: 'input', state: 'connected' } });
  assert.deepEqual(modes, ['tap', 'midi']); assert.equal(hub.deviceName, 'Keystation');
});
test('no Web MIDI (iPhone) means tap mode', () => assert.equal(new InputHub({ midiAccess: null }).mode, 'tap'));
test('MIDI note-on becomes a hit and a note; velocity 0 is a note-off', () => {
  const inp = { name: 'K', onmidimessage: null };
  const hub = new InputHub({ midiAccess: { inputs: new Map([['k', inp]]), onstatechange: null }, toTime: ts => ts / 1000 });
  const hits = [], notes = []; hub.on('hit', h => hits.push(h)); hub.on('note', n => notes.push(n));
  inp.onmidimessage({ data: [0x90, 48, 100], timeStamp: 500 });
  inp.onmidimessage({ data: [0x90, 48, 0], timeStamp: 600 });
  assert.deepEqual(hits, [{ hand: 'L', note: 48, velocity: 100 / 127, time: 0.5 }]);
  assert.deepEqual(notes.map(n => n.type), ['on', 'off']);
});
