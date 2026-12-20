// Feel: play along over the groove and see each hit land: on, early, late, or a lost ONE.
import { groupSizes } from '../meters.js';
import { groupStarts, groupOfBeat } from '../count.js';
import { beatDur } from '../clock.js';
import { judgeHit, summarize } from '../judge.js';
import { demoProgression } from '../progression.js';
import { Player } from '../audio/player.js';
import { getContext } from '../audio/engine.js';
import { playClick } from '../audio/drums.js';
import { renderGrid, markCell, countLine, atTime, playButton } from './grid.js';

const STEPS = ['Group starts', 'Two hands', 'Chords'];
const HOW = [
  'Tap on the start of each group: the colored, counted-out beats.',
  'Left hand on the group starts, right hand on every beat.',
  'Play a chord on each group start while the progression loops.',
];
const HIT = ['hit-on', 'hit-early', 'hit-late'];
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function mount(root, ctx) {
  const { meter, hub, store } = ctx;
  const test = window.__oddtime;
  let step = 0, grouping = meter.groupings[0], tempo = Math.round(meter.tempo * 0.7);
  let targets = [], results = [], judged = new Set(), calibrating = null;
  const player = new Player();
  const prog = () => ({ ...demoProgression(meter.id, grouping), tempo });

  root.innerHTML = `
    <div class="steps" role="group" aria-label="Steps">${STEPS.map((s, i) => `<button data-step="${i}">${i + 1} · ${s}</button>`).join('')}</div>
    <p id="how"></p>
    ${meter.groupings.length > 1 ? '<div class="groupings" role="group" aria-label="How the bar is grouped"></div>' : ''}
    <div class="grid" id="grid"></div>
    <div id="count"></div>
    <div class="verdict" role="status" aria-live="polite"></div>
    <div class="pads" id="pads"><button class="pad" data-hand="L">Left</button><button class="pad" data-hand="R">Right</button></div>
    <p class="note" id="midi-note"></p>
    <div class="transport">
      <button class="play" id="play" aria-label="Play">▶</button>
      <label class="field" style="flex:1">Tempo<input id="tempo" type="range" min="40" max="240"><span id="tempo-text" class="mono"></span></label>
    </div>
    <p id="summary"></p>
    <div class="panel stack">
      <div class="note" id="cal-prompt"></div>
      <div class="row"><button class="btn" id="cal">Check headphone delay</button></div>
      <div class="note" id="cal-msg" role="status"></div>
    </div>`;
  const $ = s => root.querySelector(s), grid = $('#grid'), verdict = $('.verdict');

  function draw() {
    root.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.step === step));
    $('#how').textContent = HOW[step];
    if ($('.groupings')) $('.groupings').innerHTML = meter.groupings.map(g => `<button aria-pressed="${g === grouping}">${g}</button>`).join('');
    renderGrid(grid, { p: prog() });
    $('#count').innerHTML = countLine(meter.id, grouping);
    $('#tempo').value = tempo; $('#tempo-text').textContent = `${tempo} BPM`;
    $('#pads').hidden = hub.mode === 'midi';
    $('#midi-note').textContent = hub.mode === 'midi' ? 'Left hand below middle C, right hand from middle C up.' : 'Or use the F and J keys.';
    const ms = store.latencyMs();
    $('#cal-prompt').textContent = ms ? `Headphone delay: ${ms} ms (taken off every hit).` : 'Using Bluetooth headphones? Check the delay first so your hits are judged by what you hear.';
  }

  // Targets for one beat of the groove, by step.
  function addTargets({ bar, beat, time }) {
    const start = groupStarts(grouping).includes(beat), group = groupOfBeat(grouping, beat);
    if (start) targets.push({ time, bar, beat, group, hand: step === 1 ? 'L' : null });
    if (step === 1) targets.push({ time, bar, beat, group, hand: 'R' });
  }
  function judge(time, hand) {
    const pool = targets.map((t, i) => ({ ...t, i })).filter(t => !t.hand || t.hand === hand);
    const r = judgeHit(time, pool, { offsetMs: store.latencyMs() });
    if (!r) return;
    const t = pool[r.target];
    if (judged.has(t.i)) return; // a chord's other notes, or a double tap
    judged.add(t.i);
    results.push({ ...r, target: t.i });
    const cell = grid.querySelector(`.cell[data-bar="${t.bar}"][data-beat="${t.beat}"]`);
    cell?.classList.remove(...HIT);
    cell?.classList.add(`hit-${r.verdict}`);
    verdict.textContent = r.verdict === 'on' ? 'On' : `${r.verdict === 'early' ? 'Early' : 'Late'} · ${Math.abs(r.deltaMs)} ms`;
  }

  // Step 3 with a keyboard: notes within 80 ms are one chord; it counts when it has 3 or more.
  let chord = null;
  const offHit = hub.on('hit', h => {
    if (calibrating) { calibrating.hits.push(h.time); return; }
    if (!player.playing) return;
    if (step === 2 && h.note != null) {
      if (!chord) { chord = { time: h.time, n: 0, hand: h.hand }; setTimeout(() => { if (chord.n >= 3) judge(chord.time, chord.hand); chord = null; }, 80); }
      chord.n++;
      return;
    }
    judge(h.time, h.hand);
  });
  const offMode = hub.on('mode', draw);
  const offPads = hub.attachPads($('#pads'));
  const offKeys = hub.attachKeys(document);

  const show = playButton($('#play'), player, grid, prog, ctx.sound, {
    onStep: s => {
      if (s.bar === 0 && s.beat === 0 && !targets.length) $('#summary').textContent = '';
      addTargets(s);
      const n = meter.num, next = (s.bar * n + s.beat + 1) % (2 * n);
      atTime(getContext(), s.time, () => {
        // Clear the next cell's old verdict before the loop comes round to it.
        grid.querySelector(`.cell[data-bar="${Math.floor(next / n)}"][data-beat="${next % n}"]`)?.classList.remove(...HIT);
      });
      if (s.beat === 0) atTime(getContext(), s.time + 0.2, () => {
        const i = targets.findIndex(t => t.time === s.time && t.beat === 0);
        if (player.playing && i >= 0 && !judged.has(i)) verdict.innerHTML = '<span class="lost">Lost the ONE</span>';
      });
    },
  });
  const origClick = $('#play').onclick;
  $('#play').onclick = async () => {
    if (calibrating) return;
    const wasPlaying = player.playing;
    if (!wasPlaying) { targets = []; results = []; judged = new Set(); verdict.textContent = ''; if (test) test.targets = targets; }
    await origClick();
    if (wasPlaying) report();
  };
  function report() {
    const now = getContext().currentTime;
    const upTo = targets.filter(t => t.time <= now + 0.15).length;
    const s = summarize(results.filter(r => r.target < upTo), targets.slice(0, upTo));
    const sizes = groupSizes(grouping), name = g => sizes.filter(x => x === sizes[g]).length > 1 ? `group ${g + 1}` : `the ${sizes[g]}-group`;
    const parts = [`${s.onTime} of ${s.total} on time`];
    if (s.rushGroup != null) parts.push(`you rush ${name(s.rushGroup)}`);
    if (s.dragGroup != null) parts.push(`you drag ${name(s.dragGroup)}`);
    if (s.lostOne) parts.push(`lost the ONE ${s.lostOne}×`);
    $('#summary').textContent = parts.join(' · ');
  }

  const restart = () => { if (player.playing) { player.stop(); show(false); report(); } };
  root.querySelector('.steps').onclick = e => { const b = e.target.closest('[data-step]'); if (b) { restart(); step = +b.dataset.step; draw(); } };
  if ($('.groupings')) $('.groupings').onclick = e => { const b = e.target.closest('button'); if (b) { restart(); grouping = b.textContent; draw(); } };
  $('#tempo').oninput = e => { tempo = +e.target.value; $('#tempo-text').textContent = `${tempo} BPM`; player.update(prog()); };

  // Headphone delay: 8 clicks at 90 BPM; the median of (tap − click) is the delay.
  $('#cal').onclick = async () => {
    if (calibrating) return;
    restart();
    await ctx.sound();
    const t0 = getContext().currentTime + 0.6, bd = beatDur(90);
    const clicks = Array.from({ length: 8 }, (_, i) => t0 + i * bd);
    clicks.forEach((t, i) => playClick(t, i % 4 === 0));
    calibrating = { hits: [] };
    if (test) test.clicks = clicks;
    $('#cal-msg').textContent = 'Tap along with the 8 clicks…';
    atTime(getContext(), clicks.at(-1) + 0.6, () => {
      const offs = calibrating.hits.map(h => {
        const c = clicks.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a);
        return (h - c) * 1000;
      }).filter(d => Math.abs(d) <= 350);
      calibrating = null;
      if (offs.length < 4) { $('#cal-msg').textContent = 'Not enough taps landed near the clicks. Try again.'; return; }
      const ms = Math.max(0, Math.round(median(offs)));
      store.setLatencyMs(ms);
      $('#cal-msg').textContent = `Headphone delay: ${ms} ms. Saved.`;
      draw();
    });
  };

  draw();
  return () => { player.stop(); offHit(); offMode(); offPads(); offKeys(); };
}
