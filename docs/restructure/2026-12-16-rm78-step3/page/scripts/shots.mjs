import { chromium } from '/Users/sean/Projects/mangamapper/node_modules/playwright/index.mjs'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
const page_ = '/private/tmp/claude-501/s/012739196640/scratchpad/page/index.html'
const out = '/private/tmp/claude-501/s/012739196640/scratchpad/page/shots'
const rows = JSON.parse(readFileSync('/private/tmp/claude-501/s/012739196640/scratchpad/page/rows.json', 'utf8'))
const exp = { lists: 0, rows: 0, t: {}, research: 0 }
for (const f of Object.values(rows)) { exp.research += f.research.length; for (const l of f.lists) { exp.lists++; for (const r of l.rows) { exp.rows++; exp.t[r[3]] = (exp.t[r[3]] || 0) + 1 } } }
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra)
async function open(w, h, theme, hash = '') {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(pathToFileURL(page_).href + hash)
  await page.locator(`input[name="theme"][value="${theme}"]`).check()
  await page.waitForTimeout(300)
  return page
}
const shown = (p) => p.evaluate(() => document.querySelectorAll('#lists .item').length)
for (const [w, h] of [[1280, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    let page = await open(w, h, theme)
    await page.screenshot({ path: `${out}/${w}-${theme}-default.png` })
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    ok(`${w} ${theme} no sideways overflow`, wide <= 0, wide)
    await page.context().close()
    page = await open(w, h, theme, '#view=settled')
    await page.locator('[data-toggle^="fr-"]').first().click()
    await page.locator('[data-toggle^="nt-"]').first().click()
    await page.locator('.item').filter({ has: page.locator('[data-toggle^="fr-"][aria-pressed="true"]') }).first().scrollIntoViewIfNeeded()
    await page.screenshot({ path: `${out}/${w}-${theme}-settled.png` })
    const wide2 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    ok(`${w} ${theme} settled no sideways overflow`, wide2 <= 0, wide2)
    await page.context().close()
  }
}
// assertions at 1280 light
const page = await open(1280, 900, 'light')
const head = await page.evaluate(() => ({ sub: document.getElementById('sub').textContent, ext: document.getElementById('by-extent').textContent, rs: document.getElementById('n-research').textContent }))
console.log(head.sub, '|', head.ext, '|', head.rs)
const f = (v) => v.toLocaleString('en-US')
ok('head lists/rows', head.sub.startsWith(`${f(exp.lists)} lists read into ${f(exp.rows)} rows`), JSON.stringify([exp.lists, exp.rows]))
ok('head extents', head.ext === `Rows by extent: whole ${f(exp.t.whole)} · partially adapted ${f(exp.t.partially_adapted)} · a few pages ${f(exp.t.few_pages)} · moved scene ${f(exp.t.moved_scene)} · shortened ${f(exp.t.shortened)}`)
ok('head research', head.rs === `${exp.research} lists sent to research`)
const views = await page.evaluate(() => [...document.querySelectorAll('[data-view]')].map((b) => [b.dataset.view, b.textContent, Number(b.querySelector('.chip-n').textContent.replace(/,/g, ''))]))
console.log(JSON.stringify(views))
for (const [id, label, count] of views) {
  await page.evaluate((v) => { location.hash = '#view=' + v }, id)
  await page.waitForTimeout(150)
  let prev = -1
  for (let i = 0; i < 400; i++) { await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(25); const c = await shown(page); if (c === prev && c >= Math.min(count, 1)) { if (c === count) break; } prev = c; if (c === count) break }
  const c = await shown(page)
  const label2 = await page.evaluate(() => document.getElementById('shown').textContent)
  ok(`view ${id} count ${count}`, c === count && label2.startsWith(f(count) + ' of'), `rendered ${c}; ${label2}`)
}
await page.evaluate(() => { location.hash = '#q=naruto-shippuden%20120' })
await page.waitForTimeout(300)
const one = await page.evaluate(() => [document.querySelectorAll('#lists .item').length, document.querySelector('#lists .item')?.textContent.slice(0, 60)])
ok('search naruto-shippuden 120 leaves one', one[0] === 1, JSON.stringify(one))
await page.keyboard.press('Escape'); await page.evaluate(() => document.activeElement.blur())
await page.keyboard.press('/'); ok('slash focuses search', await page.evaluate(() => document.activeElement.id === 'q'))
await page.fill('#q', 'naruto 120'); await page.waitForTimeout(300)
console.log('naruto 120 ->', await shown(page), 'hash', await page.evaluate(() => location.hash))
ok('no console error', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
