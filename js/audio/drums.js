import { getContext, getMaster, loadBuffer, playBuffer } from './engine.js';

// Versilian Community Sample Library (CC0): kick, snare, cross-stick, closed hat.
const KIT = ['kick', 'snare', 'rim', 'hat'];
const LEVEL = { kick: 1, snare: 0.7, rim: 0.6, hat: 0.35 };
let kit = null, loading = null;

export function loadDrums() {
  loading ??= Promise.all(KIT.map(async d => [d, await loadBuffer(new URL(`../../assets/drums/${d}.mp3`, import.meta.url))])).then(e => { kit = Object.fromEntries(e); });
  return loading;
}

export function playDrum(drum, time, vel = 1) {
  if (kit) playBuffer(kit[drum], time, LEVEL[drum] * vel);
}

export function playClick(time, accent) {
  const c = getContext(), o = c.createOscillator(), g = c.createGain();
  o.frequency.value = accent ? 1500 : 1000;
  g.gain.setValueAtTime(accent ? 0.35 : 0.2, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  o.connect(g).connect(getMaster());
  o.start(time); o.stop(time + 0.06);
}
