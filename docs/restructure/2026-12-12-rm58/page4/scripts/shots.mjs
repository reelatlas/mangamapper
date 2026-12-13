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
    await page.screenshot({ path: `${out}/e-${w}-${theme}-top.png`, clip: { x: 0, y: 0, width: w, height: Math.min(w === 1280 ? 1700 : 1900, total) } })
    if (theme === 'light' && w === 1280) {
      await page.locator('section[aria-labelledby="h-map"]').screenshot({ path: `${out}/e-${w}-map.png` })
      await page.locator('section[aria-labelledby="h-calls"]').screenshot({ path: `${out}/e-${w}-calls.png` })
      await page.locator('section[aria-labelledby="h-questions"]').screenshot({ path: `${out}/e-${w}-questions.png` })
    }
    console.log(w, theme, 'height', total, 'sideways overflow', wide, 'errors', errors.length, errors.slice(0, 2).join(' | '))
    await ctx.close()
  }
}
await browser.close()
