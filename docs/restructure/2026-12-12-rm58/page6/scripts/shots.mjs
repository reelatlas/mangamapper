// Renders the page at 1280 and 390 px in both themes, with a series open, and reports overflow and errors.
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const [page_, out] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
for (const [w, h] of [[1280, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    await page.goto(pathToFileURL(page_).href)
    await page.locator(`input[name="theme"][value="${theme}"]`).check()
    if (theme === 'dark') await page.locator('[data-series="sket-dance"]').click()
    await page.waitForTimeout(300)
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    const tables = await page.evaluate(() => [...document.querySelectorAll('.scroll')].filter((s) => s.scrollWidth > s.clientWidth).length + ' of ' + document.querySelectorAll('.scroll').length)
    await page.screenshot({ path: `${out}/p6-${w}-${theme}.png`, clip: { x: 0, y: 0, width: w, height: Math.min(w === 1280 ? 2200 : 2600, total) } })
    await page.locator('#series-panel').screenshot({ path: `${out}/p6-${w}-${theme}-series.png` })
    console.log(w, theme, 'height', total, 'sideways overflow', wide, 'tables wider than their box', tables, 'errors', errors.length, errors.slice(0, 2).join(' | '))
    await ctx.close()
  }
}
await browser.close()
