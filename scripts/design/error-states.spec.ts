// TRY BRANCH ONLY (RM57 round 2): every failure and empty state shot in one look, ?take=block or ?take=terminal.
//   npm run build && TAKE=terminal npx playwright test -c scripts/design/error-states.config.ts
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page, type Route } from '@playwright/test';
import { answer } from '../../e2e/fixtures/postgrest';

const TAKE = process.env.TAKE ?? 'block';
const OUT = resolve(import.meta.dirname, '../../shots-r2');
mkdirSync(OUT, { recursive: true });

type Supabase = 'fixture' | 'fail' | 'offline' | 'empty' | 'fail-map';

async function serve(page: Page, supabase: Supabase, baseURL: string) {
  let rowReads = 0;
  await page.route('**/*', async (route: Route) => {
    const req = route.request();
    const url = req.url();
    if (url.startsWith(baseURL)) return route.continue();
    if (/^https:\/\/fonts\.googleapis\.com\//.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (!/\.supabase\.co\//.test(url)) return route.abort('blockedbyclient');
    if (supabase === 'fail') return route.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"unavailable"}' });
    if (supabase === 'offline') return route.abort('internetdisconnected');
    // the map's own read of the series row is the page's second (useCatalogSeries asks first): it and its retries fail
    if (supabase === 'fail-map' && /\/rest\/v1\/series\?.*id=eq\./.test(url) && ++rowReads > 1)
      return route.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"unavailable"}' });
    const a = answer(url, req.method(), req.headers()['accept'] ?? '');
    if (!a) return route.abort('blockedbyclient');
    if (/\/rest\/v1\/series\b/.test(url) && supabase === 'empty')
      return route.fulfill({ status: 200, headers: { ...a.headers, 'content-range': '*/0' }, body: '[]' });
    return route.fulfill({ status: a.status, headers: a.headers, body: a.body });
  });
}

const WIDTHS = [
  { w: 1280, h: 800 },
  { w: 390, h: 844 },
];

const alert = (p: Page) => expect(p.getByRole('alert')).toBeVisible({ timeout: 60_000 });

const STATES: { state: string; supabase: Supabase; path: string; before?: (p: Page) => Promise<void>; then: (p: Page) => Promise<void> }[] = [
  { state: 'catalog-unavailable', supabase: 'fail', path: '/', then: alert },
  {
    state: 'offline', supabase: 'offline', path: '/', then: alert,
    before: async (p) => { await p.addInitScript(() => Object.defineProperty(Navigator.prototype, 'onLine', { get: () => false })); },
  },
  { state: 'view-unavailable', supabase: 'fixture', path: '/?force=view-load', then: alert },
  { state: 'list-render-failed', supabase: 'fixture', path: '/?force=list-crash', then: alert },
  {
    state: 'page-render-failed', supabase: 'fixture', path: '/', then: alert,
    before: async (p) => { await p.addInitScript(() => { String.prototype.localeCompare = () => { throw new Error('forced'); }; }); },
  },
  { state: 'page-not-found', supabase: 'fixture', path: '/no-such-page', then: alert },
  { state: 'series-unavailable', supabase: 'fail', path: '/anime/alpha', then: alert },
  { state: 'series-not-found', supabase: 'fixture', path: '/anime/no-such-series', then: alert },
  { state: 'mapping-unavailable', supabase: 'fail-map', path: '/anime/alpha', then: alert },
  { state: 'no-series', supabase: 'empty', path: '/', then: async (p) => { await expect(p.getByText('no_series')).toBeVisible(); } },
  {
    state: 'no-matches', supabase: 'fixture', path: '/', then: async (p) => {
      await expect(p.getByText('Alpha Chronicle')).toBeVisible();
      await p.getByRole('textbox', { name: 'search series' }).fill('zzzz');
      await expect(p.getByText('no_matches')).toBeVisible();
    },
  },
  {
    state: 'no-manga', supabase: 'fixture', path: '/', then: async (p) => {
      await expect(p.getByText('Charlie Original')).toBeVisible();
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Enter');
      await expect(p.getByRole('dialog')).toHaveAttribute('aria-label', 'Charlie Original — series map');
      await p.waitForTimeout(600);
    },
  },
];

for (const { state, supabase, path, before, then } of STATES) {
  for (const { w, h } of WIDTHS) {
    test(`${state} at ${w}`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width: w, height: h });
      await serve(page, supabase, baseURL!);
      if (before) await before(page);
      const t0 = Date.now();
      await page.goto(path + (path.includes('?') ? '&' : '?') + `take=${TAKE}`);
      await then(page);
      const waited = Date.now() - t0;
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/${TAKE}/${state}-${w}.jpg`, type: 'jpeg', quality: 82 });
      const said = (await page.locator('body').innerText()).replace(/\s+/g, ' ').trim().slice(0, 200);
      console.log(`STATE ${TAKE} ${state} ${w} ${waited}ms ${said}`);
    });
  }
}
