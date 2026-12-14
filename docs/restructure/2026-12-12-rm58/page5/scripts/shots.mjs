// Renders the page at 1280 and 390 px in both themes, and its two main panels at 1280.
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
    await page.waitForTimeout(300)
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    const tables = await page.evaluate(() => [...document.querySelectorAll('.scroll')].filter((s) => s.scrollWidth > s.clientWidth).length + ' of ' + document.querySelectorAll('.scroll').length)
    await page.screenshot({ path: `${out}/w-${w}-${theme}-top.png`, clip: { x: 0, y: 0, width: w, height: Math.min(w === 1280 ? 2300 : 1900, total) } })
    if (theme === 'dark' && w === 1280) await page.locator('#rows .list').first().screenshot({ path: `${out}/w-${w}-first.png` })
    if (theme === 'light') await page.locator('#continue').screenshot({ path: `${out}/w-${w}-continue.png` })
    if (theme === 'light') await page.locator('#W1').screenshot({ path: `${out}/w-${w}-card.png` })
    if (theme === 'dark' && w === 390) await page.locator('#W17').screenshot({ path: `${out}/w-${w}-card-dark.png` })
    if (theme === 'light' && w === 1280) await page.locator('#rows .list').nth(2).screenshot({ path: `${out}/w-${w}-series.png` })
    console.log(w, theme, 'height', total, 'sideways overflow', wide, 'tables wider than their box', tables, 'errors', errors.length, errors.slice(0, 2).join(' | '))
    await ctx.close()
  }
}
await browser.close()
