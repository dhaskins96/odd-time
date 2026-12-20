import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS } from '../js/songs.js';
import { METERS } from '../js/meters.js';

test('every meter has an entry (may be empty)', () => {
  for (const m of METERS) assert.ok(Array.isArray(SONGS[m.id]), m.id);
});

test('every song is verified and well-formed', () => {
  for (const [id, list] of Object.entries(SONGS)) {
    assert.ok(list.length <= 3, id);
    for (const s of list) {
      assert.ok(s.title && s.artist, `${id} ${s.title}`);
      assert.ok(s.sources.length >= 2 && s.sources.every(u => /^https:\/\//.test(u)), `${id} ${s.title}`);
      assert.match(s.spotifyId, /^[A-Za-z0-9]{22}$/);
      assert.ok(['whole', 'section'].includes(s.scope));
      if (s.scope === 'section') assert.match(s.start, /^\d+:\d\d$/);
      assert.ok(s.grouping === null || METERS.find(m => m.id === id).groupings.includes(s.grouping), `${id} ${s.title} grouping ${s.grouping}`);
    }
  }
});
