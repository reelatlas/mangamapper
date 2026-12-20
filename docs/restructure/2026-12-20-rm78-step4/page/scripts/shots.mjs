// The workshop's first page seen before it is published (kit S52): 1280 and 390 px, light and dark, full page; and the
// checks a script can make. Usage: node scripts/shots.mjs <folder for the shots>
import { chromium } from '/Users/sean/Projects/mangamapper/node_modules/playwright/index.mjs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
const page = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = process.argv[2]
if (!out) { console.error('usage: node scripts/shots.mjs <folder for the shots>'); process.exit(2) }
const spec = JSON.parse(readFileSync(join(page, 'spec.json'), 'utf8'))
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
let failed = 0
const ok = (n, c, x = '') => { if (!c) failed++; console.log(c ? 'PASS' : 'FAIL', n, x) }
const norm = (s) => s.replace(/\s+/g, ' ').trim()
for (const [w, h] of [[1280, 900], [390, 844]]) for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto(pathToFileURL(join(page, 'index.html')).href)
  await p.locator(`input[name="theme"][value="${theme}"]`).check()
  await p.waitForTimeout(200)
  await p.screenshot({ path: `${out}/${w}-${theme}.png`, fullPage: true })
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  ok(`${w} ${theme} no sideways overflow of the page`, wide <= 0, wide)
  if (w === 1280 && theme === 'light') {
    ok(`${spec.cases.length} case panels`, await p.locator('section.panel[id^="case-"]').count() === spec.cases.length)
    ok('jump links', await p.locator('.jump a').count() === spec.cases.length)
    const text = norm(await p.evaluate(() => document.body.textContent))
    const strings = [spec.title, spec.sub, spec.line, spec.sketch_note, ...spec.cases.flatMap((c) => [c.name, c.what, ...(c.unsaid ?? []), ...(c.sketch ? [c.sketch] : []), ...(c.off ? [c.off] : [])])]
    const miss = strings.filter((s) => !text.includes(norm(s)))
    ok('every word of the spec is on the page', miss.length === 0, JSON.stringify(miss.slice(0, 5)))
    ok('no unfilled count', !/\{[a-z_]+\}/.test(text))
  }
  await ctx.close()
}
ok('no console error', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
process.exit(failed ? 1 : 0)
