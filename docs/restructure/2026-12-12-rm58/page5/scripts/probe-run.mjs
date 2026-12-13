import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
const [page_, probe] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
const out = []
page.on('console', (m) => out.push(m.text()))
page.on('pageerror', (e) => out.push('PAGEERROR ' + e))
await page.goto(pathToFileURL(page_).href)
await page.evaluate(readFileSync(probe, 'utf8'))
console.log(out.join('\n'))
await browser.close()
process.exitCode = out.some((l) => l === 'PROBE ok') ? 0 : 1
