// One input model for a MIDI keyboard, on-screen pads and the F/J keys.
import { getContext } from './audio/engine.js';

export const toAudioTime = (eventTsMs, perfNowMs, ctxTime) => ctxTime - (perfNowMs - eventTsMs) / 1000;

export function handFor(source, detail) {
  if (source === 'midi') return detail < 60 ? 'L' : 'R';
  if (source === 'key') return detail === 'KeyF' ? 'L' : 'R';
  return detail;
}

// Groups notes pressed together into one chord gesture.
export class ChordCapture {
  constructor({ windowMs = 120, onChord }) { Object.assign(this, { windowMs, onChord }); this._reset(); }
  _reset() { this.start = null; this.notes = new Set(); this.held = new Set(); }
  _emit() {
    const notes = [...this.notes].sort((a, b) => a - b);
    this._reset();
    if (new Set(notes.map(n => n % 12)).size >= 3) this.onChord(notes);
  }
  noteOn(note, tMs) { this.start ??= tMs; this.notes.add(note); this.held.add(note); }
  noteOff(note) { this.held.delete(note); if (this.start != null && this.held.size === 0) this._emit(); }
  flush(tMs) { if (this.start != null && tMs - this.start >= this.windowMs) this._emit(); }
}

export class InputHub {
  constructor({ midiAccess = null, toTime } = {}) {
    this.toTime = toTime ?? (ts => toAudioTime(ts, performance.now(), getContext().currentTime));
    this.listeners = { hit: [], note: [], mode: [] };
    this.mode = 'tap'; this.deviceName = null;
    this.attach(midiAccess);
  }
  attach(midiAccess) {
    this.access = midiAccess;
    if (midiAccess) { midiAccess.onstatechange = () => this._scan(); this._scan(); }
  }
  on(type, fn) { this.listeners[type].push(fn); return () => { this.listeners[type] = this.listeners[type].filter(f => f !== fn); }; }
  _emit(type, v) { for (const fn of this.listeners[type]) fn(v); }
  emitHit(h) { this._emit('hit', h); }
  _scan() {
    const inputs = [...this.access.inputs.values()];
    for (const inp of inputs) inp.onmidimessage = e => this._midi(e);
    const mode = inputs.length ? 'midi' : 'tap';
    this.deviceName = inputs[0]?.name ?? null;
    if (mode !== this.mode) { this.mode = mode; this._emit('mode', mode); }
  }
  _midi({ data: [status, note, vel], timeStamp }) {
    const cmd = status & 0xf0, time = this.toTime(timeStamp);
    if (cmd === 0x90 && vel > 0) {
      this._emit('note', { type: 'on', note, velocity: vel / 127, time });
      this.emitHit({ hand: handFor('midi', note), note, velocity: vel / 127, time });
    } else if (cmd === 0x80 || cmd === 0x90) this._emit('note', { type: 'off', note, time });
  }
  attachPads(el) {
    const down = e => {
      const pad = e.target.closest('[data-hand]');
      if (!pad) return;
      e.preventDefault();
      this.emitHit({ hand: handFor('pad', pad.dataset.hand), note: null, velocity: 1, time: this.toTime(e.timeStamp) });
    };
    el.addEventListener('pointerdown', down);
    return () => el.removeEventListener('pointerdown', down);
  }
  attachKeys(target) {
    const down = e => {
      if (e.repeat || (e.code !== 'KeyF' && e.code !== 'KeyJ') || e.target.closest?.('input,textarea,select')) return;
      this.emitHit({ hand: handFor('key', e.code), note: null, velocity: 1, time: this.toTime(e.timeStamp) });
    };
    target.addEventListener('keydown', down);
    return () => target.removeEventListener('keydown', down);
  }
}
