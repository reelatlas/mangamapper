// The failure and empty states (RM57; docs/interfaces.md §6 holds the interface suite beside it): each forced on the
// build by how Supabase answers, the font sheets answered empty, anything else off the preview server refused.
import { expect, test, type Page } from '@playwright/test';
import { answer } from './fixtures/postgrest';

type Supabase = 'fixture' | 'down' | 'map-down' | 'offline' | 'empty';

/**
 * Serves the page with Supabase answered from the fixture, down (every read a 503), or with only the series page's
 * chapter map down (its own read of the series row, the page's second, and every read after it). Returns a setter, so
 * a test can bring the database back before it retries.
 */
async function serve(page: Page, supabase: Supabase, baseURL: string) {
  let mode = supabase;
  let rowReads = 0;
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (url.startsWith(baseURL)) return route.continue();
    if (/^https:\/\/fonts\.googleapis\.com\//.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (!/\.supabase\.co\//.test(url)) return route.abort('blockedbyclient');
    const down = { status: 503, contentType: 'application/json', body: '{"message":"unavailable"}' };
    if (mode === 'down') return route.fulfill(down);
    if (mode === 'offline') return route.abort('internetdisconnected');
    if (mode === 'map-down' && /\/rest\/v1\/series\?.*id=eq\./.test(url) && ++rowReads > 1) return route.fulfill(down);
    const a = answer(url, req.method(), req.headers()['accept'] ?? '');
    if (!a) return route.abort('blockedbyclient');
    if (mode === 'empty' && /\/rest\/v1\/series\b/.test(url))
      return route.fulfill({ status: 200, headers: { ...a.headers, 'content-range': '*/0' }, body: '[]' });
    return route.fulfill({ status: a.status, headers: a.headers, body: a.body });
  });
  return (next: Supabase) => {
    mode = next;
  };
}

const card = (page: Page) => page.getByRole('alert');

test.describe('a catalog that fails', () => {
  test('shows its failure within 15 s, one retry layer (RM57 call 1: was 35 s)', async ({ page, baseURL }) => {
    await serve(page, 'down', baseURL!);
    const t0 = Date.now();
    await page.goto('/');
    await expect(card(page)).toBeVisible({ timeout: 15_000 });
    expect(Date.now() - t0).toBeLessThan(15_000);
  });

  test('says fetch_series: failed under the header, and retry loads the catalog once it is back', async ({ page, baseURL }) => {
    const set = await serve(page, 'down', baseURL!);
    await page.goto('/');
    await expect(card(page)).toBeVisible({ timeout: 15_000 });
    await expect(card(page)).toContainText('fetch_series: failed');
    await expect(card(page)).toContainText("the catalog didn't load");
    await expect(page.getByRole('banner')).toBeVisible();
    set('fixture');
    await card(page).getByRole('button', { name: '> retry' }).click();
    await expect(card(page)).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'search series' })).toBeVisible();
  });
});

test.describe('a visitor offline', () => {
  test('says fetch_series: offline, and loads the catalog by itself when the network returns (RM57 call 2)', async ({ page, baseURL }) => {
    const set = await serve(page, 'offline', baseURL!);
    // the browser's own word on the network, which a test flips: false, then true with an online event
    await page.addInitScript(() => {
      (window as unknown as { __online: boolean }).__online = false;
      Object.defineProperty(Navigator.prototype, 'onLine', { get: () => (window as unknown as { __online: boolean }).__online });
    });
    await page.goto('/');
    await expect(card(page)).toContainText('fetch_series: offline', { timeout: 15_000 });
    await expect(card(page)).toContainText("the catalog loads when you're back");
    set('fixture');
    await page.evaluate(() => {
      (window as unknown as { __online: boolean }).__online = true;
      window.dispatchEvent(new Event('online'));
    });
    await expect(card(page)).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'search series' })).toBeVisible();
  });
});

test.describe('V1 has no sign-in and no library (RM58 call 2)', () => {
  for (const path of ['/auth', '/library', '/readers', '/progress']) {
    test(`${path} answers as any unknown address does`, async ({ page, baseURL }) => {
      await serve(page, 'fixture', baseURL!);
      await page.goto(path);
      await expect(card(page)).toContainText('open_page: none');
      await expect(card(page)).toContainText(`${path} does not exist`);
    });
  }

  test('no link, button or menu entry leads to either', async ({ page, baseURL }) => {
    await serve(page, 'fixture', baseURL!);
    for (const path of ['/', '/about', '/anime/alpha']) {
      await page.goto(path);
      await expect(page.getByRole('banner').getByRole('link', { name: /about/ })).toBeVisible();
      await expect(page.locator('a[href^="/auth"], a[href^="/library"]')).toHaveCount(0);
      await expect(page.getByText(/sign_in|library_data/)).toHaveCount(0);
    }
  });
});

test.describe('the error card on every page', () => {
  test('an address with no page says open_page: none and the address as typed', async ({ page, baseURL }) => {
    await serve(page, 'fixture', baseURL!);
    await page.goto('/animes/one-pice');
    await expect(card(page)).toContainText('open_page: none');
    await expect(card(page)).toContainText('/animes/one-pice does not exist');
    await expect(card(page).getByRole('link', { name: '> return_home' })).toHaveAttribute('href', '/');
    await expect(page.getByRole('banner')).toBeVisible();
  });

  test('a page that throws says draw_page: failed, the header kept, with retry and return_home', async ({ page, baseURL }) => {
    await serve(page, 'fixture', baseURL!);
    await page.addInitScript(() => {
      String.prototype.localeCompare = () => {
        throw new Error('forced');
      };
    });
    await page.goto('/');
    await expect(card(page)).toContainText('draw_page: failed');
    await expect(card(page)).toContainText('this page hit a bug');
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(card(page).getByRole('button', { name: '> retry' })).toBeVisible();
    await expect(card(page).getByRole('link', { name: '> return_home' })).toBeVisible();
  });

  test('a series no id matches says fetch_series: none', async ({ page, baseURL }) => {
    await serve(page, 'fixture', baseURL!);
    await page.goto('/anime/no-such-series');
    await expect(card(page)).toContainText('fetch_series: none');
    await expect(card(page)).toContainText('no series lives here');
  });

  test('a series that fails says fetch_series: failed, with retry and return_home', async ({ page, baseURL }) => {
    await serve(page, 'down', baseURL!);
    await page.goto('/anime/alpha');
    await expect(card(page)).toContainText('fetch_series: failed', { timeout: 15_000 });
    await expect(card(page)).toContainText("the series didn't load");
    await expect(card(page).getByRole('link', { name: '> return_home' })).toBeVisible();
  });

  test('a chapter map that fails says fetch_mapping: failed, and the rest of the page stands', async ({ page, baseURL }) => {
    await serve(page, 'map-down', baseURL!);
    await page.goto('/anime/alpha');
    await expect(card(page)).toContainText('fetch_mapping: failed', { timeout: 15_000 });
    await expect(card(page)).toContainText("the chapter map didn't load");
    await expect(page.getByText('Alpha Chronicle').first()).toBeVisible();
  });
});

test.describe('nothing to show', () => {
  test('a search no series answers to says // no_matches and the query (RM57)', async ({ page, baseURL }) => {
    await serve(page, 'fixture', baseURL!);
    await page.goto('/');
    await page.getByRole('textbox', { name: 'search series' }).fill('zzzz');
    await expect(page.getByText('// no_matches')).toBeVisible();
    await expect(page.getByText('no results for "zzzz"')).toBeVisible();
  });

  test('a catalog with no series says // no_series, never no_matches (RM57 call 3)', async ({ page, baseURL }) => {
    await serve(page, 'empty', baseURL!);
    await page.goto('/');
    await expect(page.getByText('// no_series')).toBeVisible();
    await expect(page.getByText('the catalog is empty')).toBeVisible();
    await expect(page.getByText('// no_matches')).toHaveCount(0);
  });

  test('a series with nothing to map says // nothing_to_map in its card, never a dash (RM57 call 7, RM80 row 4)', async ({ page, baseURL }) => {
    await serve(page, 'fixture', baseURL!);
    await page.goto('/');
    await page.locator('div[role="button"][tabindex="0"]', { hasText: 'Charlie Original' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Charlie Original — series map');
    await expect(dialog.getByText('// nothing_to_map')).toBeVisible();
    await expect(dialog.getByText('// no_manga')).toHaveCount(0);
  });
});
