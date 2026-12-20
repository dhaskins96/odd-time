// The beat grid from mockup C: one row per bar, groups with a colored rule, chords as "num · name" chips.
import { groupSizes } from '../meters.js';
import { groupColor, countWords } from '../count.js';
import { parseChordNum, chordName } from '../theory.js';
import { chordAt } from '../progression.js';
import { getContext } from '../audio/engine.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const chordText = (num, key) => `${num} · ${chordName(parseChordNum(num), key)}`;

export function renderGrid(el, { p, selected, onSelect }) {
  const tag = onSelect ? 'button' : 'div';
  let html = '';
  for (let bar = 0; bar < p.bars; bar++) {
    html += `<div><div class="bar-label">BAR ${bar + 1}</div><div class="bar">`;
    let beat = 0;
    groupSizes(p.grouping).forEach((n, g) => {
      html += `<div class="group" style="flex:${n}"><div class="rule" style="background:${groupColor(g)}"></div><div class="cells">`;
      for (let k = 0; k < n; k++, beat++) {
        const c = p.chords[`${bar}-${beat}`];
        const sel = selected && selected.bar === bar && selected.beat === beat;
        const label = `Bar ${bar + 1}, beat ${beat + 1}${c ? `, ${chordText(c.num, p.key)}` : ''}`;
        html += `<${tag} class="cell${k === 0 ? ' start' : ''}${sel ? ' selected' : ''}" data-bar="${bar}" data-beat="${beat}"${onSelect ? ` aria-label="${esc(label)}" aria-pressed="${!!sel}"` : ''}>`
          + `<span class="num"${k === 0 ? ` style="color:${groupColor(g)}"` : ''}>${beat + 1}</span><span class="lane">`
          + (c ? `<span class="chip"><b>${esc(c.num)}</b> · <span>${esc(chordName(parseChordNum(c.num), p.key))}</span></span>` : '')
          + (chordAt(p, bar, beat) ? '<span class="sustain"></span>' : '')
          + `</span></${tag}>`;
      }
      html += '</div></div>';
    });
    html += '</div></div>';
  }
  el.innerHTML = html;
  el.onclick = onSelect ? e => { const c = e.target.closest('.cell'); if (c) onSelect(+c.dataset.bar, +c.dataset.beat); } : null;
}

export function markCell(el, bar, beat, cls, only = true) {
  if (only) el.querySelectorAll(`.${cls}`).forEach(c => c.classList.remove(cls));
  el.querySelector(`.cell[data-bar="${bar}"][data-beat="${beat}"]`)?.classList.add(cls);
}

export function countLine(meterId, grouping) {
  return `<div class="count-line" aria-label="How the voice counts"><span>Voice counts:</span>${countWords(meterId, grouping)
    .map(w => `<span${w.accent ? ` class="acc" style="color:${groupColor(w.group)}"` : ''}>${w.word}</span>`).join('')}</div>`;
}

// Run fn when the audio clock reaches `time` (to light a beat as it sounds).
export function atTime(ctx, time, fn) { setTimeout(fn, Math.max(0, (time - ctx.currentTime) * 1000)); }

// Play/Stop button wired to a Player: lights each beat on the grid as it sounds.
export function playButton(btn, player, grid, getP, sound, opts = {}) {
  const show = on => {
    btn.setAttribute('aria-label', on ? 'Stop' : 'Play'); btn.textContent = on ? '■' : '▶';
    if (!on) grid.querySelectorAll('.playing').forEach(c => c.classList.remove('playing'));
  };
  player.onStop = () => show(false);
  btn.onclick = async () => {
    if (player.playing) { player.stop(); show(false); return; }
    show(true);
    await sound();
    if (btn.getAttribute('aria-label') !== 'Stop') return; // stopped while sound was loading
    player.play(getP(), { ...opts, onStep: s => { atTime(getContext(), s.time, () => { if (player.playing) markCell(grid, s.bar, s.beat, 'playing'); }); opts.onStep?.(s); } });
  };
  return show;
}
