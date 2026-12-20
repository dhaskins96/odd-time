import { PATH, getMeter, groupSizes } from '../meters.js';
import { groupColor } from '../count.js';

export function mount(root, { store }) {
  const visited = new Set(store.visited());
  const firstNew = PATH.find(id => !visited.has(id));
  const cards = PATH.map(id => {
    const m = getMeter(id), saved = store.list(id).length;
    return `<a class="meter-card" href="#m-${id}-hear">
      <span class="label">${m.label}</span>
      <span class="blocks" aria-hidden="true">${groupSizes(m.groupings[0]).map((s, i) => `<span style="flex:${s};background:${groupColor(i)}"></span>`).join('')}</span>
      <span class="dim">${m.explain}</span>
      <span class="meta">${id === firstNew ? '<span class="start-here">Start here</span>' : ''}${visited.has(id) ? '<span class="visited">✓ Visited</span>' : ''}${saved ? `<span>${saved} saved</span>` : ''}</span>
    </a>`;
  }).join('');
  root.innerHTML = `<div class="home-head"><div><h1>Pick a meter</h1><p class="dim">Follow the path from easy to wild, or jump in anywhere.</p></div><a class="btn" href="#mine">My progressions</a></div><div class="meters">${cards}</div>`;
  return () => {};
}
