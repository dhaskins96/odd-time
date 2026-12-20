import { getContext, getMaster } from './engine.js';

export function playBass(midi, time, dur) {
  const c = getContext(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  f.type = 'lowpass'; f.frequency.value = 600;
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(0.5, time + 0.008);
  g.gain.setTargetAtTime(0.32, time + 0.01, 0.15);
  g.gain.setTargetAtTime(0, time + dur, 0.05);
  o.connect(f).connect(g).connect(getMaster());
  o.start(time); o.stop(time + dur + 0.4);
}
