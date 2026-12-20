import { getContext, loadBuffer, playBuffer } from './engine.js';

// Salamander Grand Piano (CC-BY 3.0), every minor third from A1 to C6.
const NAMES = ['A1', 'C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6'];
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = n => 12 * (+n.at(-1) + 1) + STEP[n[0]] + (n[1] === 's' ? 1 : 0);
let samples = null, loading = null;

export function loadPiano() {
  loading ??= Promise.all(NAMES.map(async n => [midiOf(n), await loadBuffer(new URL(`../../assets/piano/${n}.mp3`, import.meta.url))])).then(s => { samples = s; });
  return loading;
}

export function playPiano(notes, time, dur, vel = 0.7) {
  if (!samples) return;
  const per = vel * 0.45 / Math.sqrt(notes.length);
  for (const n of notes) {
    const [m, buf] = samples.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a));
    const g = playBuffer(buf, time, per, 2 ** ((n - m) / 12), time + dur + 1.5);
    g.gain.setTargetAtTime(0, time + dur, 0.25); // release when the chord changes
  }
}
export const pianoReady = () => !!samples;
export const now = () => getContext().currentTime;
