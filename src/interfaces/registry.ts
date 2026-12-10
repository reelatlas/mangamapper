// The registry: the one place an interface or a palette id is written (docs/interfaces.md §1; kit frontend F25,
// F111, F149). The page's pre-paint script is made from it at build time (vite.config.ts), so the ids and the
// storage key are never written twice.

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

/** A palette's status, as kit F111 has it: a palette is offered only once it is shipped. */
export type Status = 'concept' | 'prototype' | 'built' | 'shipped';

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

export interface Interface {
  label: string;
  status: Status;
  /** The palettes this interface allows, its default first. */
  palettes: readonly PaletteId[];
}

export const INTERFACES = {
  field: { label: 'field', status: 'shipped', palettes: ['syntax'] },
} as const satisfies Record<string, Interface>;
export type InterfaceId = keyof typeof INTERFACES;

export const DEFAULT_INTERFACE: InterfaceId = 'field';
export const DEFAULT_PALETTE: PaletteId = INTERFACES[DEFAULT_INTERFACE].palettes[0];

/** The key a palette picked for testing is kept under; no control on the live site sets it yet (Sean, 2026-12-10). */
export const PALETTE_STORAGE_KEY = 'mangamapper:palette';

/**
 * The script that sets the palette before the first paint (kit F24): the stored id when it is one this build knows,
 * else the default. Storage may throw (a private window, a blocked site); the default stands then.
 */
export function prepaintScript(): string {
  return `(function(){var ids=${JSON.stringify(PALETTE_IDS)},t=${JSON.stringify(DEFAULT_PALETTE)};` +
    `try{var s=localStorage.getItem(${JSON.stringify(PALETTE_STORAGE_KEY)});if(s&&ids.indexOf(s)>=0)t=s;}catch(e){}` +
    `document.documentElement.setAttribute('data-theme',t);})();`;
}
