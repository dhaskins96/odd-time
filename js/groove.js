// Drum and bass patterns that put the kick and snare where the groups start.
import { getMeter, groupSizes } from './meters.js';
import { groupStarts } from './count.js';
import { chordAt } from './progression.js';
import { parseChordNum, chordPcs } from './theory.js';

export function groovePattern(meterId, grouping, style = 'pocket') {
  const { num, unit } = getMeter(meterId);
  const sizes = groupSizes(grouping), starts = groupStarts(grouping);
  const hits = [];
  for (let b = 0; b < num; b++) {
    hits.push({ beat: b, sub: 0, drum: 'hat', vel: starts.includes(b) ? 0.7 : 0.45 });
    if (style === 'pocket' && unit === 4) hits.push({ beat: b, sub: 0.5, drum: 'hat', vel: 0.3 });
  }
  if (unit === 4 && sizes.every(s => s === 2)) {
    starts.forEach((s, i) => { hits.push({ beat: s, sub: 0, drum: 'kick', vel: i ? 0.8 : 1 }); hits.push({ beat: s + 1, sub: 0, drum: 'snare', vel: 0.9 }); });
  } else {
    starts.forEach((s, i) => {
      const last = i === starts.length - 1 && starts.length >= 3;
      const drum = i === 0 ? 'kick' : last || i % 2 === 1 ? 'snare' : 'kick';
      hits.push({ beat: s, sub: 0, drum, vel: i === 0 ? 1 : 0.85 });
      if (style === 'pocket' && sizes[i] === 3) hits.push({ beat: s + 2, sub: 0, drum: 'kick', vel: 0.35 });
    });
  }
  if (style === 'light') return hits.filter(h => h.drum !== 'kick' || (h.beat === 0 && h.sub === 0)).map(h => (h.drum === 'snare' ? { ...h, drum: 'rim' } : h));
  return hits;
}

// Bass plays the chord's bass note on every group start; dur in beats.
export function bassLine(p, bar) {
  const sizes = groupSizes(p.grouping);
  return groupStarts(p.grouping).flatMap((beat, i) => {
    const c = chordAt(p, bar, beat);
    if (!c) return [];
    const pc = c.notes ? Math.min(...c.notes) % 12 : chordPcs(parseChordNum(c.num), p.key).bass;
    return [{ beat, midi: 28 + ((pc - 4 + 12) % 12), dur: sizes[i] }];
  });
}
