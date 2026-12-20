// Chords as numbers in a key ("6m9", "4/5", "b7") ⇄ names ("Fm9", "Db/Eb", "Bb"), voicings and detection.

export const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SHARP_KEYS = new Set(['G', 'D', 'A', 'E', 'B']);
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALE = [0, 2, 4, 5, 7, 9, 11];

const TEMPLATES = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
  9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14],
  11: [0, 4, 7, 10, 14, 17], m11: [0, 3, 7, 10, 14, 17], 13: [0, 4, 7, 10, 14, 21],
  sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], add9: [0, 4, 7, 14],
  dim: [0, 3, 6], dim7: [0, 3, 6, 9], aug: [0, 4, 8],
};
export const QUALITIES = ['', 'm', '7', 'maj7', 'm7', '9', 'maj9', 'm9', '11', 'm11', '13', 'sus4', '7sus4', 'add9', 'dim', 'dim7', 'aug'];
export const PICKER = ['1', '2m', '3m', '4', '5', '6m', '4/5', '1/3'];
export const BORROWED = ['b7', 'b6', 'b3', '3', '2', 'b2'];

const ACC = { b: -1, '#': 1, '': 0 };
const accText = a => (a < 0 ? 'b' : a > 0 ? '#' : '');
const qAlt = [...QUALITIES].filter(Boolean).sort((a, b) => b.length - a.length).join('|');
const RE = new RegExp(`^([b#]?)([1-7])(${qAlt})?(?:/([b#]?)([1-7]))?$`);

export function parseChordNum(text) {
  const m = RE.exec(String(text).trim());
  if (!m) return null;
  return {
    degree: +m[2], acc: ACC[m[1]], quality: m[3] ?? '',
    bass: m[5] ? { degree: +m[5], acc: ACC[m[4]] } : null,
  };
}

export const formatChordNum = c =>
  accText(c.acc) + c.degree + c.quality + (c.bass ? '/' + accText(c.bass.acc) + c.bass.degree : '');

const keyPc = key => KEYS.indexOf(key);
const degreePc = (d, key) => (keyPc(key) + SCALE[d.degree - 1] + d.acc + 12) % 12;
const noteName = (pc, key) => (SHARP_KEYS.has(key) ? SHARP_NAMES : FLAT_NAMES)[pc];

export function chordPcs(c, key) {
  const root = degreePc(c, key);
  const pcs = [...new Set(TEMPLATES[c.quality].map(i => (root + i) % 12))];
  return { root, pcs, bass: c.bass ? degreePc(c.bass, key) : root };
}

export function chordName(c, key) {
  const { root, bass } = chordPcs(c, key);
  return noteName(root, key) + c.quality + (c.bass ? '/' + noteName(bass, key) : '');
}

// Sum of how far each note is from the nearest note of the other chord, both ways.
const distance = (a, b) =>
  a.reduce((s, n) => s + Math.min(...b.map(m => Math.abs(n - m))), 0) +
  b.reduce((s, n) => s + Math.min(...a.map(m => Math.abs(n - m))), 0);

const LO = 55, HI = 79;

export function voicing(c, key, prev) {
  const { root, pcs, bass } = chordPcs(c, key);
  let tones = pcs.length > 3 ? pcs.filter(p => p !== root) : pcs;
  if (tones.length > 4) tones = tones.filter(p => p !== (root + 7) % 12); // drop the 5th first
  const candidates = [];
  for (let r = 0; r < tones.length; r++) {
    const order = [...tones.slice(r), ...tones.slice(0, r)];
    const stack = [];
    for (const pc of order) {
      let n = stack.length ? stack.at(-1) + 1 : LO;
      while (n % 12 !== pc) n++;
      stack.push(n);
    }
    for (const shift of [0, 12]) {
      const s = stack.map(n => n + shift);
      if (s.at(-1) <= HI) candidates.push(s);
    }
  }
  const prevHi = prev?.filter(n => n >= LO);
  const score = s => (prevHi?.length ? distance(s, prevHi) : Math.abs(s.reduce((a, b) => a + b, 0) / s.length - 66));
  const best = candidates.reduce((a, b) => (score(b) < score(a) ? b : a));
  return [36 + bass, ...best];
}

const asNumber = (rootPc, quality, bassPc, key) => {
  const off = (rootPc - keyPc(key) + 12) % 12;
  const toDeg = o => {
    let i = SCALE.indexOf(o);
    if (i >= 0) return { degree: i + 1, acc: 0 };
    i = SCALE.indexOf((o + 1) % 12);
    if (i >= 0) return { degree: i + 1, acc: -1 };
    return { degree: SCALE.indexOf((o + 11) % 12) + 1, acc: 1 };
  };
  const c = { ...toDeg(off), quality, bass: null };
  if (bassPc !== rootPc) c.bass = toDeg((bassPc - keyPc(key) + 12) % 12);
  return formatChordNum(c);
};

const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));
const exact = (set, root) => QUALITIES.find(q => sameSet(set, new Set(TEMPLATES[q].map(i => (root + i) % 12))));

export function detectChord(notes, key) {
  const set = new Set(notes.map(n => n % 12));
  if (set.size < 3) return null;
  const bass = Math.min(...notes) % 12;
  let q = exact(set, bass);
  if (q !== undefined) return asNumber(bass, q, bass, key);
  const upper = new Set([...set].filter(p => p !== bass));
  if (upper.size >= 3) for (const r of upper) if ((q = exact(upper, r)) !== undefined) return asNumber(r, q, bass, key);
  for (const r of set) if ((q = exact(set, r)) !== undefined) return asNumber(r, q, bass, key);
  // No exact match: the template covering the most sounding notes, root = bass preferred.
  let best = null;
  for (const r of [bass, ...set]) for (const q2 of QUALITIES) {
    const t = TEMPLATES[q2].map(i => (r + i) % 12);
    if (!t.every(p => set.has(p))) continue;
    if (!best || t.length > best.len) best = { len: t.length, r, q: q2 };
  }
  return best ? asNumber(best.r, best.q, bass, key) : null;
}
