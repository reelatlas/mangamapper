// Every text field is 16px or more on a touch screen, so iOS Safari never zooms into it (kit pitfalls K100; Sean,
// 2026-12-10: "the Zoom interaction, let's just not have it for now on the iPhone"). Reads a built dist/ in WebKit as an
// iPhone (390 px) and an iPad (820 px), and in Chromium at 1280 px for the record. The home page only: V1 has no sign-in
// or library pages (RM58 call 2), and their fields share the same Input component.   node scripts/design/touch-fields.mjs [dist folder]
import { webkit, chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
const root = process.argv[2] || 'dist';
let bad = 0;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => { let p = join(root, decodeURIComponent(req.url.split('?')[0])); if (!existsSync(p) || p.endsWith('/')) p = join(root, 'index.html'); res.writeHead(200, { 'content-type': types[extname(p)] || 'text/html' }); res.end(readFileSync(p)); }).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;
for (const [name, bt, opts] of [['iPhone 390', webkit, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['iPad 820', webkit, { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }], ['desktop 1280', chromium, { viewport: { width: 1280, height: 860 } }]]) {
  const b = await bt.launch(); const ctx = await b.newContext(opts); const page = await ctx.newPage();
  for (const path of ['/']) {
    await page.goto(base + path); await page.waitForSelector('input');
    const sizes = await page.evaluate(() => [...document.querySelectorAll('input')].map((i) => `${i.id || i.type}:${getComputedStyle(i).fontSize}/${getComputedStyle(i).lineHeight}`));
    console.log(name.padEnd(13), path.padEnd(6), sizes.join('  '));
    if (opts.hasTouch) for (const s of sizes) if (parseFloat(s.split(':')[1]) < 16) { bad++; console.log(`FAIL  ${name} ${path}: ${s} is under 16px`); }
  }
  await b.close();
}
server.close();
console.log(bad ? `FAIL: ${bad} field(s) under 16px on a touch screen` : 'ok: every field is 16px or more on a touch screen');
process.exit(bad ? 1 : 0);
