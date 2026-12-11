/// <reference types="vite/client" />
// The registry: the one place an interface or a palette id is written (docs/interfaces.md §1; kit frontend F25,
// F111, F149). The page's pre-paint script is made from it at build time (vite.config.ts), so the ids and the
// storage keys are never written twice. It is the one module of src/interfaces/ a file outside it may import (§8,
// held by the linter: eslint.config.js).
import { lazy, type ComponentType, type LazyExoticComponent, type RefObject } from 'react';
import type { CatalogBrowser, CatalogView } from '@/hooks/useCatalogBrowser';

/** Every color role a palette fills: the app's own words (kit F119), checked by `palettes.test.ts` (F23). */
export const COLOR_ROLES = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
  'accent', 'accent-foreground', 'destructive', 'destructive-foreground',
  'border', 'border-strong', 'input', 'ring',
  'type-canon', 'type-mixed', 'type-filler', 'type-manga',
  'syntax-key', 'syntax-string', 'syntax-number', 'syntax-keyword', 'syntax-mark',
] as const;
export type ColorRole = (typeof COLOR_ROLES)[number];

/** A palette's or an interface's status, as kit F111 has it: offered only once it is shipped (§7). */
export const STATUSES = ['concept', 'prototype', 'built', 'shipped'] as const;
export type Status = (typeof STATUSES)[number];

export interface Palette {
  label: string;
  status: Status;
  /** The color scheme native controls follow (kit F26); not yet declared in the CSS: see docs/interfaces.md §8. */
  scheme: 'dark' | 'light';
}

export const PALETTES = {
  syntax: { label: 'syntax', status: 'shipped', scheme: 'dark' },
} as const satisfies Record<string, Palette>;
export type PaletteId = keyof typeof PALETTES;
export const PALETTE_IDS = Object.keys(PALETTES) as PaletteId[];

/**
 * The default keymap's keys (docs/interfaces.md §4), each with what an interface may do with it: `never` change it,
 * `add` a meaning beside the default (a grid moves by a row), or `claim` it outright (tankōbon turns a page). A key
 * not listed has no default meaning, and an interface may add one.
 */
export const KEYMAP = {
  'mod+k': 'never',
  escape: 'never',
  enter: 'never',
  arrowup: 'add',
  arrowdown: 'add',
  arrowleft: 'claim',
  arrowright: 'claim',
} as const satisfies Record<string, 'never' | 'add' | 'claim'>;

/** A key an interface adds or claims, declared in its entry; a key it does not declare keeps its default meaning. */
export interface KeyDeclaration {
  /** Lower case, `mod+` for ⌘ or ctrl: `s`, `arrowleft`, `mod+k`. */
  key: string;
  use: 'add' | 'claim';
  /** What the key does there, in a few words. */
  does: string;
}

/** Why §4's table refuses a declaration, or null when it allows it; a test reads every entry's keys with it. */
export function keyRefusal({ key, use }: KeyDeclaration): string | null {
  const rule = (KEYMAP as Record<string, 'never' | 'add' | 'claim'>)[key];
  if (rule === 'never') return `${key} is the same in every interface`;
  if (rule === 'add' && use === 'claim') return `${key} may gain a meaning, never lose its own`;
  if (!rule && use === 'claim') return `${key} has no default meaning to claim; declare it as an add`;
  if (/^mod\+\d$/.test(key)) return `${key} is the browser's own tab switch`;
  return null;
}

/** What the homepage hands the picked interface: the browser it draws and the list's state, never the data source. */
export interface InterfaceProps {
  /** The catalog browser (src/hooks/useCatalogBrowser.ts): the search, the list, the place and the keys. */
  browser: CatalogBrowser;
  /** Filled by the interface with its moves (`useImperativeHandle`); the browser runs the keys through it. */
  view: RefObject<CatalogView | null>;
  /** The catalog list is still loading. */
  loading: boolean;
  /** The catalog list failed (P5, kit F72): the interface draws the failure state, with a retry. */
  failed: boolean;
  retry: () => void;
}

export interface Interface {
  label: string;
  status: Status;
  /** The palettes this interface allows, its default first. */
  palettes: readonly PaletteId[];
  /** The keys it adds or claims (§4). */
  keys: readonly KeyDeclaration[];
  /** Its ways to show the catalog, its default first (§5). */
  views: readonly string[];
}

export const INTERFACES = {
  field: { label: 'field', status: 'shipped', palettes: ['syntax'], keys: [], views: ['scroll'] },
} as const satisfies Record<string, Interface>;
export type InterfaceId = keyof typeof INTERFACES;
export const INTERFACE_IDS = Object.keys(INTERFACES) as InterfaceId[];

export const DEFAULT_INTERFACE: InterfaceId = 'field';
export const DEFAULT_PALETTE: PaletteId = INTERFACES[DEFAULT_INTERFACE].palettes[0];

// Each interface's component is its folder's `index.tsx` (§5), found by a glob so no interface is imported until it
// is picked: a chunk of its own, loaded by `loadInterface` before the app first renders (src/main.tsx), as the
// homepage was when the field was in the main bundle, so no fallback ever shows; React.lazy is the way in when it
// was not loaded first. The glob is Vite's, written inside a function: the config that reads this file at build time
// (vite.config.ts) is not transformed by Vite and never calls it.
const importInterface = (id: InterfaceId) =>
  import.meta.glob<{ default: ComponentType<InterfaceProps> }>('./*/index.tsx')[`./${id}/index.tsx`]();
const loaded = new Map<InterfaceId, ComponentType<InterfaceProps>>();
const lazies = new Map<InterfaceId, LazyExoticComponent<ComponentType<InterfaceProps>>>();

/** Loads an interface's chunk; once it is in, `interfaceComponent` hands back the component itself. */
export async function loadInterface(id: InterfaceId): Promise<void> {
  if (!loaded.has(id)) loaded.set(id, (await importInterface(id)).default);
}

/** An interface's component: the loaded one, else one React.lazy loads on first draw (inside a Suspense). */
export function interfaceComponent(id: InterfaceId): ComponentType<InterfaceProps> {
  const done = loaded.get(id);
  if (done) return done;
  let c = lazies.get(id);
  if (!c) lazies.set(id, (c = lazy(() => importInterface(id))));
  return c;
}

/** The interface the page carries (`data-interface`, set before the first paint), else the default. */
export function pickedInterface(): InterfaceId {
  const id = typeof document === 'undefined' ? null : document.documentElement.getAttribute('data-interface');
  return id && Object.prototype.hasOwnProperty.call(INTERFACES, id) ? (id as InterfaceId) : DEFAULT_INTERFACE;
}

/** The key a palette picked for testing is kept under; no control on the live site sets it yet (Sean, 2026-12-10). */
export const PALETTE_STORAGE_KEY = 'mangamapper:palette';
/** The key an interface picked for testing is kept under, beside the palette's; no control sets it yet either. */
export const INTERFACE_STORAGE_KEY = 'mangamapper:interface';

/**
 * The script that sets the palette and the interface before the first paint (kit F24): for each, the stored id when
 * it is one this build knows, else the default. Storage may throw (a private window, a blocked site); the defaults
 * stand then.
 */
export function prepaintScript(): string {
  const pick = (attr: string, ids: readonly string[], fallback: string, key: string) =>
    `(function(){var ids=${JSON.stringify(ids)},t=${JSON.stringify(fallback)};` +
    `try{var s=localStorage.getItem(${JSON.stringify(key)});if(s&&ids.indexOf(s)>=0)t=s;}catch(e){}` +
    `document.documentElement.setAttribute(${JSON.stringify(attr)},t);})();`;
  return (
    pick('data-theme', PALETTE_IDS, DEFAULT_PALETTE, PALETTE_STORAGE_KEY) +
    pick('data-interface', INTERFACE_IDS, DEFAULT_INTERFACE, INTERFACE_STORAGE_KEY)
  );
}
