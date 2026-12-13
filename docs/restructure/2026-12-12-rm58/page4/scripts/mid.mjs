// Shots of the calls panel (open calls, then one answered call) and of one call at 390 px.
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const [page_, out] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(pathToFileURL(page_).href)
await page.locator('section[aria-labelledby="h-calls"]').screenshot({ path: `${out}/c-open.png` })
await page.locator('input[name="theme"][value="dark"]').check()
await page.locator('#which [data-which="all"]').click()
await page.locator('#call-6').screenshot({ path: `${out}/c-answered-dark.png` })
const fit = await page.evaluate(() => [...document.querySelectorAll('.scroll')].filter((s) => s.scrollWidth > s.clientWidth).length + ' of ' + document.querySelectorAll('.scroll').length + ' tables wider than their box at 1280')
const m = await ctx.newPage(); await m.setViewportSize({ width: 390, height: 844 }); await m.goto(pathToFileURL(page_).href)
await m.locator('#call-2').screenshot({ path: `${out}/c-390-call2.png` })
const wide = await m.evaluate(() => 'page overflow at 390: ' + (document.documentElement.scrollWidth - document.documentElement.clientWidth))
console.log(fit, '|', wide, '| errors', errors.length)
await browser.close()
