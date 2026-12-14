// Shoots the page headless in the installed Chrome at 390 and 1440 px, light and dark, with a worded episode open, and
// probes it: three series picked through the search and the selects, an episode each, the rows table never empty, a
// ready case and a call's link pressed, no console error. Ends with PROBE ok, or exits 1.
//   node shots.mjs <page> <shots dir>
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
const [page_, out] = process.argv.slice(2)
if (!page_ || !out) { console.error('usage: shots.mjs <page> <shots dir>'); process.exit(2) }
mkdirSync(out, { recursive: true })
const url = pathToFileURL(page_).href
const browser = await chromium.launch({ channel: 'chrome' })
let bad = 0
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w === 390, isMobile: w === 390 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    await page.goto(url + (theme === 'dark' ? '#a-certain-scientific-railgun--12' : '#naruto-shippuden--162'))
    await page.locator(`input[name="theme"][value="${theme}"]`).check()
    await page.mouse.move(0, 0)   // the pointer off every control, so no hover is shot
    await page.waitForTimeout(300)
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.scroll')].filter((b) => b.offsetParent && b.scrollWidth > b.clientWidth).length)
    const fields = await page.evaluate(() => [...document.querySelectorAll('input.input, select')].map((f) => parseFloat(getComputedStyle(f).fontSize)))
    await page.screenshot({ path: `${out}/rm78-${w}-${theme}.png`, fullPage: true })
    await page.locator('#pick-panel').screenshot({ path: `${out}/rm78-${w}-${theme}-episode.png` })
    console.log(w, theme, 'height', total, 'sideways overflow', wide, 'boxes that scroll sideways', boxes, 'field font sizes', fields.join(','), 'errors', errors.length, errors.slice(0, 2).join(' | '))
    if (wide > 0 || (w === 390 && boxes) || errors.length || (w === 390 && fields.some((f) => f < 16))) bad++
    await ctx.close()
  }
}
// One Piece 504 at 390: a bare chapter an earlier episode also lists
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  await page.goto(url + '#one-piece--504')
  await page.waitForTimeout(300)
  await page.locator('#pick-panel').screenshot({ path: `${out}/rm78-390-light-one-piece-504.png` })
  console.log('one piece 504 block:', (await page.locator('#stack li').first().innerText()).replace(/\n/g, ' / '))
  await ctx.close()
}
// the probe
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
await page.goto(url)
const rowsDrawn = () => page.locator('#rows tbody tr').count()
for (const [words, nth] of [['one piece', 30], ['naruto', 5], ['railgun', 12]]) {
  await page.locator('#find').fill(words)
  const first = await page.locator('#series option').first().getAttribute('value')
  await page.locator('#series').selectOption(first)
  const ep = await page.locator('#episode option').nth(nth).getAttribute('value')
  await page.locator('#episode').selectOption(ep)
  const k = await rowsDrawn()
  const where = await page.locator('#where').textContent()
  console.log('probe', words, '->', where, '| rows drawn', k)
  if (!k) { console.log('PROBE-ERR no rows for', where); bad++ }
}
await page.locator('#cases button', { hasText: 'One Piece 504' }).click()
console.log('probe case One Piece 504 ->', await page.locator('#where').textContent(), '| rows', await rowsDrawn())
await page.locator('#calls a').nth(3).click()
await page.waitForTimeout(200)
console.log('probe call 4 ->', await page.locator('#where').textContent(), '| rows', await rowsDrawn())
if (errors.length) { console.log('PROBE-ERR console', errors.join(' | ')); bad++ }
await browser.close()
console.log(bad ? `PROBE failed: ${bad}` : 'PROBE ok')
process.exitCode = bad ? 1 : 0
