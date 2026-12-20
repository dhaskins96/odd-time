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

await browser.close();
srv?.kill();
if (failures.length) { console.log(`\n${failures.length} failed`); process.exit(1); }
console.log('\nall passed');
