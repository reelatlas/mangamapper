// Renders the page headless at my widths in both themes, its main state open. Usage: node shots.mjs <index.html> <out dir>
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const [page_, out] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    for (const theme of ['light', 'dark']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(String(e)))
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
      await page.goto(pathToFileURL(page_).href)
      await page.locator(`input[name="theme"][value="${theme}"]`).check()
      await page.waitForTimeout(400)
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      await page.screenshot({ path: `${out}/${w}-${theme}-top.png`, clip: { x: 0, y: 0, width: w, height: Math.min(1800, await page.evaluate(() => document.documentElement.scrollHeight)) } })
      if (theme === 'light') await page.screenshot({ path: `${out}/${w}-${theme}-full.png`, fullPage: true })
      console.log(w, theme, 'height', await page.evaluate(() => document.documentElement.scrollHeight), 'sideways overflow', wide, 'errors', errors.length, errors.slice(0, 2).join(' | '))
      await ctx.close()
    }
  }
} finally { await browser.close() }
