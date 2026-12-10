// The prototype's smoke check (RM44): serves this folder, drives the page in Chromium and WebKit, and fails on any
// broken promise of docs/interfaces.md it can read. Shots go to the folder given as the first argument.
//   node docs/interfaces-prototype/check.mjs <shots folder>
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const shots = process.argv[2];
if (!shots) { console.error('usage: node check.mjs <shots folder>'); process.exit(2); }
mkdirSync(shots, { recursive: true });
const types = { '.html': 'text/html', '.json': 'application/json', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const p = join(here, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.slice(1)));
  try { res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const fails = [];
const ok = (cond, what) => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${what}`); if (!cond) fails.push(what); };

async function open(browser, width, scheme) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 860 }, colorScheme: scheme });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });
  await page.goto(url);
  await page.evaluate((s) => { document.documentElement.dataset.theme = s; }, scheme);
  await page.waitForFunction(() => /of 341/.test(document.querySelector('#st').textContent));
  return { page, ctx, errors };
}
const st = (page) => page.evaluate(() => document.querySelector('#st').textContent.replace(/\s+/g, ' '));
const pick = (page, sel, v) => page.selectOption(sel, v);
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const IF = { field: ['syntax'], plain: ['light', 'dark', 'contrast'], terminal: ['syntax', 'phosphor', 'duotone', 'blueprint', 'daylight'], abyss: ['abyss', 'sounding', 'core'], tankobon: ['shonen', 'seinen', 'scan'] };
const mod = process.platform === 'darwin' ? 'Meta' : 'Control';

for (const [bname, btype] of [['chromium', chromium], ['webkit', webkit]]) {
  const browser = await btype.launch();
  // the keyboard and the browser, at 1280
  {
    const { page, ctx, errors } = await open(browser, 1280, 'dark');
    ok(/focus .+ · open —/.test(await st(page)), `${bname}: loads 341 series with a focus and nothing open`);
    const f0 = await st(page);
    await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    ok((await st(page)) !== f0, `${bname}: ↓ moves the focus`);
    await page.keyboard.press('Enter');
    ok(/open (?!—)/.test(await st(page)), `${bname}: Enter opens the focused series`);
    ok(await page.evaluate(() => document.activeElement?.getAttribute('role') === 'dialog'), `${bname}: the open series takes focus`);
    const openLine = (await st(page)).match(/focus (.+) · open (.+)$/);
    for (const [id] of Object.entries(IF)) {
      await pick(page, '#pi', id);
      const now = (await st(page)).match(/focus (.+) · open (.+)$/);
      ok(now && now[1] === openLine[1] && now[2] === openLine[2], `${bname}: switching to ${id} keeps the focus and the open series`);
    }
    await pick(page, '#pi', 'field');
    await page.keyboard.press('Escape');
    ok(/open —/.test(await st(page)), `${bname}: Esc closes the open series`);
    await page.keyboard.press(`${mod}+k`);
    ok(await page.evaluate(() => document.activeElement?.id === 'q'), `${bname}: ⌘K activates search`);
    await page.keyboard.type('one');
    const n = Number((await st(page)).match(/· (\d+) of 341/)[1]);
    ok(n > 0 && n < 341, `${bname}: the query filters (${n} of 341)`);
    for (const id of Object.keys(IF)) {
      await pick(page, '#pi', id);
      ok((await st(page)).includes(`· ${n} of 341`), `${bname}: ${id} shows the same ${n} series for the query`);
    }
    await page.focus('#q');
    await page.keyboard.press('Escape');
    ok(/query "" · 341/.test(await st(page)) && await page.evaluate(() => document.activeElement?.id === 'q'), `${bname}: Esc with text clears and stays in search`);
    await page.keyboard.press('Escape');
    ok(await page.evaluate(() => document.activeElement?.id !== 'q'), `${bname}: Esc on an empty search leaves it`);
    // plain's own keys and in-place open; tankobon's page turn
    await pick(page, '#pi', 'plain');
    await page.keyboard.press('3');
    ok(await page.evaluate(() => document.querySelector('th[aria-sort] button')?.dataset.k === 'ea'), `${bname}: plain's 3 sorts by episodes`);
    await page.keyboard.press('Enter');
    ok(await page.locator('tr.x .card').count() === 1 && await page.locator('[role=dialog]:not([hidden])').count() === 0, `${bname}: plain opens the series in place, no dialog`);
    await page.keyboard.press('4');
    ok(await page.evaluate(() => document.querySelector('th[aria-sort] button')?.dataset.k === 'ch') && await page.locator('tr.x .card').count() === 1, `${bname}: plain's column keys work while a row is open`);
    await page.keyboard.press('Escape');
    await page.keyboard.press('1');
    // place-keeping (docs/interfaces.md §3, §6; kit F79, F118): the focused row holds its place within a pixel
    const at = (sel) => page.evaluate((s) => { const r = document.querySelector(s); const w = r && r.closest('.p-wrap, .t-list'); return r ? r.getBoundingClientRect().top - w.getBoundingClientRect().top : null; }, sel);
    const widths = () => page.evaluate(() => [...document.querySelectorAll('.p-tab th')].map((t) => t.getBoundingClientRect().width.toFixed(1)).join(','));
    for (let k = 0; k < 40; k++) await page.keyboard.press('ArrowDown');
    await page.evaluate(() => { document.querySelector('.p-wrap').scrollTop += 37; });
    const r0 = await at('tr.row.on');
    const w0 = await widths();
    await page.keyboard.press('Enter');
    const r1 = await at('tr.row.on');
    await page.keyboard.press('Escape');
    const r2 = await at('tr.row.on');
    await page.keyboard.press('2');
    const r3 = await at('tr.row.on');
    const w3 = await widths();
    ok(Math.abs(r1 - r0) <= 1 && Math.abs(r2 - r0) <= 1, `${bname}: plain's focused row holds its place through an open and a close (${r0}, ${r1}, ${r2})`);
    ok(Math.abs(r3 - r0) <= 1, `${bname}: plain's focused row holds its place through a sort (${r0}, ${r3})`);
    ok(w0 === w3, `${bname}: a sort moves no column`);
    await page.click('tr.row:nth-child(3)');
    const second = await page.evaluate(() => document.querySelectorAll('tr.row')[8].dataset.id);
    const sel2 = `tr.row[data-id="${second}"]`;
    const r4 = await at(sel2);
    await page.click(sel2);
    const r5 = await at(sel2);
    ok(r4 !== null && Math.abs(r5 - r4) <= 1, `${bname}: a row clicked while another above it is open stays under the pointer (${r4}, ${r5})`);
    await page.keyboard.press('Escape');
    await page.keyboard.press('1');
    await page.keyboard.press(`${mod}+k`);
    await page.keyboard.type('1');
    ok(/query "1"/.test(await st(page)) && await page.evaluate(() => document.querySelector('th[aria-sort] button')?.dataset.k === 't'), `${bname}: a digit typed in search is a digit, not a sort`);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await pick(page, '#pi', 'terminal');
    for (let k = 0; k < 30; k++) await page.keyboard.press('ArrowDown');
    const t1 = await at('.t-row.on');
    await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
    const t2 = await at('.t-row.on');
    ok(Math.abs(t2 - t1) <= 1, `${bname}: terminal's focused row holds its place through an open and a close (${t1}, ${t2})`);
    await pick(page, '#pi', 'tankobon');
    const t0 = await st(page);
    await page.locator('.pg li').first().hover();
    await page.keyboard.press('ArrowLeft');
    ok((await st(page)) !== t0 && await page.locator('.pg .folio').first().textContent() !== '— 1 —', `${bname}: tankōbon's ← turns the page`);
    // every interface in every palette it allows, with no error and no sideways scroll
    for (const [id, pals] of Object.entries(IF)) {
      await pick(page, '#pi', id);
      for (const p of pals) { await pick(page, '#pp', p); }
    }
    await page.check('#pa');
    ok((await page.locator('#pp option').count()) === 14, `${bname}: "any palette" offers all 14`);
    ok(errors.length === 0, `${bname}: no script error at 1280 (${errors.join(' | ')})`);
    await ctx.close();
  }
  // the looks: every interface, its default palette, at 1280 dark and 390 light
  for (const [width, scheme] of [[1280, 'dark'], [390, 'light']]) {
    const { page, ctx, errors } = await open(browser, width, scheme);
    for (const id of Object.keys(IF)) {
      await pick(page, '#pi', id);
      ok((await wide(page)) <= 0, `${bname}: ${id} at ${width} has no sideways scroll`);
      await page.screenshot({ path: join(shots, `${bname}-${width}-${id}.png`) });
    }
    await pick(page, '#pi', 'field');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.screenshot({ path: join(shots, `${bname}-${width}-field-open.png`) });
    ok(errors.length === 0, `${bname}: no script error at ${width} ${scheme} (${errors.join(' | ')})`);
    await ctx.close();
  }
  await browser.close();
}
server.close();
console.log(fails.length ? `FAIL: ${fails.length}` : 'ok: every check');
process.exit(fails.length ? 1 : 0);
