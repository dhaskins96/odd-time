// Everything saved on this device, in one localStorage key. Never throws: falls back to memory.
import { getMeter } from './meters.js';
import { parseChordNum, KEYS } from './theory.js';

const KEY = 'oddtime.v1';
const empty = () => ({ v: 1, progressions: [], visited: {}, latencyMs: 0, draft: null });

// Anything loaded from storage or pasted text must have this shape before a screen draws it.
const sound = p => p && getMeter(p.meterId)?.groupings.includes(p.grouping) && KEYS.includes(p.key)
  && Number.isInteger(p.bars) && p.bars >= 1 && p.bars <= 4 && Number.isFinite(p.tempo) && p.tempo >= 40 && p.tempo <= 240
  && p.layers && typeof p.layers === 'object' && p.chords && typeof p.chords === 'object' && Object.values(p.chords).every(c => parseChordNum(c?.num));
const valid = p => sound(p) && typeof p.id === 'string';

export function createStore(storage = globalThis.localStorage) {
  let data;
  try { data = { ...empty(), ...JSON.parse(storage.getItem(KEY)) }; } catch { data = empty(); }
  if (!Array.isArray(data.progressions)) data = empty();
  const write = () => { try { storage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked: keep in memory */ } };

  return {
    list: meterId => data.progressions.filter(p => !meterId || p.meterId === meterId).sort((a, b) => b.updated - a.updated),
    get: id => data.progressions.find(p => p.id === id),
    save(p) {
      const saved = { ...p, id: p.id ?? crypto.randomUUID(), updated: Date.now() };
      data.progressions = [...data.progressions.filter(x => x.id !== saved.id), saved];
      write();
      return saved.id;
    },
    remove(id) { data.progressions = data.progressions.filter(p => p.id !== id); write(); },
    markVisited(id) { data.visited[id] = true; write(); },
    visited: () => Object.keys(data.visited),
    latencyMs: () => data.latencyMs,
    setLatencyMs(ms) { data.latencyMs = ms; write(); },
    draft: () => (sound(data.draft) ? data.draft : null),
    setDraft(p) { data.draft = p; write(); },
    exportText: () => JSON.stringify({ v: 1, progressions: data.progressions }),
    importText(text) {
      let incoming;
      try { incoming = JSON.parse(text).progressions; } catch { return { added: 0, error: 'That text is not an Odd Time backup.' }; }
      if (!Array.isArray(incoming)) return { added: 0, error: 'That text is not an Odd Time backup.' };
      const have = new Set(data.progressions.map(p => p.id));
      const fresh = incoming.filter(p => valid(p) && !have.has(p.id));
      data.progressions = [...data.progressions, ...fresh];
      if (fresh.length) write();
      return { added: fresh.length };
    },
  };
}
