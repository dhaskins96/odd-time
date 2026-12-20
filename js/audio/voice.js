import { loadBuffer, playBuffer } from './engine.js';
import { numberWord } from '../meters.js';

// Count words "one".."fifteen", plain and accented. Missing files just stay silent.
let clips = {}, loading = null;

export function loadVoice() {
  loading ??= Promise.all(Array.from({ length: 15 }, (_, i) => numberWord(i + 1)).flatMap(w => [w, `${w}-accent`]).map(async name => {
    try { clips[name] = await loadBuffer(new URL(`../../assets/voice/${name}.mp3`, import.meta.url)); } catch { /* not recorded yet */ }
  }));
  return loading;
}

export function playWord(n, accent, time) {
  const clip = clips[`${numberWord(n)}${accent ? '-accent' : ''}`] ?? clips[numberWord(n)];
  if (clip) playBuffer(clip, time, accent ? 1 : 0.6);
}
