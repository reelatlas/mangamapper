// The failure and empty states (RM57; docs/interfaces.md §6 holds the interface suite beside it): each forced on the
// build by how Supabase answers, the font sheets answered empty, anything else off the preview server refused.
import { expect, test, type Page } from '@playwright/test';
import { answer } from './fixtures/postgrest';

type Supabase = 'fixture' | 'down';

/** Serves the page with Supabase answered from the fixture, or down (every read a 503). */
async function serve(page: Page, supabase: Supabase, baseURL: string) {
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (url.startsWith(baseURL)) return route.continue();
    if (/^https:\/\/fonts\.googleapis\.com\//.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (!/\.supabase\.co\//.test(url)) return route.abort('blockedbyclient');
    if (supabase === 'down') return route.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"unavailable"}' });
    const a = answer(url, req.method(), req.headers()['accept'] ?? '');
    if (!a) return route.abort('blockedbyclient');
    return route.fulfill({ status: a.status, headers: a.headers, body: a.body });
  });
}

test.describe('a catalog that fails', () => {
  test('shows its failure within 15 s, one retry layer (RM57 call 1: was 35 s)', async ({ page, baseURL }) => {
    await serve(page, 'down', baseURL!);
    const t0 = Date.now();
    await page.goto('/');
    await expect(page.getByRole('alert')).toBeVisible({ timeout: 15_000 });
    expect(Date.now() - t0).toBeLessThan(15_000);
  });
});
