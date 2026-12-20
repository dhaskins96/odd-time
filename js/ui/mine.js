// My progressions: everything saved on this device, grouped by meter, plus a text backup.
import { PATH, getMeter } from '../meters.js';
import { esc } from './grid.js';

export function mount(root, { store, go }) {
  let confirming = null, renaming = null;

  function draw() {
    const groups = PATH.map(id => [getMeter(id), store.list(id)]).filter(([, l]) => l.length);
    root.innerHTML = `<div class="meter-head">
        <a class="back" href="#home" aria-label="Back to all meters"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
        <h1>My progressions</h1>
      </div>
      ${groups.length ? '' : '<p class="dim">Nothing saved yet. Write something in any meter and tap Save.</p>'}
      ${groups.map(([m, list]) => `<h2>${m.label}</h2><div class="list">${list.map(p => `
        <div class="item" data-id="${esc(p.id)}">
          ${renaming === p.id
            ? `<input class="text-input" aria-label="New name" value="${esc(p.name)}"><button class="btn small primary" data-act="rename-ok">OK</button>`
            : `<div class="grow"><b>${esc(p.name)}</b><div class="note">${p.grouping} · key of ${p.key} · ${p.tempo} BPM · ${Object.keys(p.chords).length} chords</div></div>
              <button class="btn small" data-act="open">Open</button>
              <button class="btn small" data-act="rename">Rename</button>
              <button class="btn small" data-act="dup">Duplicate</button>
              ${confirming === p.id
                ? '<button class="btn small primary" data-act="del-ok">Really delete</button><button class="btn small" data-act="del-no">Keep</button>'
                : '<button class="btn small" data-act="del">Delete</button>'}`}
        </div>`).join('')}</div>`).join('')}
      <h2>Backup</h2>
      <p class="note">Your progressions live only on this device. Copy them as text and keep it somewhere safe; paste it back here to restore.</p>
      <div class="row"><button class="btn" id="copy">Copy all as text</button></div>
      <div class="note" id="backup-msg" role="status"></div>
      <textarea class="backup" id="backup-out" readonly hidden aria-label="Backup text"></textarea>
      <textarea class="backup" id="backup-in" aria-label="Paste a backup here" placeholder="Paste a backup here"></textarea>
      <div class="row"><button class="btn" id="restore">Restore from text</button></div>`;
  }

  root.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const id = b.closest('.item')?.dataset.id, p = id && store.get(id), msg = root.querySelector('#backup-msg');
    switch (b.dataset.act ?? b.id) {
      case 'open': store.setDraft(p); go(`#m-${p.meterId}-write`); return;
      case 'rename': renaming = id; confirming = null; break;
      case 'rename-ok': store.save({ ...p, name: b.previousElementSibling.value.trim() || p.name }); renaming = null; break;
      case 'dup': store.save({ ...p, id: null, name: `${p.name} copy`, created: Date.now() }); break;
      case 'del': confirming = id; break;
      case 'del-no': confirming = null; break;
      case 'del-ok': store.remove(id); confirming = null; break;
      case 'copy': {
        const text = store.exportText(), out = root.querySelector('#backup-out');
        const show = () => { out.value = text; out.hidden = false; out.select(); msg.textContent = 'Copy this text and keep it somewhere safe.'; };
        (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => { msg.textContent = 'Copied. Paste it somewhere safe.'; }, show);
        return;
      }
      case 'restore': {
        const r = store.importText(root.querySelector('#backup-in').value);
        draw();
        root.querySelector('#backup-msg').textContent = r.error ?? `Restored ${r.added} progression${r.added === 1 ? '' : 's'}.`;
        return;
      }
      default: return;
    }
    draw();
  };
  draw();
  return () => { root.onclick = null; };
}
