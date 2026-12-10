import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { AnimeSeries } from '@/types/anime';
import { HOLD_DELAY } from '@/lib/hold';
import {
  byTitle,
  filterCatalog,
  matchRange,
  normalizeQuery,
  QUERY_DEBOUNCE_MS,
  useCatalogBrowser,
  type CatalogView,
} from './useCatalogBrowser';

// The catalog browser's shared logic (docs/interfaces.md §3 and §4; RM47): the filter, the order, the Esc ladder
// and the keys, read through a stand-in view that records what the browser asked of it.

const series = (id: string, title: string, searchText?: string): AnimeSeries =>
  ({ id, title, searchText, status: 'finished', episodes: [] }) as unknown as AnimeSeries;

const CATALOG = [
  series('h', 'Higurashi: When They Cry', 'higurashi no naku koro ni ひぐらしのなく頃に'),
  series('t10', 'Toriko 10'),
  series('t2', 'Toriko 2'),
  series('a', 'akira'),
];

describe('the filter and the order', () => {
  it('sorts A to Z by title, case aside and numbers by value', () => {
    expect([...CATALOG].sort(byTitle).map((s) => s.id)).toEqual(['a', 'h', 't2', 't10']);
  });

  it('keeps a series whose title or any other name holds the query', () => {
    expect(filterCatalog(CATALOG, normalizeQuery('  WHEN they ')).map((s) => s.id)).toEqual(['h']);
    expect(filterCatalog(CATALOG, 'ひぐらし').map((s) => s.id)).toEqual(['h']);
    expect(filterCatalog(CATALOG, 'koro').map((s) => s.id)).toEqual(['h']);
    expect(filterCatalog(CATALOG, '').length).toBe(CATALOG.length);
  });

  it('marks only the display title’s own match', () => {
    expect(matchRange('Toriko 10', 'riko')).toEqual([2, 6]);
    expect(matchRange('Higurashi: When They Cry', 'koro')).toBeNull();
    expect(matchRange('Toriko', '')).toBeNull();
  });
});

describe('the browser', () => {
  let view: { current: CatalogView & { [k: string]: ReturnType<typeof vi.fn> } };
  let input: HTMLInputElement;

  const setup = () => {
    const hook = renderHook(() => useCatalogBrowser({ series: CATALOG, view }));
    input = document.createElement('input');
    document.body.appendChild(input);
    (hook.result.current.searchRef as { current: HTMLInputElement | null }).current = input;
    return hook;
  };
  const key = (k: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) => {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    act(() => {
      target.dispatchEvent(e);
    });
    return e;
  };
  const searchKey = (hook: ReturnType<typeof setup>, k: string) => {
    const e = {
      key: k,
      currentTarget: input,
      stopPropagation: vi.fn(),
    } as unknown as ReactKeyboardEvent<HTMLInputElement>;
    act(() => hook.result.current.onSearchKeyDown(e));
    return e;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    view = { current: { moveFocus: vi.fn(), openFocused: vi.fn(() => true), close: vi.fn() } };
  });
  afterEach(() => {
    input?.remove();
    vi.useRealTimers();
  });

  it('filters by the query once the typing settles', () => {
    const hook = setup();
    act(() => hook.result.current.setInput('toriko'));
    expect(hook.result.current.list.length).toBe(4);
    act(() => vi.advanceTimersByTime(QUERY_DEBOUNCE_MS));
    expect(hook.result.current.list.map((s) => s.id)).toEqual(['t2', 't10']);
  });

  it('⌘K and ctrl K activate the search from anywhere', () => {
    setup();
    const e = key('k', { metaKey: true });
    expect(document.activeElement).toBe(input);
    expect(e.defaultPrevented).toBe(true);
    input.blur();
    key('K', { ctrlKey: true });
    expect(document.activeElement).toBe(input);
  });

  it('Esc closes an open series first, wherever focus is', () => {
    const hook = setup();
    act(() => hook.result.current.setOpenId('h'));
    input.focus();
    input.value = 'tor';
    const e = searchKey(hook, 'Escape');
    expect(e.stopPropagation).not.toHaveBeenCalled(); // left to bubble to the window
    key('Escape', {}, input);
    expect(view.current.close).toHaveBeenCalledTimes(1);
  });

  it('Esc in the search field: text clears and stays, empty blurs', () => {
    const hook = setup();
    act(() => hook.result.current.setInput('tor'));
    input.value = 'tor';
    input.focus();
    searchKey(hook, 'Escape');
    expect(hook.result.current.input).toBe('');
    expect(document.activeElement).toBe(input);
    input.value = '';
    searchKey(hook, 'Escape');
    expect(document.activeElement).not.toBe(input);
  });

  it('Esc with the search blurred: a held query is cleared and the search activated; empty, nothing', () => {
    const hook = setup();
    key('Escape');
    expect(document.activeElement).not.toBe(input);
    act(() => hook.result.current.setInput('tor'));
    input.value = 'tor';
    key('Escape');
    expect(hook.result.current.input).toBe('');
    expect(document.activeElement).toBe(input);
  });

  it('↑ and ↓ move the focus, a held key at the hold pacing; not while a series is open', () => {
    const hook = setup();
    key('ArrowDown');
    expect(view.current.moveFocus).toHaveBeenLastCalledWith(1);
    act(() => vi.advanceTimersByTime(HOLD_DELAY));
    expect(view.current.moveFocus).toHaveBeenCalledTimes(2);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowDown' }));
    });
    act(() => vi.advanceTimersByTime(HOLD_DELAY * 4));
    expect(view.current.moveFocus).toHaveBeenCalledTimes(2);
    act(() => hook.result.current.setOpenId('h'));
    key('ArrowUp');
    expect(view.current.moveFocus).toHaveBeenCalledTimes(2);
  });

  it('↑ and ↓ walk from the search field too', () => {
    setup();
    input.focus();
    key('ArrowUp', {}, input);
    expect(view.current.moveFocus).toHaveBeenCalledWith(-1);
  });

  it('Enter opens the focused series, but a button keeps its own Enter', () => {
    setup();
    const e = key('Enter', {}, input);
    expect(view.current.openFocused).toHaveBeenCalledTimes(1);
    expect(e.defaultPrevented).toBe(true);
    const button = document.createElement('button');
    document.body.appendChild(button);
    key('Enter', {}, button);
    expect(view.current.openFocused).toHaveBeenCalledTimes(1);
    button.remove();
  });

  it('← and → recall the search caret when a query is held and focus is elsewhere', () => {
    const hook = setup();
    act(() => hook.result.current.setInput('toriko'));
    input.value = 'toriko';
    input.setSelectionRange(3, 3);
    key('ArrowRight');
    expect(document.activeElement).toBe(input);
    expect(input.selectionStart).toBe(4);
  });

  it('keeps the open series by id', () => {
    const hook = setup();
    act(() => hook.result.current.setOpenId('t10'));
    expect(hook.result.current.openId).toBe('t10');
    act(() => hook.result.current.setOpenId(null));
    expect(hook.result.current.openId).toBeNull();
  });
});
