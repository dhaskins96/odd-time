import test from 'node:test'; import assert from 'node:assert/strict';
import { setAudioSessionPlayback } from '../js/audio/engine.js';
test('asks iOS for playback audio so the silent switch does not mute it', () => {
  const nav = { audioSession: { type: 'auto' } }; setAudioSessionPlayback(nav); assert.equal(nav.audioSession.type, 'playback');
});
test('no audioSession: no throw', () => assert.doesNotThrow(() => setAudioSessionPlayback({})));
