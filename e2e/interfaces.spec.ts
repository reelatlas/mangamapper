// The tests every interface passes (docs/interfaces.md §6), run against each registry entry at status built or
// shipped, on the fixture catalog (e2e/fixtures/): every Supabase read is answered by `page.route`, the font
// stylesheets with an empty sheet, and any other request off the preview server is refused and fails the test, so
// nothing here reaches the network and the product has no test-only branch. Today one interface, the field, passes
// them.
import { expect, test, type Page } from '@playwright/test';
import { ANSWERS, SERIES } from './fixtures/catalog';
import { answer } from './fixtures/postgrest';
import { INTERFACES, INTERFACE_IDS, INTERFACE_STORAGE_KEY } from '../src/interfaces/registry';

const PUBLIC = SERIES.filter((s) => s.visibility === 'public');
const TITLES = PUBLIC.map((s) => String(s.title)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const idOf = (title: string) => String(PUBLIC.find((s) => s.title === title)!.id);
/**
 * The series a query keeps, in the order the catalog browser ranks them (src/hooks/useCatalogBrowser.ts, RM56): the
 * title starting with the query (an article skipped), then a word of it, then anywhere in it, then another name;
 * written again here, so the suite checks the browser's order and does not borrow it.
 */
const kept = (q: string) => {
  const rank = (title: string) => {
    const t = title.toLowerCase();
    if (t.startsWith(q) || t.replace(/^(a|an|the)\s+/, '').startsWith(q)) return 0;
    if (t.split(/[\s\-:;.,!?'"()[\]/☆×]/).some((w) => w.startsWith(q) && w)) return 1;
    if (t.includes(q)) return 2;
    const row = PUBLIC.find((s) => s.title === title)!;
    // the native and the romanized titles, never the synonyms (RM59)
    return String(row.title_native ?? '').toLowerCase().includes(q) || String(row.title_romanized ?? '').toLowerCase().includes(q) ? 3 : -1;
  };
  return TITLES.map((t) => ({ t, r: rank(t) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r)
    .map((x) => x.t);
};

const TESTED = INTERFACE_IDS.filter((id) => ['built', 'shipped'].includes(INTERFACES[id].status));

/**
 * Holds the page to the preview server and the fixture: a Supabase read is answered from the fixture, a font
 * stylesheet with an empty sheet (the system fallback, the same on every read), and anything else off the server, or
 * a read the fixture cannot answer, is refused and kept, and fails the test.
 */
async function openCatalog(page: Page, id: string, baseURL: string) {
  const unanswered: string[] = [];
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (url.startsWith(baseURL)) return route.continue();
    if (/^https:\/\/fonts\.googleapis\.com\//.test(url))
      return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    const a = /\.supabase\.co\//.test(url) ? answer(url, req.method(), req.headers()['accept'] ?? '') : null;
    if (!a) {
      unanswered.push(`${req.method()} ${url}`);
      return route.abort('blockedbyclient');
    }
    return route.fulfill({ status: a.status, headers: a.headers, body: a.body });
  });
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [INTERFACE_STORAGE_KEY, id]);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-interface', id);
  await expect(rows(page)).toHaveCount(PUBLIC.length);
  return unanswered;
}

// What the suite reads of an interface's page. The field's own words for each, until a second interface asks for a
// shared mark (a `data-*` the parts state, as the strip's segments will at RM50).
const rows = (page: Page) => page.locator('div[role="button"][tabindex="0"]');
const search = (page: Page) => page.getByRole('textbox', { name: 'search series' });
const dialog = (page: Page) => page.getByRole('dialog');
const titles = (page: Page) => rows(page).evaluateAll((els) => els.map((e) => e.children[1].textContent ?? ''));
/** The focused series: the row whose cursor mark (`> `) is lit. */
const focused = (page: Page) =>
  rows(page).evaluateAll((els) => {
    const lit = els.map((e) => Number(getComputedStyle(e.children[0]).opacity));
    const i = lit.indexOf(Math.max(...lit));
    return { title: els[i].children[1].textContent ?? '', top: els[i].getBoundingClientRect().top };
  });
/** Waits for the fonts and two frames, so a read of a place is not taken before the page has settled. */
const settled = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
const rowTop = (page: Page, title: string) =>
  rows(page).filter({ hasText: title }).evaluate((e) => e.getBoundingClientRect().top);
/** Walks the focus from the first series to the one at `index`, a key a step. */
async function focusAt(page: Page, index: number) {
  await expect.poll(async () => (await focused(page)).title).toBe(TITLES[0]);
  for (let i = 0; i < index; i++) await page.keyboard.press('ArrowDown');
  await expect.poll(async () => (await focused(page)).title).toBe(TITLES[index]);
}

for (const id of TESTED) {
  test.describe(`the interface ${id}`, () => {
    let unanswered: string[] = [];
    test.beforeEach(async ({ page, baseURL }) => {
      unanswered = await openCatalog(page, id, baseURL!);
    });
    test.afterEach(() => {
      expect(unanswered, 'every request answered by the fixture').toEqual([]);
    });

    test('lists every public series, A to Z, and never a staged one', async ({ page }) => {
      expect(await titles(page)).toEqual(TITLES);
      await expect(page.getByText('Zulu Staged')).toHaveCount(0);
    });

    test('reaches every series by the keys, each showing one of the three honest answer states', async ({ page }) => {
      for (const [i, title] of TITLES.entries()) {
        await focusAt(page, i);
        await page.keyboard.press('Enter');
        const card = dialog(page);
        await expect(card).toHaveAttribute('aria-label', `${title} — series map`);
        const ch = card.getByRole('textbox', { name: `map ch for ${title}` });
        const state = ANSWERS[idOf(title) as keyof typeof ANSWERS];
        if (state === 'no manga source') {
          await expect(ch).toHaveCount(0);
          await expect(card.getByText('—', { exact: true }).first()).toBeVisible();
        } else {
          const total = Number(PUBLIC.find((s) => s.title === title)!.total_chapters);
          await expect(ch).toHaveValue(/^\d+$/);
          const at = Number(await ch.inputValue());
          await expect(card.getByText(`/${total}`, { exact: true })).toBeVisible();
          if (state === 'fully adapted') expect(at).toBe(total);
          else expect(at).toBeLessThan(total);
        }
        await expect(card).not.toContainText(/NaN|undefined/);
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toHaveCount(0);
        await page.keyboard.press('ControlOrMeta+k');
        await page.keyboard.press('Escape'); // back to the top: the search's empty rung blurs it
        await page.reload();
        await expect(rows(page)).toHaveCount(PUBLIC.length);
      }
    });

    test('filters by the query to the same series as the browser does', async ({ page }) => {
      for (const q of ['echo', 'ri', 'アルファ', 'when they cry', 'zulu']) {
        await search(page).fill(q);
        await expect.poll(() => titles(page)).toEqual(kept(q.toLowerCase()));
      }
      await search(page).fill('');
      await expect.poll(() => titles(page)).toEqual(TITLES);
    });

    test('takes a digit typed in the search as a digit of the query', async ({ page }) => {
      await page.keyboard.press('ControlOrMeta+k');
      await page.keyboard.type('2');
      await expect(search(page)).toHaveValue('2');
      await expect.poll(() => titles(page)).toEqual(kept('2'));
    });

    test('the names switch: English alone shows and searches the English title, kept on a reload (RM56)', async ({ page }) => {
      const names = (label: string) => page.getByRole('group', { name: 'names' }).getByRole('button', { name: label, exact: true });
      await expect(names('all names')).toHaveAttribute('aria-pressed', 'true');
      await expect(rows(page).filter({ hasText: 'Alpha Chronicle' })).toContainText('アルファ年代記');
      await names('english').click();
      await expect(names('english')).toHaveAttribute('aria-pressed', 'true');
      await expect(names('english')).not.toBeFocused(); // a click leaves the focus where it was
      await expect(rows(page).filter({ hasText: 'Alpha Chronicle' })).not.toContainText('アルファ年代記');
      await search(page).fill('アルファ');
      await expect.poll(() => titles(page)).toEqual([]);
      await search(page).fill('');
      await page.reload();
      await expect(rows(page)).toHaveCount(PUBLIC.length);
      await expect(names('english')).toHaveAttribute('aria-pressed', 'true');
    });

    test('the count under the search: every series, or how many the search keeps (RM56)', async ({ page }) => {
      const count = page.getByText(/^\d+( of \d+)? series$/);
      await expect(count).toHaveText(`${PUBLIC.length} series`);
      await search(page).fill('bravo');
      await expect(count).toHaveText(`1 of ${PUBLIC.length} series`);
    });

    test('the rail follows the list: a mark a run of letters while searching, A to Z when cleared, one lit (RM56)', async ({ page }) => {
      const rail = () =>
        page.locator('button[aria-label^="jump to"]').evaluateAll((els) => ({
          order: els.map((e) => e.textContent).join(''),
          lit: els.filter((e) => e.classList.contains('text-primary')).map((e) => e.textContent).join(''),
        }));
      // one mark a run of rows that share a first letter, in the list's order (a ranked list may repeat a letter)
      const firsts = (list: string[]) =>
        list
          .map((t) => (/[0-9]/.test(t[0]) ? '#' : t[0].toUpperCase()))
          .filter((L, i, all) => i === 0 || all[i - 1] !== L)
          .join('');
      await search(page).fill('o');
      await expect.poll(() => titles(page)).toEqual(kept('o'));
      await expect.poll(async () => (await rail()).order).toBe(firsts(kept('o')));
      await settled(page);
      await expect.poll(async () => (await rail()).lit).toBe(kept('o')[0][0].toUpperCase());
      await page.keyboard.press('Escape');
      await expect.poll(async () => (await rail()).order).toBe(firsts(TITLES));
      await settled(page);
      await expect.poll(async () => (await rail()).lit.length).toBe(1);
    });

    test('a row\'s title and its status share one baseline (RM56)', async ({ page }) => {
      await settled(page);
      const gap = await rows(page).first().evaluate((row) => {
        const base = (el: Element) => {
          const m = document.createElement('span');
          m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
          el.appendChild(m);
          const y = m.getBoundingClientRect().top;
          m.remove();
          return y;
        };
        return Math.abs(base(row.children[1]) - base(row.children[2].firstElementChild ?? row.children[2]));
      });
      expect(gap).toBeLessThanOrEqual(0.5);
    });

    test.describe('the keymap of §4', () => {
      test('⌘K or ctrl K activates search from anywhere', async ({ page }) => {
        await page.locator('body').click({ position: { x: 5, y: 400 } });
        await page.keyboard.press('ControlOrMeta+k');
        await expect(search(page)).toBeFocused();
      });

      test('↑ and ↓ move the focus one series', async ({ page }) => {
        await focusAt(page, 2);
        await page.keyboard.press('ArrowUp');
        await expect.poll(async () => (await focused(page)).title).toBe(TITLES[1]);
      });

      test('Enter opens the focused series, from the list or from the search', async ({ page }) => {
        await focusAt(page, 3);
        await page.keyboard.press('Enter');
        await expect(dialog(page)).toHaveAttribute('aria-label', `${TITLES[3]} — series map`);
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toHaveCount(0);
        await search(page).fill('bravo');
        await expect.poll(() => titles(page)).toEqual(['Bravo Complete']);
        await search(page).press('Enter');
        await expect(dialog(page)).toHaveAttribute('aria-label', 'Bravo Complete — series map');
      });

      test("Esc's ladder: open closes; text clears and stays; empty blurs; a held query clears and activates", async ({ page }) => {
        await focusAt(page, 1);
        await page.keyboard.press('Enter');
        await expect(dialog(page)).toHaveCount(1);
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toHaveCount(0);

        await page.keyboard.press('ControlOrMeta+k');
        await page.keyboard.type('alp');
        await page.keyboard.press('Escape');
        await expect(search(page)).toHaveValue('');
        await expect(search(page)).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(search(page)).not.toBeFocused();

        await search(page).fill('bra');
        await search(page).blur();
        await page.keyboard.press('Escape');
        await expect(search(page)).toHaveValue('');
        await expect(search(page)).toBeFocused();
      });
    });

    test.describe('your place is kept (§3; kit F79)', () => {
      test('an open and its close keep the focused series within a pixel of its place', async ({ page }) => {
        await focusAt(page, 2);
        await settled(page);
        const before = await rowTop(page, TITLES[2]);
        await page.keyboard.press('Enter');
        await expect(dialog(page)).toHaveCount(1);
        expect(Math.abs((await rowTop(page, TITLES[2])) - before)).toBeLessThanOrEqual(1);
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toHaveCount(0);
        expect(Math.abs((await rowTop(page, TITLES[2])) - before)).toBeLessThanOrEqual(1);
      });

      test('a filter that keeps the focused series draws the series it keeps', async ({ page }) => {
        await focusAt(page, 2);
        await search(page).fill('i'); // keeps the focused series and drops one above it
        await expect.poll(() => titles(page)).toEqual(kept('i'));
        expect(kept('i')).toContain(TITLES[2]);
      });

      test('a typed filter moves the focus to its first match, by design (RM56; kit F79)', async ({ page }) => {
        // was this suite's one known failure, "a filter keeps the focused series within a pixel of its place": my
        // ruling of 2026-12-10 made a typed filter move me ("as you type, it should match you to what you're typing")
        await focusAt(page, 2);
        await search(page).fill('i');
        await expect.poll(() => titles(page)).toEqual(kept('i'));
        await settled(page);
        await expect.poll(async () => (await focused(page)).title).toBe(kept('i')[0]);
      });

      test('Esc after a filter keeps the series found in focus, the whole list back around it (RM56)', async ({ page }) => {
        await search(page).fill('fox');
        await expect.poll(() => titles(page)).toEqual(['Foxtrot Rising']);
        await page.keyboard.press('Escape');
        await expect(search(page)).toHaveValue('');
        await expect(rows(page)).toHaveCount(PUBLIC.length);
        await settled(page);
        await expect.poll(async () => (await focused(page)).title).toBe('Foxtrot Rising');
      });

      test('a series opened before the search has filtered stays open as the filter lands (RM57 call 8)', async ({ page }) => {
        // the search filters 200 ms after the last key (QUERY_DEBOUNCE_MS): a click inside that wait opened the card,
        // and the late filter, a change of the list, closed it; the open series is kept by id through a filter (§3)
        await search(page).fill('alpha');
        await rows(page).filter({ hasText: 'Alpha Chronicle' }).click();
        await expect(dialog(page)).toBeVisible();
        await expect.poll(() => titles(page)).toEqual(kept('alpha'));
        await page.waitForTimeout(400);
        await expect(dialog(page)).toHaveAttribute('aria-label', 'Alpha Chronicle — series map');
      });

      test('a character typed anywhere opens the search with it (RM56)', async ({ page }) => {
        await settled(page);
        await page.keyboard.press('b');
        await expect(search(page)).toBeFocused();
        await expect(search(page)).toHaveValue('b');
        await expect.poll(() => titles(page)).toEqual(kept('b'));
      });

      test('a sort keeps the focused series within a pixel, and moves no column', () => {
        test.skip(true, 'no interface sorts yet: the first sort comes with plain (RM49)');
      });
    });

    test('a switch of interface keeps the query, the focused series and the open series', () => {
      test.skip(true, 'one interface is registered: the switch is tested once a second is built (RM49)');
    });
  });
}
