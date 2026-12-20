import { getMeter, groupSizes, numberWord } from './meters.js';

export const GROUP_COLORS = ['#FFB547', '#4FD1C5', '#F27EA9'];
export const groupColor = i => GROUP_COLORS[i % GROUP_COLORS.length];

export function groupStarts(g) {
  let at = 0;
  return groupSizes(g).map(s => (at += s) - s);
}

export function groupOfBeat(g, beat) {
  const starts = groupStarts(g);
  return starts.findLastIndex(s => s <= beat);
}

export function countWords(meterId, g) {
  const starts = new Set(groupStarts(g));
  return Array.from({ length: getMeter(meterId).num }, (_, i) => {
    const accent = starts.has(i), w = numberWord(i + 1);
    return { n: i + 1, word: accent ? w.toUpperCase() : w, accent, group: groupOfBeat(g, i) };
  });
}
