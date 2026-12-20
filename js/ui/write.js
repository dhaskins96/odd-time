// Write: put chords on beats, hear the groove under them, save.
import { groupStarts } from '../count.js';
import { KEYS, QUALITIES, PICKER, BORROWED, parseChordNum, formatChordNum, chordName, detectChord } from '../theory.js';
import { newProgression, setChord, clearChord, setGrouping, setBars } from '../progression.js';
import { ChordCapture } from '../input.js';
import { Player } from '../audio/player.js';
import { getContext } from '../audio/engine.js';
import { renderGrid, markCell, countLine, atTime, esc } from './grid.js';

const LAYERS = ['drums', 'bass', 'count', 'click'];
const qLabel = q => q || 'maj';

export function mount(root, ctx) {
  const { store, hub, meter } = ctx;
  const d = store.draft();
  let p = d?.meterId === meter.id ? d : newProgression(meter.id);
  let sel = { bar: 0, beat: 0 };
  const player = new Player();

  root.innerHTML = `
    <div class="groupings" role="group" aria-label="How the bar is grouped"></div>
    <div class="split">
      <div class="stack"><div class="grid" id="grid"></div><div id="count"></div></div>
      <div class="panel stack">
        <div id="beat-label"></div>
        <div class="picker"></div>
        <div class="row"><button class="btn small" id="more" aria-expanded="false">More</button><span class="note" id="keys-note"></span></div>
        <div id="more-panel" class="stack" hidden>
          <div class="note">Change the chord's color</div><div class="chips" id="qualities"></div>
          <div class="note">Borrowed chords</div><div class="chips" id="borrowed"></div>
          <button class="btn small" id="clear">Clear this beat</button>
        </div>
      </div>
    </div>
    <div class="layers" role="group" aria-label="What plays">${LAYERS.map(l => `<button data-layer="${l}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div>
    <div class="transport">
      <button class="play" id="play" aria-label="Play">▶</button>
      <div class="controls">
        <label class="field">Tempo<input id="tempo" type="number" inputmode="numeric" min="40" max="240"></label>
        <label class="field">Key<select id="key">${KEYS.map(k => `<option>${k}</option>`).join('')}</select></label>
        <label class="field">Bars<select id="bars">${[1, 2, 3, 4].map(n => `<option>${n}</option>`).join('')}</select></label>
      </div>
    </div>
    <div class="row"><input class="text-input" id="name" aria-label="Name" placeholder="Name this progression"><button class="btn primary" id="save">Save</button><button class="btn" id="new">New</button></div>
    <div class="note" id="save-msg" role="status"></div>`;
  const $ = s => root.querySelector(s);
  const grid = $('#grid');

  function draw() {
    $('.groupings').innerHTML = meter.groupings.map(g => `<button aria-pressed="${g === p.grouping}">${g}</button>`).join('');
    renderGrid(grid, { p, selected: sel, onSelect: (bar, beat) => { sel = { bar, beat }; draw(); } });
    $('#count').innerHTML = countLine(meter.id, p.grouping);
    $('#beat-label').innerHTML = `Put a chord on <b>bar ${sel.bar + 1}, beat ${sel.beat + 1}</b> · Key of ${p.key}`;
    const btn = n => `<button data-num="${esc(n)}"><b>${esc(n)}</b><span>${esc(chordName(parseChordNum(n), p.key))}</span></button>`;
    $('.picker').innerHTML = PICKER.map(btn).join('');
    $('#borrowed').innerHTML = BORROWED.map(btn).join('');
    $('#qualities').innerHTML = QUALITIES.map(q => `<button data-q="${q}"><b>${qLabel(q)}</b></button>`).join('');
    root.querySelectorAll('[data-layer]').forEach(b => b.setAttribute('aria-pressed', !!p.layers[b.dataset.layer]));
    $('#tempo').value = p.tempo; $('#key').value = p.key; $('#bars').value = p.bars;
    if (document.activeElement !== $('#name')) $('#name').value = p.name === 'Untitled' ? '' : p.name;
    $('#keys-note').textContent = hub.mode === 'midi' ? 'Or play a chord on your keyboard.' : '';
  }
  function change(next) {
    p = next;
    store.setDraft(p);
    player.update(p);
    draw();
  }
  const put = num => change(setChord(p, sel.bar, sel.beat, num));

  $('.groupings').onclick = e => { const b = e.target.closest('button'); if (b) change(setGrouping(p, b.textContent)); };
  $('.picker').onclick = $('#borrowed').onclick = e => { const b = e.target.closest('[data-num]'); if (b) put(b.dataset.num); };
  $('#qualities').onclick = e => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    const c = parseChordNum(p.chords[`${sel.bar}-${sel.beat}`]?.num ?? '1');
    put(formatChordNum({ ...c, quality: b.dataset.q }));
  };
  $('#more').onclick = () => {
    const open = $('#more-panel').hidden;
    $('#more-panel').hidden = !open;
    $('#more').setAttribute('aria-expanded', open);
  };
  $('#clear').onclick = () => change(clearChord(p, sel.bar, sel.beat));
  root.querySelector('.layers').onclick = e => {
    const b = e.target.closest('[data-layer]');
    if (b) change({ ...p, layers: { ...p.layers, [b.dataset.layer]: !p.layers[b.dataset.layer] } });
  };
  $('#tempo').onchange = e => change({ ...p, tempo: Math.max(40, Math.min(240, Math.round(+e.target.value) || p.tempo)) });
  // Notes played on the keyboard belong to the old key: keep the numbers, let them re-voice.
  $('#key').onchange = e => change({ ...p, key: e.target.value, chords: Object.fromEntries(Object.entries(p.chords).map(([k, c]) => [k, { num: c.num }])) });
  $('#bars').onchange = e => { change(setBars(p, +e.target.value)); if (sel.bar >= p.bars) { sel = { bar: 0, beat: 0 }; draw(); } };
  $('#name').oninput = e => { p = { ...p, name: e.target.value.trim() || 'Untitled' }; store.setDraft(p); };
  $('#save').onclick = () => {
    p = { ...p, id: store.save(p) };
    store.setDraft(p);
    $('#save-msg').textContent = `Saved “${p.name}”. Find it in My progressions.`;
  };
  $('#new').onclick = () => { sel = { bar: 0, beat: 0 }; change(newProgression(meter.id)); $('#name').value = ''; $('#save-msg').textContent = ''; };

  const playBtn = $('#play');
  const showPlaying = on => { playBtn.setAttribute('aria-label', on ? 'Stop' : 'Play'); playBtn.textContent = on ? '■' : '▶'; if (!on) grid.querySelectorAll('.playing').forEach(c => c.classList.remove('playing')); };
  player.onStop = () => showPlaying(false);
  playBtn.onclick = async () => {
    if (player.playing) { player.stop(); showPlaying(false); return; }
    showPlaying(true);
    await ctx.sound();
    if (playBtn.getAttribute('aria-label') !== 'Stop') return; // stopped while sound was loading
    player.play(p, { onStep: s => atTime(getContext(), s.time, () => { if (player.playing) markCell(grid, s.bar, s.beat, 'playing'); }) });
  };

  // A chord played on the keyboard lands on the selected beat, then the selection moves to the next group start.
  const capture = new ChordCapture({
    onChord: notes => {
      const num = detectChord(notes, p.key);
      if (!num) return;
      change(setChord(p, sel.bar, sel.beat, num, notes));
      const next = groupStarts(p.grouping).find(b => b > sel.beat);
      sel = next != null ? { bar: sel.bar, beat: next } : { bar: (sel.bar + 1) % p.bars, beat: 0 };
      draw();
    },
  });
  const offNote = hub.on('note', ({ type, note }) => type === 'on' ? capture.noteOn(note, performance.now()) : capture.noteOff(note));
  const offMode = hub.on('mode', draw);
  const flush = setInterval(() => capture.flush(performance.now()), 30);

  draw();
  return () => { player.stop(); clearInterval(flush); offNote(); offMode(); };
}
