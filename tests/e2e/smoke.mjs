// Browser smoke test: node tests/e2e/smoke.mjs  (BASE_URL=https://… to test a live copy)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:8080/';
const wait = ms => new Promise(r => setTimeout(r, ms));
let srv;
if (!process.env.BASE_URL) {
  srv = spawn('python3', ['-m', 'http.server', '8080'], { cwd: new URL('../..', import.meta.url).pathname, stdio: 'ignore' });
  await wait(700);
}
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const failures = [];
const check = (cond, msg) => { if (!cond) failures.push(msg); console.log((cond ? 'ok   ' : 'FAIL ') + msg); };

async function open(hash, { width = 390, height = 844, ctx } = {}) {
  ctx ??= await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('console', m => m.type() === 'error' && p.errors.push(m.text()));
  p.on('pageerror', e => p.errors.push(e.message));
  await p.goto(BASE + hash);
  await p.waitForSelector('#view > *');
  return p;
}
const noOverflow = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// ---------- Shell + home ----------
{
  const p = await open('#home');
  const cards = p.locator('.meter-card');
  check(await cards.count() === 22, 'home lists 22 meters');
  check((await cards.nth(0).innerText()).includes('4/4') && (await cards.nth(1).innerText()).includes('6/8'), 'suggested path starts 4/4, 6/8');
  check((await p.locator('#status').innerText()).trim() === 'Tap mode', 'status pill says Tap mode');
  check(await p.locator('.meter-card .start-here').count() === 1, 'one "Start here" marker');
  await p.locator('.meter-card', { hasText: '7/8' }).click();
  await p.waitForFunction(() => location.hash === '#m-7-8-hear');
  check(true, 'tapping 7/8 opens its Hear tab');
  const tabs = await p.locator('[role=tab]').allInnerTexts();
  check(tabs.join() === 'Hear,Feel,Write', 'meter has Hear / Feel / Write tabs');
  await p.goto(BASE + '#nonsense');
  await p.waitForSelector('.meter-card');
  check(await p.locator('.meter-card').count() === 22, 'unknown address falls back to home');
  check(await noOverflow(p), 'nothing wider than an iPhone screen');
  await p.goto(BASE + '#home'); await p.waitForSelector('.meter-card');
  check(await p.locator('.meter-card', { hasText: '7/8' }).locator('.visited').count() === 1, 'visited meter is marked');
  check(p.errors.length === 0, `no console errors (${p.errors.join(' | ')})`);
  await p.context().close();
}
{
  const p = await open('#home', { width: 1180, height: 820 });
  check(await noOverflow(p), 'iPad landscape: no sideways scroll');
  await p.context().close();
}

// ---------- Write ----------
{
  const p = await open('?test#m-7-8-write');
  const groupings = p.locator('.groupings button');
  check((await groupings.allInnerTexts()).join() === '2+2+3,3+2+2,2+3+2', 'Write shows the 7/8 groupings');
  check(await groupings.nth(0).getAttribute('aria-pressed') === 'true', 'default grouping selected');
  const cell = (bar, beat) => p.locator(`#grid .cell[data-bar="${bar}"][data-beat="${beat}"]`);
  await cell(0, 4).click();
  check(await cell(0, 4).evaluate(e => e.classList.contains('selected')), 'tapping a beat selects it');
  check((await p.locator('#beat-label').innerText()).includes('beat 5'), 'picker says which beat');
  await p.locator('.picker button', { has: p.locator('b', { hasText: /^6m$/ }) }).click();
  check((await cell(0, 4).locator('.chip').textContent()).trim() === '6m · Fm', `picked chord shows number and name (${await cell(0, 4).locator('.chip').textContent()})`);
  await groupings.nth(1).click();
  check((await cell(0, 4).locator('.chip').count()) === 1, 'regrouping keeps the chord on its beat');
  await p.locator('button', { hasText: 'More' }).click();
  await p.locator('.chips button', { has: p.locator('b', { hasText: /^m9$/ }) }).click();
  check((await cell(0, 4).locator('.chip').textContent()).trim() === '6m9 · Fm9', `More → m9 changes the chord (${await cell(0, 4).locator('.chip').textContent()})`);
  await p.locator('button[aria-label="Play"]').click();
  await p.waitForSelector('button[aria-label="Stop"]');
  await p.waitForTimeout(900);
  check(await p.locator('#grid .cell.playing').count() === 1, 'playing lights the current beat');
  await p.locator('button[aria-label="Stop"]').click();
  check(await p.locator('button[aria-label="Play"]').count() === 1, 'Stop returns to Play');
  // iOS suspends audio when the phone locks; the next Play must bring it back.
  await p.evaluate(() => window.__oddtime.audio().suspend());
  await p.locator('button[aria-label="Play"]').click();
  await p.waitForSelector('button[aria-label="Stop"]');
  await p.waitForTimeout(300);
  check(await p.evaluate(() => window.__oddtime.audio().state) === 'running', 'Play resumes sound after the phone was locked');
  await p.locator('button[aria-label="Stop"]').click();
  // keyboard: plug one in, play Ab-C-Eb-G on beat 1
  await cell(0, 0).click();
  await p.evaluate(() => {
    const inp = { name: 'Test keys', onmidimessage: null };
    window.__oddtime.hub.attach({ inputs: new Map([['k', inp]]), onstatechange: null });
    for (const n of [56, 60, 63, 67]) inp.onmidimessage({ data: [0x90, n, 100], timeStamp: performance.now() });
    setTimeout(() => { for (const n of [56, 60, 63, 67]) inp.onmidimessage({ data: [0x80, n, 0], timeStamp: performance.now() }); }, 300);
  });
  await p.waitForTimeout(500);
  check((await p.locator('#status').innerText()).includes('Keyboard: Test keys'), 'plugging in a keyboard updates the status pill');
  check((await cell(0, 0).locator('.chip').textContent()).trim() === '1maj7 · Abmaj7', `a chord played on the keyboard lands on the selected beat (${await cell(0, 0).locator('.chip').textContent()})`);
  check(await cell(0, 3).evaluate(e => e.classList.contains('selected')), 'selection moves to the next group start');
  await p.reload(); await p.waitForSelector('#grid .cell');
  check((await cell(0, 4).locator('.chip').count()) === 1, 'unsaved work survives a reload');
  await p.fill('#name', 'Test 7');
  await p.locator('button', { hasText: 'Save' }).click();
  await p.goto(BASE + '?test#mine'); await p.waitForSelector('.item');
  check((await p.locator('.item').allInnerTexts()).some(t => t.includes('Test 7')), 'saved progression is listed');
  await p.reload(); await p.waitForSelector('.item');
  check((await p.locator('.item').allInnerTexts()).some(t => t.includes('Test 7')), 'still listed after reload');
  await p.locator('button', { hasText: 'Copy all as text' }).click();
  await p.waitForTimeout(300);
  check(await p.locator('#backup-out').isVisible() || (await p.locator('#backup-msg').innerText()).includes('Copied'), 'backup copies or shows the text');
  await p.locator('button', { hasText: 'Delete' }).first().click();
  await p.locator('button', { hasText: 'Really delete' }).first().click();
  check(!(await p.locator('.item').allInnerTexts()).some(t => t.includes('Test 7')), 'delete asks once, then removes');
  check(await noOverflow(p), 'My progressions fits the phone');
  check(p.errors.length === 0, `Write: no console errors (${p.errors.join(' | ')})`);
  await p.context().close();
}

// ---------- Hear ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.route('https://open.spotify.com/**', r => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
  const p = await open('#m-9-8-hear', { ctx });
  check((await p.locator('#view').innerText()).includes('Nine eighth notes a bar'), 'Hear shows the explanation');
  const frame = p.locator('iframe[src^="https://open.spotify.com/embed/track/7CrNF9zL7tIQ2269DVxzST"]');
  check(await frame.count() === 1 && await frame.getAttribute('loading') === 'lazy', 'song is a lazy Spotify embed');
  check(await p.locator('a[href="https://open.spotify.com/track/7CrNF9zL7tIQ2269DVxzST"]', { hasText: 'Open in Spotify' }).count() === 1, 'Open in Spotify link');
  check((await p.locator('.song').innerText()).includes('Section only, starts at 0:00'), 'section-only songs say where to start');
  check(await p.locator('.groupings button').count() === 2, 'demo has the grouping switch');
  await p.locator('.groupings button', { hasText: '2+2+2+3' }).click();
  check(await p.locator('.groupings button[aria-pressed="true"]').innerText() === '2+2+2+3', 'grouping switch changes the demo');
  check(await p.locator('.layers button').count() === 4, 'demo has layer toggles');
  await p.locator('button[aria-label="Play"]').click();
  await p.waitForSelector('button[aria-label="Stop"]');
  await p.waitForTimeout(900);
  check(await p.locator('#grid .cell.playing').count() === 1, 'demo lights the playing beat');
  await p.locator('button[aria-label="Stop"]').click();
  check(await noOverflow(p), 'Hear fits the phone');
  check(p.errors.length === 0, `Hear: no console errors (${p.errors.join(' | ')})`);
  await p.goto(BASE + '#m-8-4-hear'); await p.waitForSelector('#grid .cell');
  check((await p.locator('#tab').innerText()).includes('No solid example found yet.'), 'empty meter says so');
  await ctx.close();
}

// ---------- Feel ----------
{
  const p = await open('?test#m-7-8-feel');
  check((await p.locator('.steps button').allInnerTexts()).join('|') === '1 · Group starts|2 · Two hands|3 · Chords', 'Feel shows the three steps');
  check(await p.locator('.pad[data-hand="L"]').count() === 1 && await p.locator('.pad[data-hand="R"]').count() === 1, 'tap mode shows L and R pads');
  check(+(await p.inputValue('#tempo')) === Math.round(168 * 0.7), 'tempo starts at 70%');
  await p.locator('button[aria-label="Play"]').click();
  await p.waitForFunction(() => window.__oddtime.targets?.length >= 4);
  // hit the first three targets dead on
  await p.evaluate(() => { const t = window.__oddtime.targets; for (const x of t.slice(0, 3)) window.__oddtime.hub.emitHit({ hand: 'L', note: null, velocity: 1, time: x.time }); });
  check(await p.locator('#grid .cell.hit-on').count() >= 1, 'an on-time hit lights its beat');
  await p.evaluate(() => { const x = window.__oddtime.targets[3]; window.__oddtime.hub.emitHit({ hand: 'L', note: null, velocity: 1, time: x.time + 0.09 }); });
  check(await p.locator('#grid .cell.hit-late').count() === 1 && (await p.locator('.verdict').innerText()).includes('Late'), 'a late hit says late');
  await p.waitForTimeout(400);
  await p.locator('button[aria-label="Stop"]').click();
  check(/\d+ of \d+ on time/.test(await p.locator('#summary').innerText()), `summary after a run (${await p.locator('#summary').innerText()})`);
  // headphone delay: tap 200 ms late on every click
  await p.locator('button', { hasText: 'Check headphone delay' }).click();
  await p.waitForFunction(() => window.__oddtime.clicks?.length === 8);
  await p.evaluate(() => { for (const c of window.__oddtime.clicks) window.__oddtime.hub.emitHit({ hand: 'R', note: null, velocity: 1, time: c + 0.2 }); });
  await p.waitForFunction(() => /delay/i.test(document.querySelector('#cal-msg')?.textContent ?? '') && /\d/.test(document.querySelector('#cal-msg').textContent), null, { timeout: 12000 });
  const ms = await p.evaluate(() => window.__oddtime.store.latencyMs());
  check(Math.abs(ms - 200) <= 20, `headphone delay stored (${ms} ms)`);
  await p.locator('button[aria-label="Play"]').click();
  await p.waitForFunction(() => window.__oddtime.targets?.length >= 2);
  await p.evaluate(() => { const x = window.__oddtime.targets[1]; window.__oddtime.hub.emitHit({ hand: 'L', note: null, velocity: 1, time: x.time + 0.2 }); });
  check((await p.locator('.verdict').innerText()).includes('On'), 'with the delay saved, a hit that sounds on time is judged on');
  await p.locator('button[aria-label="Stop"]').click();
  check(await noOverflow(p), 'Feel fits the phone');
  check(p.errors.length === 0, `Feel: no console errors (${p.errors.join(' | ')})`);
  await p.context().close();
}

await browser.close();
srv?.kill();
if (failures.length) { console.log(`\n${failures.length} failed`); process.exit(1); }
console.log('\nall passed');
