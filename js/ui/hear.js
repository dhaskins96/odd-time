// Hear: a demo groove with the count over it, then real songs in this meter.
import { SONGS } from '../songs.js';
import { demoProgression } from '../progression.js';
import { Player } from '../audio/player.js';
import { renderGrid, countLine, esc, playButton } from './grid.js';

const LAYERS = ['drums', 'bass', 'count', 'click'];

export function mount(root, ctx) {
  const { meter } = ctx;
  let p = demoProgression(meter.id);
  const player = new Player();
  const songs = SONGS[meter.id] ?? [];

  root.innerHTML = `
    <h2>Hear it played and counted</h2>
    ${meter.groupings.length > 1 ? '<div class="groupings" role="group" aria-label="How the bar is grouped"></div>' : ''}
    <div class="grid" id="grid"></div>
    <div id="count"></div>
    <div class="layers" role="group" aria-label="What plays">${LAYERS.map(l => `<button data-layer="${l}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div>
    <div class="transport"><button class="play" id="play" aria-label="Play">▶</button><p class="note">Piano, drums and bass, with the voice counting the groups.</p></div>
    <h2>Hear it in real songs</h2>
    ${songs.length ? `<div class="songs">${songs.map(s => `
      <div class="song">
        <div><b>${esc(s.title)}</b> · <span class="dim">${esc(s.artist)}</span></div>
        ${s.scope === 'section' ? `<div class="note">Section only, starts at ${s.start}</div>` : ''}
        ${s.note ? `<div class="note">${esc(s.note)}${s.grouping ? ` Grouping: <span class="mono">${s.grouping}</span>.` : ''}</div>` : ''}
        <iframe src="https://open.spotify.com/embed/track/${s.spotifyId}" loading="lazy" allow="encrypted-media" title="${esc(s.title)} on Spotify"></iframe>
        <a class="btn small" href="https://open.spotify.com/track/${s.spotifyId}" target="_blank" rel="noopener">Open in Spotify</a>
      </div>`).join('')}</div>` : '<p class="dim">No solid example found yet.</p>'}`;
  const $ = s => root.querySelector(s), grid = $('#grid');

  function draw() {
    if ($('.groupings')) $('.groupings').innerHTML = meter.groupings.map(g => `<button aria-pressed="${g === p.grouping}">${g}</button>`).join('');
    renderGrid(grid, { p });
    $('#count').innerHTML = countLine(meter.id, p.grouping);
    root.querySelectorAll('[data-layer]').forEach(b => b.setAttribute('aria-pressed', !!p.layers[b.dataset.layer]));
  }
  const change = next => { p = next; player.update(p); draw(); };
  if ($('.groupings')) $('.groupings').onclick = e => { const b = e.target.closest('button'); if (b) change({ ...demoProgression(meter.id, b.textContent), layers: p.layers }); };
  $('.layers').onclick = e => {
    const b = e.target.closest('[data-layer]');
    if (b) change({ ...p, layers: { ...p.layers, [b.dataset.layer]: !p.layers[b.dataset.layer] } });
  };
  playButton($('#play'), player, grid, () => p, ctx.sound);

  draw();
  return () => player.stop();
}
