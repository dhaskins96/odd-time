// Plays a progression: groove, bass, piano and count voice, all on the audio clock.
import { Transport, beatDur } from '../clock.js';
import { getMeter } from '../meters.js';
import { groupStarts } from '../count.js';
import { groovePattern, bassLine } from '../groove.js';
import { parseChordNum, voicing } from '../theory.js';
import { getContext, onHidden } from './engine.js';
import { playPiano } from './piano.js';
import { playDrum, playClick } from './drums.js';
import { playBass } from './bass.js';
import { playWord } from './voice.js';

// Beats from (bar, beat) until the next chord starts, wrapping round the loop.
function beatsUntilNextChord(p, bar, beat) {
  const n = getMeter(p.meterId).num, total = p.bars * n;
  for (let k = 1; k < total; k++) {
    const pos = (bar * n + beat + k) % total;
    if (p.chords[`${Math.floor(pos / n)}-${pos % n}`]) return k;
  }
  return total;
}

export class Player {
  constructor() {
    this.transport = null;
    this.onStop = null;
    onHidden(() => { if (this.playing) { this.stop(); this.onStop?.(); } });
  }
  get playing() { return !!this.transport?.running; }
  play(p, { style = 'pocket', onStep } = {}) {
    this.stop();
    const ctx = getContext();
    Object.assign(this, { p, style, onStep, prev: null });
    this.transport = new Transport({ now: () => ctx.currentTime });
    this.transport.start({ startTime: ctx.currentTime + 0.12, tempo: p.tempo, beatsPerBar: getMeter(p.meterId).num, bars: p.bars, onStep: s => this._step(s) });
  }
  update(p, style = this.style) {
    const old = this.p;
    this.p = p; this.style = style;
    if (!this.transport) return;
    this.transport.bars = p.bars;
    if (p.tempo !== old?.tempo) this.transport.setTempo(p.tempo);
  }
  stop() { this.transport?.stop(); }
  _step({ bar, beat, time }) {
    const p = this.p, bd = beatDur(p.tempo), starts = groupStarts(p.grouping);
    if (p.layers.drums) for (const h of groovePattern(p.meterId, p.grouping, this.style)) if (h.beat === beat) playDrum(h.drum, time + h.sub * bd, h.vel);
    if (p.layers.click) playClick(time, starts.includes(beat));
    if (p.layers.bass) for (const b of bassLine(p, bar)) if (b.beat === beat) playBass(b.midi, time, b.dur * bd * 0.92);
    const c = p.chords[`${bar}-${beat}`];
    if (c) {
      const notes = c.notes ?? voicing(parseChordNum(c.num), p.key, this.prev);
      this.prev = notes;
      playPiano(notes, time, beatsUntilNextChord(p, bar, beat) * bd * 0.95);
    }
    if (p.layers.count) playWord(beat + 1, starts.includes(beat), time);
    this.onStep?.({ bar, beat, time });
  }
}
