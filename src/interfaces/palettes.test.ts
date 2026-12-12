/// <reference types="node" />
// Every palette is a complete token set, and a test proves it (kit frontend F23; docs/interfaces.md §6). It reads
// the stylesheet as a file: the test run does not process CSS, so a `?raw` import comes back empty.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, beforeEach } from 'vitest';
import { contrastRatio, hslToRgb, type Rgb } from '@/lib/palette';
import {
  COLOR_ROLES,
  DEFAULT_PALETTE,
  INTERFACES,
  PALETTES,
  PALETTE_IDS,
  PALETTE_STORAGE_KEY,
  prepaintScript,
} from './registry';

const CSS = readFileSync(resolve(__dirname, '../index.css'), 'utf8');

/** The declarations of the block whose selector names `[data-theme='<id>']`, that selector, and its color scheme. */
function block(id: string): { selector: string; tokens: Map<string, Rgb>; scheme: string | null } {
  const at = CSS.indexOf(`[data-theme='${id}']`);
  if (at < 0) throw new Error(`no block for the palette ${id}`);
  const open = CSS.indexOf('{', at);
  const start = Math.max(CSS.lastIndexOf('}', at), CSS.lastIndexOf('{', at)) + 1;
  const body = CSS.slice(open + 1, CSS.indexOf('}', open));
  const tokens = new Map<string, Rgb>();
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/g)) {
    tokens.set(m[1], hslToRgb(Number(m[2]), Number(m[3]), Number(m[4])));
  }
  const scheme = body.replace(/\/\*[\s\S]*?\*\//g, '').match(/(?:^|[;{\s])color-scheme:\s*([a-z ]+?)\s*;/);
  return { selector: CSS.slice(start, open).replace(/\/\*[\s\S]*?\*\//g, '').trim(), tokens, scheme: scheme?.[1] ?? null };
}

// text on its ground: 4.5:1; a part of the interface against its ground: 3:1 (WCAG 1.4.3, 1.4.11)
const TEXT: [string, string][] = [
  ['foreground', 'background'], ['foreground', 'card'], ['card-foreground', 'card'],
  ['popover-foreground', 'popover'], ['muted-foreground', 'background'], ['muted-foreground', 'card'],
  ['primary', 'background'], ['primary-foreground', 'primary'], ['accent', 'background'],
  ['accent-foreground', 'accent'], ['destructive', 'background'], ['destructive', 'popover'],
  ['destructive-foreground', 'destructive'], ['secondary-foreground', 'secondary'],
  ...(['syntax-key', 'syntax-string', 'syntax-number', 'syntax-keyword', 'syntax-mark', 'status-airing', 'status-upcoming', 'status-hiatus', 'call-status'] as const).flatMap(
    (k): [string, string][] => [[k, 'background'], [k, 'card']],
  ),
];
const UI: [string, string][] = [['border', 'background'], ['border-strong', 'card'], ['ring', 'background']];

/**
 * Pairs below their floor that Sean kept by ruling (2026-12-10, docs/interfaces.md §8; the page
 * docs/restructure/2026-12-10-contrast/): today's red is the one destructive color, sign_out's text and white on it both kept under the floor on purpose, to evaluate again later;
 * the dashed line and the open card's edge are not 1.4.11 failures (they frame regions; the card is told by its
 * surface, the dimmed field and its content). A new pair below its floor fails; one of these rising above it fails
 * too, so the list is brought up to date when a ruling lands.
 */
const OPEN: Record<string, string[]> = {
  syntax: [
    'destructive on popover 4.16',
    'destructive-foreground on destructive 3.66',
    'border on background 1.72',
    'border-strong on card 1.71',
  ],
};

describe.each(PALETTE_IDS)('the palette %s', (id) => {
  const { selector, tokens, scheme } = block(id);

  it('fills every color role', () => {
    expect(COLOR_ROLES.filter((r) => !tokens.has(r))).toEqual([]);
  });

  it('declares the color scheme the registry gives it, where its tokens are set (kit F26)', () => {
    expect(scheme).toBe(PALETTES[id].scheme);
  });

  it('holds its contrast pairs, but for the ones named in the open', () => {
    const below = [
      ...TEXT.map(([t, g]) => [t, g, 4.5] as const),
      ...UI.map(([t, g]) => [t, g, 3] as const),
    ]
      .map(([t, g, floor]) => ({ t, g, floor, ratio: contrastRatio(tokens.get(t)!, tokens.get(g)!) }))
      .filter((p) => p.ratio < p.floor)
      .map((p) => `${p.t} on ${p.g} ${p.ratio.toFixed(2)}`);
    expect(below).toEqual(OPEN[id] ?? []);
  });

  if (id === DEFAULT_PALETTE) {
    it('is the default, so it targets :root too (kit F26)', () => {
      expect(selector.split(',').map((s) => s.trim())).toContain(':root');
    });
  }
});

describe('the registry', () => {
  it('lets every interface allow only palettes it knows', () => {
    for (const i of Object.values(INTERFACES)) for (const p of i.palettes) expect(PALETTES).toHaveProperty(p);
  });
});

describe('the pre-paint script', () => {
  const run = () => new Function(prepaintScript())();
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('sets the default palette when nothing is stored', () => {
    run();
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_PALETTE);
  });

  it('sets a stored palette this build knows', () => {
    localStorage.setItem(PALETTE_STORAGE_KEY, PALETTE_IDS[PALETTE_IDS.length - 1]);
    run();
    expect(document.documentElement.dataset.theme).toBe(PALETTE_IDS[PALETTE_IDS.length - 1]);
  });

  it('refuses an id it does not know', () => {
    localStorage.setItem(PALETTE_STORAGE_KEY, 'no-such-palette');
    run();
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_PALETTE);
  });
});
