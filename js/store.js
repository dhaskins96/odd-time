// Everything saved on this device, in one localStorage key. Never throws: falls back to memory.
import { getMeter } from './meters.js';
import { parseChordNum } from './theory.js';

const KEY = 'oddtime.v1';
const empty = () => ({ v: 1, progressions: [], visited: {}, latencyMs: 0, draft: null });

const valid = p => p && typeof p.id === 'string' && getMeter(p.meterId)
  && getMeter(p.meterId).groupings.includes(p.grouping)
  && Object.values(p.chords ?? {}).every(c => parseChordNum(c?.num));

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
    draft: () => data.draft,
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
