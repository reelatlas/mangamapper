// RM57: every V1 state forced on the built app and shot, for my look (docs/PLAN.md RM57). Not in the gate: it writes
// pictures. Build first (`npm run build`), then:
//   npx playwright test -c scripts/design/v1-states.config.ts
// Each state's shots land in docs/restructure/2026-12-11-rm57/shots/<state>-<width>.jpg, and one line per state is
// printed: `STATE <state> <width> <what the page said>`. Supabase is answered from e2e/fixtures/, as the suite's is; a
// state the data cannot reach is forced at the network (a failure, a hang, an empty table) or, for a render that
// throws, by a text function made to throw once the list stands.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page, type Route } from '@playwright/test';
import { answer } from '../../e2e/fixtures/postgrest';

const OUT = resolve(import.meta.dirname, '../../docs/restructure/2026-12-11-rm57/shots');
mkdirSync(OUT, { recursive: true });

type Supabase = 'fixture' | 'hang' | 'fail' | 'offline' | 'empty';

async function serve(page: Page, supabase: Supabase, baseURL: string) {
  await page.route('**/*', async (route: Route) => {
    const req = route.request();
    const url = req.url();
    if (url.startsWith(baseURL)) return route.continue();
    if (/^https:\/\/fonts\.googleapis\.com\//.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (!/\.supabase\.co\//.test(url)) return route.abort('blockedbyclient');
    if (supabase === 'hang') return; // never answered: the page stays on its loading state
    if (supabase === 'fail') return route.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"unavailable"}' });
    if (supabase === 'offline') return route.abort('internetdisconnected');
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

async function shoot(page: Page, state: string, w: number) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${state}-${w}.jpg`, type: 'jpeg', quality: 82 });
  const said = (await page.locator('body').innerText()).replace(/\s+/g, ' ').trim().slice(0, 160);
  console.log(`STATE ${state} ${w} ${said}`);
}

const STATES: { state: string; supabase: Supabase; path: string; before?: (p: Page) => Promise<void>; then?: (p: Page) => Promise<void> }[] = [
  { state: 'home', supabase: 'fixture', path: '/', then: async (p) => { await expect(p.getByText('Alpha Chronicle')).toBeVisible(); } },
  { state: 'loading', supabase: 'hang', path: '/', then: async (p) => { await expect(p.getByText('fetch_series()')).toBeVisible(); } },
  { state: 'failed', supabase: 'fail', path: '/', then: async (p) => { const t0 = Date.now(); await expect(p.getByRole('alert')).toBeVisible({ timeout: 150_000 }); console.log(`WAITED failed ${Date.now() - t0} ms`); } },
  { state: 'offline', supabase: 'offline', path: '/', then: async (p) => { const t0 = Date.now(); await expect(p.getByRole('alert')).toBeVisible({ timeout: 150_000 }); console.log(`WAITED offline ${Date.now() - t0} ms`); } },
  { state: 'empty', supabase: 'empty', path: '/', then: async (p) => { await expect(p.getByText('no_matches')).toBeVisible(); } },
  {
    state: 'no-match', supabase: 'fixture', path: '/', then: async (p) => {
      await expect(p.getByText('Alpha Chronicle')).toBeVisible();
      await p.getByRole('textbox', { name: 'search series' }).fill('zzzz');
      await expect(p.getByText('no_matches')).toBeVisible();
    },
  },
  {
    // the suite's route to a series (e2e/interfaces.spec.ts focusAt): the arrow keys to its row, then Enter
    state: 'no-manga', supabase: 'fixture', path: '/', then: async (p) => {
      await expect(p.getByText('Charlie Original')).toBeVisible();
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Enter');
      await expect(p.getByRole('dialog')).toHaveAttribute('aria-label', 'Charlie Original — series map');
      await p.waitForTimeout(600);
    },
  },

  {
    // no data reaches it (any title is made text), so a render throw is forced: the home page sorts the catalog with
    // localeCompare as it renders (useCatalogBrowser, outside the interface's slot), and localeCompare is made to throw
    state: 'render-failed', supabase: 'fixture', path: '/', before: async (p) => {
      await p.addInitScript(() => { String.prototype.localeCompare = () => { throw new Error('forced for RM57'); }; });
    }, then: async (p) => {
      await expect(p.getByText('render_failed')).toBeVisible({ timeout: 15_000 });
    },
  },
  { state: 'not-found', supabase: 'fixture', path: '/no-such-page', then: async (p) => { await expect(p.getByText('route_not_found')).toBeVisible(); } },
  { state: 'about', supabase: 'fixture', path: '/about', then: async (p) => { await p.waitForLoadState('networkidle'); } },
];

for (const { state, supabase, path, before, then } of STATES) {
  for (const { w, h } of WIDTHS) {
    test(`${state} at ${w}`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width: w, height: h });
      await serve(page, supabase, baseURL!);
      if (before) await before(page);
      await page.goto(path);
      if (then) await then(page);
      await shoot(page, state, w);
    });
  }
}
