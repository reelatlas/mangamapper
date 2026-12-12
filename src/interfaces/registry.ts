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
  'status-airing', 'status-upcoming', 'status-hiatus',
  'call-status',
] as const;
export type ColorRole = (typeof COLOR_ROLES)[number];

/** A palette's or an interface's status, as kit F111 has it: offered only once it is shipped (§7). */
export const STATUSES = ['concept', 'prototype', 'built', 'shipped'] as const;
export type Status = (typeof STATUSES)[number];

export interface Palette {
  label: string;
  status: Status;
  /** The color scheme native controls follow (kit F26): its block in `src/index.css` declares it, held by `palettes.test.ts`. */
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

// Each interface's component is its folder's `index.tsx` (§5). The default is bundled with the page, a static import
// as the field was before RM48, so every visitor's first render waits on nothing new; any other loads when picked, a
// chunk of its own (React.lazy, inside the homepage's Suspense). Vite needs a glob's folder written out, so the
// default's is named here once more, and registry.test.ts holds it to DEFAULT_INTERFACE. The globs sit inside
// functions: the config that reads this file at build time (vite.config.ts) is not transformed by Vite and never
// calls them; in the app's build an eager glob is a static import whichever function it is written in.
const bundled = () =>
  import.meta.glob<ComponentType<InterfaceProps>>('./field/index.tsx', { eager: true, import: 'default' });
const loaders = () =>
  import.meta.glob<{ default: ComponentType<InterfaceProps> }>(['./*/index.tsx', '!./field/index.tsx']);

/** The folders bundled with the page: the default's alone. */
export const BUNDLED_FOLDERS = () => Object.keys(bundled());

const lazies = new Map<string, LazyExoticComponent<ComponentType<InterfaceProps>>>();

/**
 * A lazily loaded interface, one per id while it loads or has loaded. A load that fails is logged with the id and
 * forgotten, so the next draw (the slot's retry) loads it again instead of failing from a cache.
 */
export function lazyInterface(id: string, load: () => Promise<{ default: ComponentType<InterfaceProps> }>) {
  let c = lazies.get(id);
  if (!c) {
    c = lazy(() =>
      load().catch((error: unknown) => {
        lazies.delete(id);
        console.error(`interface ${id} failed to load`, error);
        throw error;
      }),
    );
    lazies.set(id, c);
  }
  return c;
}

/** An interface's component: the default itself, bundled; any other a lazy one, drawn inside a Suspense. */
export function interfaceComponent(id: InterfaceId): ComponentType<InterfaceProps> {
  if (id === DEFAULT_INTERFACE) return bundled()[`./${id}/index.tsx`];
  return lazyInterface(id, () => loaders()[`./${id}/index.tsx`]());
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
 * The script that sets the interface and the palette before the first paint (kit F24): the stored interface when it
 * is one this build knows, else the default; then the stored palette when the picked interface allows it, else that
 * interface's own default palette (§1: a pick is an interface and one of its palettes). Storage may throw (a private
 * window, a blocked site); the defaults stand then. `interfaces` is the registry's unless a test gives its own.
 */
export function prepaintScript(
  interfaces: Record<string, { palettes: readonly string[] }> = INTERFACES,
  fallback: string = DEFAULT_INTERFACE,
): string {
  const allowed = Object.fromEntries(Object.entries(interfaces).map(([id, i]) => [id, i.palettes]));
  const read = (key: string) => `(function(){try{return localStorage.getItem(${JSON.stringify(key)})}catch(e){return null}})()`;
  return (
    `(function(){var a=${JSON.stringify(allowed)},i=${JSON.stringify(fallback)},` +
    `s=${read(INTERFACE_STORAGE_KEY)};if(s&&Object.prototype.hasOwnProperty.call(a,s))i=s;` +
    `var p=a[i][0],t=${read(PALETTE_STORAGE_KEY)};if(t&&a[i].indexOf(t)>=0)p=t;` +
    `var r=document.documentElement;r.setAttribute('data-interface',i);r.setAttribute('data-theme',p);})();`
  );
}
