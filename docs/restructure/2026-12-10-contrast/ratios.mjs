#!/usr/bin/env node
// The four color pairs of the syntax palette under the kit's floors (docs/interfaces.md §8), today and with the
// smallest change in lightness that meets each floor, hue and saturation kept. WCAG 2 contrast: relative luminance
// of sRGB, (L1 + 0.05) / (L2 + 0.05). Two readings of each color: the HSL as written, unrounded (what
// src/interfaces/palettes.test.ts computes), and rounded to 8 bits a channel (what the browser paints). A proposed
// lightness is the whole percent (the tokens are written in whole percents) nearest today's that passes on both.
//
//   node docs/restructure/2026-12-10-contrast/ratios.mjs            prints the table
//   node docs/restructure/2026-12-10-contrast/ratios.mjs --json     prints the same as JSON
// Today's values are read from src/index.css, so a later change of a token is read, not remembered.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, '../../../src/index.css'), 'utf8');
const block = css.slice(css.indexOf("[data-theme='syntax']"));
const body = block.slice(block.indexOf('{') + 1, block.indexOf('}'));
const token = (name) => {
  const m = body.match(new RegExp(`--${name}:\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%`));
  if (!m) throw new Error(`no token --${name}`);
  return { h: +m[1], s: +m[2], l: +m[3] };
};

// The same conversion as src/lib/palette.ts hslToRgb (CSS Color 4's hsl-to-rgb)
const rgb = ({ h, s, l }) => {
  const sat = s / 100, lig = l / 100, a = sat * Math.min(lig, 1 - lig);
  const f = (n) => { const k = (n + h / 30) % 12; return 255 * (lig - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
};
const lum = (c) => {
  const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const r8 = (c) => c.map(Math.round);
const both = (fg, bg) => ({ written: ratio(rgb(fg), rgb(bg)), painted: ratio(r8(rgb(fg)), r8(rgb(bg))) });
const hex = (c) => '#' + r8(rgb(c)).map((v) => v.toString(16).padStart(2, '0')).join('');
const hsl = (c) => `${c.h} ${c.s}% ${c.l}%`;

/** The smallest move of `move`'s lightness, by `dir` (+1 lighter, -1 darker), at which every ground passes. */
function smallest(move, grounds, floor, dir) {
  // the threshold to a tenth of a percent, on the written value
  let exact = null;
  for (let t = 0; t <= 1000; t++) {
    const c = { ...move, l: +(move.l + (dir * t) / 10).toFixed(1) };
    if (c.l < 0 || c.l > 100) break;
    if (grounds.every((g) => ratio(rgb(c), rgb(g)) >= floor)) { exact = c.l; break; }
  }
  // the whole percent nearest today's that passes written and painted
  let whole = null;
  for (let t = 0; t <= 100; t++) {
    const c = { ...move, l: move.l + dir * t };
    if (c.l < 0 || c.l > 100) break;
    if (grounds.every((g) => { const b = both(c, g); return b.written >= floor && b.painted >= floor; })) { whole = c; break; }
  }
  return { exact, whole };
}

const T = Object.fromEntries(
  ['background', 'card', 'popover', 'destructive', 'destructive-foreground', 'border', 'border-strong', 'primary', 'syntax-key'].map((n) => [n, token(n)]),
);

const out = [];
const row = (pair, label, fg, bg, floor, note = '') => {
  const b = both(fg, bg);
  out.push({ pair, label, fg: { hsl: hsl(fg), hex: hex(fg) }, bg: { hsl: hsl(bg), hex: hex(bg) },
    written: +b.written.toFixed(2), painted: +b.painted.toFixed(2), floor, passes: b.written >= floor && b.painted >= floor, note });
};

// (a) error text, --destructive on --popover, text 4.5:1: the red lighter
const a = smallest(T.destructive, [T.popover], 4.5, +1);
row('a', 'today', T.destructive, T.popover, 4.5);
row('a', `--destructive ${a.whole.l}% (threshold ${a.exact}%)`, a.whole, T.popover, 4.5);
row('a', 'its effect: the lighter red under the button\'s white text', T['destructive-foreground'], a.whole, 4.5);

// (b) the destructive button's text, --destructive-foreground on --destructive, text 4.5:1
// white text kept: the red darker (its lightness only)
let bRed = null;
for (let l = T.destructive.l; l >= 0; l--) { const c = { ...T.destructive, l }; const x = both(T['destructive-foreground'], c); if (x.written >= 4.5 && x.painted >= 4.5) { bRed = c; break; } }
let bRedExact = null;
for (let t = 0; t <= 1000; t++) { const c = { ...T.destructive, l: +(T.destructive.l - t / 10).toFixed(1) }; if (ratio(rgb(T['destructive-foreground']), rgb(c)) >= 4.5) { bRedExact = c.l; break; } }
row('b', 'today', T['destructive-foreground'], T.destructive, 4.5);
row('b', `white kept, --destructive ${bRed.l}% (threshold ${bRedExact}%)`, T['destructive-foreground'], bRed, 4.5);
row('b', 'its effect: the darker red as error text on the popover', bRed, T.popover, 4.5);
// dark text on the same red: --destructive-foreground's lightness down, hue and saturation kept (0 0%)
const dark = smallest(T['destructive-foreground'], [T.destructive], 4.5, -1);
row('b', `dark text, --destructive-foreground ${dark.whole.l}% (threshold ${dark.exact}%) on today's red`, dark.whole, T.destructive, 4.5);
const darkA = smallest(T['destructive-foreground'], [a.whole], 4.5, -1);
row('b', `dark text, --destructive-foreground ${darkA.whole.l}% on (a)'s red`, darkA.whole, a.whole, 4.5);
row('b', 'for scale: the page\'s own --background as the text', T.background, T.destructive, 4.5);

// (c) the dashed border, --border on --background, a part of the interface 3:1: the line lighter
const c = smallest(T.border, [T.background], 3, +1);
row('c', 'today', T.border, T.background, 3);
row('c', `--border ${c.whole.l}% (threshold ${c.exact}%)`, c.whole, T.background, 3);
row('c', 'the same line on the popover, where the menu\'s frame is', c.whole, T.popover, 3);

// (d) the focused card's border, --border-strong on --card (inside) and --background (outside), 3:1
const d = smallest(T['border-strong'], [T.card, T.background], 3, +1);
row('d', 'today, on the card', T['border-strong'], T.card, 3);
row('d', 'today, on the page around the card', T['border-strong'], T.background, 3);
row('d', `--border-strong ${d.whole.l}% (threshold ${d.exact}%), on the card`, d.whole, T.card, 3);
row('d', `--border-strong ${d.whole.l}%, on the page around the card`, d.whole, T.background, 3);

// Round 2 (Sean, 2026-12-10): one --destructive for sign_out, the cancel button and an error's first word; (c) and
// (d) kept as today. Each part at today's red and at 63%.
const reds = [T.destructive, { ...T.destructive, l: 63 }];
// the darkest-change dark text that passes on both reds, written and painted: the lightest gray that does
let darkBoth = null;
for (let l = T['destructive-foreground'].l; l >= 0; l--) {
  const c = { ...T['destructive-foreground'], l };
  if (reds.every((r) => { const x = both(c, r); return x.written >= 4.5 && x.painted >= 4.5; })) { darkBoth = c; break; }
}
for (const red of reds) {
  const at = `the red ${red.l}%`;
  row('one-red', `sign_out on the popover, ${at}`, red, T.popover, 4.5);
  row('one-red', `cancel, white text, ${at}`, T['destructive-foreground'], red, 4.5);
  row('one-red', `cancel, dark text ${darkBoth.l}%, ${at}`, darkBoth, red, 4.5);
  row('one-red', `cancel, dark text 13%, ${at}`, { ...T['destructive-foreground'], l: 13 }, red, 4.5);
  row('one-red', `error's first word on the page, ${at}`, red, T.background, 4.5);
}
row('red-or-blue', "error's first word in --primary, the app's blue, on the page", T.primary, T.background, 4.5);
row('red-or-blue', "error's first word in --syntax-key, its color today, on the page", T['syntax-key'], T.background, 4.5);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ tokens: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, { hsl: hsl(v), hex: hex(v) }])),
    proposals: { darkBoth, a: a.whole, bRed, dark: dark.whole, darkA: darkA.whole, c: c.whole, d: d.whole }, rows: out }, null, 2));
} else {
  console.log('pair | reading | text or line | ground | ratio as written | ratio as painted (8 bit) | floor | passes');
  for (const r of out) console.log(`${r.pair} | ${r.label} | ${r.fg.hsl} ${r.fg.hex} | ${r.bg.hsl} ${r.bg.hex} | ${r.written.toFixed(2)} | ${r.painted.toFixed(2)} | ${r.floor} | ${r.passes ? 'yes' : 'no'}`);
}
