// Time to the homepage's rows and to a series page, five runs each, before and after, on a 150 ms, 4 Mbps link with
// Supabase answered from the fixture (e2e/fixtures/). Run by first-render.config.ts; prints, never asserts.
import { test, type Page } from '@playwright/test';
import { answer } from '../../e2e/fixtures/postgrest';

const SIDES = { after: 'http://127.0.0.1:47811', before: 'http://127.0.0.1:47812' };
const HOME = "document.querySelectorAll('div[role=button][tabindex=\"0\"]').length >= 5";
const SERIES = "document.body.innerText.includes('Alpha Chronicle') && document.body.innerText.includes('Episode 1')";

async function measure(page: Page, url: string, drawn: string) {
  await page.route(/\.supabase\.co\//, async (route) => {
    const r = route.request();
    const a = answer(r.url(), r.method(), r.headers()['accept'] ?? '');
    return a ? route.fulfill({ status: a.status, headers: a.headers, body: a.body }) : route.fulfill({ status: 404, body: '{}' });
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 500000, uploadThroughput: 125000 });
  let assets = 0;
  page.on('request', (r) => { if (r.url().includes('/assets/')) assets++; });
  await page.goto(url);
  await page.waitForFunction(drawn, null, { polling: 'raf', timeout: 30000 });
  return { t: await page.evaluate(() => Math.round(performance.now())), assets };
}

for (const [side, base] of Object.entries(SIDES))
  for (const [name, path, drawn] of [['home', '/', HOME], ['series', '/anime/alpha', SERIES]] as const)
    for (let i = 0; i < 5; i++)
      test(`${side} ${name} ${i}`, async ({ page }) => {
        const m = await measure(page, base + path, drawn);
        console.log(`RESULT ${side} ${name} t=${m.t} assets=${m.assets}`);
      });
