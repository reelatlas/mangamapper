// The registry's own suite (docs/interfaces.md §6 and §7): every entry is well formed and its keys keep §4's table.
// The palettes are `palettes.test.ts`'s; the browser cases are e2e/interfaces.spec.ts's.
import { readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_INTERFACE,
  INTERFACES,
  INTERFACE_IDS,
  INTERFACE_STORAGE_KEY,
  KEYMAP,
  PALETTES,
  PALETTE_STORAGE_KEY,
  STATUSES,
  interfaceComponent,
  keyRefusal,
  loadInterface,
  pickedInterface,
  prepaintScript,
  type Interface,
} from './registry';

describe.each(INTERFACE_IDS)('the interface %s', (id) => {
  const entry: Interface = INTERFACES[id];

  it('has an id of plain lower-case words, its label, and a status word', () => {
    expect(id).toMatch(/^[a-z][a-z-]*$/);
    expect(entry.label.trim()).not.toBe('');
    expect(STATUSES).toContain(entry.status);
  });

  it('allows palettes the registry knows, at least one, its default first', () => {
    expect(entry.palettes.length).toBeGreaterThan(0);
    for (const p of entry.palettes) expect(PALETTES).toHaveProperty(p);
    expect(new Set(entry.palettes).size).toBe(entry.palettes.length);
  });

  it('declares at least one view, each once', () => {
    expect(entry.views.length).toBeGreaterThan(0);
    expect(new Set(entry.views).size).toBe(entry.views.length);
  });

  it("declares only keys §4's table lets it add or claim", () => {
    expect(entry.keys.map((k) => keyRefusal(k)).filter(Boolean)).toEqual([]);
  });

  it('has its folder, whose index draws it', async () => {
    expect(statSync(resolve(__dirname, id, 'index.tsx')).isFile()).toBe(true);
    await loadInterface(id);
    expect(typeof interfaceComponent(id)).toBe('function');
  });
});

describe("the keymap's table (§4)", () => {
  it('refuses any change to a key marked never', () => {
    for (const key of Object.keys(KEYMAP).filter((k) => KEYMAP[k as keyof typeof KEYMAP] === 'never')) {
      expect(keyRefusal({ key, use: 'claim', does: 'x' })).toMatch(/same in every interface/);
      expect(keyRefusal({ key, use: 'add', does: 'x' })).toMatch(/same in every interface/);
    }
  });

  it('lets a key marked add gain a meaning, never be claimed', () => {
    expect(keyRefusal({ key: 'arrowdown', use: 'add', does: 'down a row of the grid' })).toBeNull();
    expect(keyRefusal({ key: 'arrowdown', use: 'claim', does: 'turn the page' })).toMatch(/never lose its own/);
  });

  it('lets a key marked claim be claimed', () => {
    expect(keyRefusal({ key: 'arrowleft', use: 'claim', does: 'turn the page' })).toBeNull();
  });

  it('lets another key be added, never claimed, and never offers ⌘ with a digit', () => {
    expect(keyRefusal({ key: 's', use: 'add', does: 'sort by title' })).toBeNull();
    expect(keyRefusal({ key: 's', use: 'claim', does: 'sort by title' })).toMatch(/no default meaning/);
    expect(keyRefusal({ key: 'mod+1', use: 'add', does: 'first column' })).toMatch(/tab switch/);
  });
});

describe('the interfaces on disk', () => {
  it('are each a registry entry: no folder under src/interfaces without one', () => {
    const folders = readdirSync(__dirname).filter((f) => statSync(resolve(__dirname, f)).isDirectory());
    expect(folders.sort()).toEqual([...INTERFACE_IDS].sort());
  });
});

describe('the pre-paint script and the picked interface', () => {
  const run = () => new Function(prepaintScript())();
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-interface');
  });

  it('sets the default interface when nothing is stored, and the page picks it', () => {
    run();
    expect(document.documentElement.dataset.interface).toBe(DEFAULT_INTERFACE);
    expect(pickedInterface()).toBe(DEFAULT_INTERFACE);
  });

  it('sets a stored interface this build knows', () => {
    localStorage.setItem(INTERFACE_STORAGE_KEY, INTERFACE_IDS[INTERFACE_IDS.length - 1]);
    run();
    expect(document.documentElement.dataset.interface).toBe(INTERFACE_IDS[INTERFACE_IDS.length - 1]);
  });

  it('refuses an id it does not know, and so does the page', () => {
    localStorage.setItem(INTERFACE_STORAGE_KEY, 'no-such-interface');
    run();
    expect(document.documentElement.dataset.interface).toBe(DEFAULT_INTERFACE);
    document.documentElement.setAttribute('data-interface', 'toString');
    expect(pickedInterface()).toBe(DEFAULT_INTERFACE);
  });

  it("keeps the interface's key beside the palette's, never the same one", () => {
    expect(INTERFACE_STORAGE_KEY).not.toBe(PALETTE_STORAGE_KEY);
    expect(INTERFACE_STORAGE_KEY.split(':')[0]).toBe(PALETTE_STORAGE_KEY.split(':')[0]);
  });
});
