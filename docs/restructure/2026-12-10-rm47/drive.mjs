// Drives the homepage's keys on one build and prints what each step left (RM47's behavior proof): node drive.mjs <url of a served build> > out.json.
import { chromium } from 'playwright';
const url = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const log = [];
const state = async (step) => {
  await page.waitForTimeout(700);
  log.push({ step, ...(await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[role=button].cursor-pointer')];
    const focused = rows.find((r) => r.children[0] && getComputedStyle(r.children[0]).opacity === '1');
    const dlg = document.querySelector('[role=dialog]');
    const a = document.activeElement;
    const s = document.getElementById('search');
    return {
      rows: rows.length,
      focused: focused?.children[1]?.textContent ?? null,
      marks: [...document.querySelectorAll('[role=button] .text-primary')].slice(0, 3).map((m) => m.textContent),
      dialog: dlg?.getAttribute('aria-label') ?? null,
      active: a === document.body ? 'body' : a?.id || a?.getAttribute('role') || a?.tagName,
      search: s?.value, caret: s?.selectionStart,
    };
  })) });
};
await page.goto(url);
await page.waitForFunction(() => document.querySelectorAll('[role=button].cursor-pointer').length > 50, null, { timeout: 30000 });
await page.waitForTimeout(1500);
await state('loaded');
await page.keyboard.press('Meta+k'); await state('⌘K');
await page.keyboard.type('to'); await state('typed to');
await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await state('↓↓');
await page.keyboard.press('Enter'); await page.waitForTimeout(1200); await state('Enter');
await page.keyboard.press('Escape'); await state('Esc (closes)');
await page.keyboard.press('Escape'); await state('Esc (clears, stays)');
await page.keyboard.press('Escape'); await state('Esc (blurs)');
await page.keyboard.press('Escape'); await state('Esc (blurred, empty: nothing)');
await page.keyboard.press('Control+k'); await page.keyboard.type('ra'); await state('ctrl K, typed ra');
await page.evaluate(() => document.activeElement.blur());
await page.keyboard.press('ArrowLeft'); await state('← recalls the caret');
await page.evaluate(() => document.activeElement.blur());
await page.keyboard.press('Escape'); await state('Esc blurred with text: clears, activates');
await page.evaluate(() => document.activeElement.blur());
await page.keyboard.down('ArrowDown'); await page.waitForTimeout(1600); await page.keyboard.up('ArrowDown'); await state('↓ held 1.6 s');
await page.keyboard.press('ArrowUp'); await state('↑');
const row = page.locator('[role=button].cursor-pointer').nth(3);
await row.click(); await page.waitForTimeout(1200); await state('click a row');
await page.mouse.click(5, 5); await state('click away closes');
await browser.close();
console.log(JSON.stringify(log, null, 1));
