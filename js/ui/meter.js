// Frame for one meter: back link, label, explanation, Hear / Feel / Write tabs, then the tab's own screen.
import { getMeter } from '../meters.js';
import * as hear from './hear.js';
import * as feel from './feel.js';
import * as write from './write.js';

const TABS = { hear, feel, write };

export function mount(root, ctx) {
  const m = getMeter(ctx.meterId);
  root.innerHTML = `<div class="meter-head">
      <a class="back" href="#home" aria-label="Back to all meters"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
      <div><div class="label">${m.label}</div><div class="dim">${m.explain}</div></div>
    </div>
    <nav class="tabs" role="tablist" aria-label="Sections">${Object.keys(TABS).map(t =>
      `<a role="tab" href="#m-${m.id}-${t}" aria-selected="${t === ctx.tab}">${t[0].toUpperCase() + t.slice(1)}</a>`).join('')}</nav>
    <section class="stack" id="tab"></section>`;
  return TABS[ctx.tab].mount(root.querySelector('#tab'), { ...ctx, meter: m });
}
