// Progression data model. All functions return a new progression; chords keyed "bar-beat".
import { getMeter } from './meters.js';
import { groupStarts } from './count.js';
import { parseChordNum } from './theory.js';

export function newProgression(meterId) {
  const m = getMeter(meterId), now = Date.now();
  return {
    id: null, name: 'Untitled', meterId, grouping: m.groupings[0], key: 'Ab', tempo: m.tempo, bars: 2,
    layers: { drums: true, bass: true, count: true, click: false }, chords: {}, created: now, updated: now,
  };
}

export function setChord(p, bar, beat, num, notes) {
  if (!parseChordNum(num)) throw new Error(`Not a chord number: ${num}`);
  return { ...p, chords: { ...p.chords, [`${bar}-${beat}`]: notes ? { num, notes } : { num } } };
}

export function clearChord(p, bar, beat) {
  const { [`${bar}-${beat}`]: _, ...chords } = p.chords;
  return { ...p, chords };
}

export const setGrouping = (p, grouping) => ({ ...p, grouping });
export const setBars = (p, bars) => ({ ...p, bars: Math.max(1, Math.min(4, bars)) });

// The chord sounding at a position: the last one at or before it, wrapping from the last visible bar.
export function chordAt(p, bar, beat) {
  const n = getMeter(p.meterId).num;
  for (let back = 0; back < p.bars * n; back++) {
    let pos = bar * n + beat - back;
    pos = ((pos % (p.bars * n)) + p.bars * n) % (p.bars * n);
    const b = Math.floor(pos / n), bt = pos % n, c = p.chords[`${b}-${bt}`];
    if (c) return { ...c, startBar: b, startBeat: bt };
  }
  return null;
}

export function demoProgression(meterId, grouping) {
  let p = newProgression(meterId);
  if (grouping) p = setGrouping(p, grouping);
  const last = groupStarts(p.grouping).at(-1);
  p = setChord(setChord(p, 0, 0, '1maj9'), 0, last, '6m9');
  p = setChord(setChord(p, 1, 0, '4maj7'), 1, last, '4/5');
  return { ...p, name: 'Demo' };
}
