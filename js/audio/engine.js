// One AudioContext for the app. Nothing here touches browser globals at import time.
let ctx = null, master = null;

export function setAudioSessionPlayback(nav = globalThis.navigator) {
  // iOS: "playback" keeps sound on when the ring/silent switch is set to silent.
  try { if (nav?.audioSession) nav.audioSession.type = 'playback'; } catch { /* older Safari */ }
}

export function getContext() {
  if (!ctx) {
    ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
  }
  return ctx;
}
export const getMaster = () => (getContext(), master);

export async function unlock() {
  setAudioSessionPlayback();
  const c = getContext();
  if (c.state !== 'running') await c.resume();
  const s = c.createBufferSource();
  s.buffer = c.createBuffer(1, 1, c.sampleRate);
  s.connect(c.destination);
  s.start();
}
export const isUnlocked = () => ctx?.state === 'running';

export function onHidden(fn) {
  document.addEventListener('visibilitychange', () => { if (document.hidden) fn(); });
}

export async function loadBuffer(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return getContext().decodeAudioData(await r.arrayBuffer());
}

export function playBuffer(buf, time, gain = 1, rate = 1, stopAt) {
  const c = getContext(), src = c.createBufferSource(), g = c.createGain();
  src.buffer = buf; src.playbackRate.value = rate; g.gain.value = gain;
  src.connect(g).connect(getMaster());
  src.start(time);
  if (stopAt) src.stop(stopAt);
  return g;
}
