// Beat timing on the audio clock. Transport is a look-ahead scheduler with an injectable clock (testable in node).
export const beatDur = tempo => 60 / tempo;

export class Transport {
  constructor({ now, setTimer = (fn, ms) => setTimeout(fn, ms), clearTimer = id => clearTimeout(id), lookahead = 0.12, interval = 25 }) {
    Object.assign(this, { now, setTimer, clearTimer, lookahead, interval });
    this._running = false;
  }
  get running() { return this._running; }
  start({ startTime, tempo, beatsPerBar, bars, onStep }) {
    this.stop();
    Object.assign(this, { tempo, beatsPerBar, bars, onStep, index: 0, nextTime: startTime, pending: null, _running: true });
    const loop = () => { this.tick(); if (this._running) this.timer = this.setTimer(loop, this.interval); };
    loop();
  }
  setTempo(t) { this.pending = t; }
  stop() { this._running = false; if (this.timer != null) this.clearTimer(this.timer); this.timer = null; }
  _advance() {
    this.nextTime += beatDur(this.tempo);
    this.index++;
    if (this.index % this.beatsPerBar === 0 && this.pending) { this.tempo = this.pending; this.pending = null; }
  }
  tick() {
    if (!this._running) return;
    const now = this.now();
    while (this.nextTime < now) this._advance(); // steps already in the past (phone was locked): skip, don't burst
    while (this.nextTime < now + this.lookahead) {
      const { index, beatsPerBar, bars } = this;
      this.onStep({ index, bar: Math.floor(index / beatsPerBar) % bars, beat: index % beatsPerBar, time: this.nextTime });
      this._advance();
    }
  }
}
