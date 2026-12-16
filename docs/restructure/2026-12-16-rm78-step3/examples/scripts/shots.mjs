import { chromium } from '/Users/sean/Projects/mangamapper/node_modules/playwright/index.mjs'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
const dir = '/private/tmp/claude-501/s/012739196640/scratchpad/examples'
const spec = JSON.parse(readFileSync(dir + '/spec.json', 'utf8'))
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const ok = (n, c, x = '') => console.log(c ? 'PASS' : 'FAIL', n, x)
const norm = (s) => s.replace(/\s+/g, ' ').trim()
const strings = []
const walk = (v) => { if (typeof v === 'string') strings.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk) }
walk({ ...spec, cases: spec.cases.map((c) => ({ ...c, app: undefined })) })
spec.cases.forEach((c) => strings.push(...c.app.map((l) => l.trim()).filter(Boolean)))
for (const [w, h] of [[1280, 900], [390, 844]]) for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto(pathToFileURL(dir + '/index.html').href)
  await p.locator(`input[name="theme"][value="${theme}"]`).check()
  await p.locator('details.rules summary').click()
  await p.waitForTimeout(200)
  await p.screenshot({ path: `${dir}/shots/${w}-${theme}.png`, fullPage: true })
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  ok(`${w} ${theme} no sideways overflow`, wide <= 0, wide)
  if (w === 1280 && theme === 'light') {
    ok('nine panels', await p.locator('section.panel[id^="case-"]').count() === 9)
    ok('three My call tags', await p.locator('.case-head .chip', { hasText: 'My call' }).count() === 3)
    const text = norm(await p.evaluate(() => document.body.textContent))
    const miss = strings.filter((s) => !text.includes(norm(s)))
    ok('every spec string present', miss.length === 0, JSON.stringify(miss.slice(0, 5)))
    ok('jump links', await p.locator('.jump a').count() === 9)
  }
  await ctx.close()
}
ok('no console error', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
