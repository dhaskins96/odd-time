import { createStore } from './store.js';
import { InputHub } from './input.js';
import { getMeter } from './meters.js';
import { unlock, getContext } from './audio/engine.js';
import { loadPiano } from './audio/piano.js';
import { loadDrums } from './audio/drums.js';
import { loadVoice } from './audio/voice.js';
import * as home from './ui/home.js';
import * as mine from './ui/mine.js';
import * as meter from './ui/meter.js';

const store = createStore();
const hub = new InputHub();
if (new URLSearchParams(location.search).has('test')) window.__oddtime = { store, hub, audio: getContext };

// Status pill: which input is live.
const pill = document.getElementById('status'), pillText = document.getElementById('status-text');
const showMode = () => {
  pillText.textContent = hub.mode === 'midi' ? `Keyboard: ${hub.deviceName}` : 'Tap mode';
  pill.classList.toggle('midi', hub.mode === 'midi');
};
hub.on('mode', showMode);
showMode();
if (navigator.requestMIDIAccess) {
  Promise.race([navigator.requestMIDIAccess(), new Promise((_, no) => setTimeout(no, 5000))])
    .then(a => { hub.attach(a); showMode(); }).catch(() => { /* no MIDI: tap mode */ });
}

// Sound needs a tap first (iOS). Any tap starts it; the button says so until then.
const soundBtn = document.getElementById('sound');
let sound = null;
const startSound = () => (sound ??= unlock()
  .then(() => Promise.all([loadPiano(), loadDrums(), loadVoice()]))
  .then(() => { soundBtn.hidden = true; })
  .catch(e => { sound = null; console.warn('sound', e); }));
soundBtn.hidden = false;
soundBtn.onclick = startSound;
document.addEventListener('pointerdown', startSound, { once: true });
document.addEventListener('keydown', startSound, { once: true });

// Every Play tap resumes audio too: iOS suspends it when the phone locks or another app takes sound.
const ctx = { store, hub, sound: () => unlock().catch(() => {}).then(startSound), go: h => { location.hash = h; } };
const view = document.getElementById('view');
let unmount = null;

function route() {
  unmount?.();
  view.innerHTML = '';
  const h = location.hash, m = /^#m-(\d+-[48])-(hear|feel|write)$/.exec(h);
  if (m && getMeter(m[1])) {
    store.markVisited(m[1]);
    unmount = meter.mount(view, { ...ctx, meterId: m[1], tab: m[2] });
  } else if (h === '#mine') {
    unmount = mine.mount(view, ctx);
  } else {
    if (h !== '#home') history.replaceState(null, '', '#home');
    unmount = home.mount(view, ctx);
  }
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
