import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { AnimeSeries } from '@/types/anime';
import { HOLD_DELAY } from '@/lib/hold';
import {
  byTitle,
  filterCatalog,
  abbreviationOf,
  initialsRanges,
  matchesOf,
  matchRange,
  normalizeQuery,
  sameName,
  subtextOf,
  titleTier,
  QUERY_DEBOUNCE_MS,
  useCatalogBrowser,
  type CatalogView,
} from './useCatalogBrowser';

// The catalog browser's shared logic (docs/interfaces.md §3 and §4; RM47): the filter, the order, the Esc ladder
// and the keys, read through a stand-in view that records what the browser asked of it.

const series = (id: string, title: string, searchText?: string, nativeTitle: string | null = null, romanizedTitle: string | null = null): AnimeSeries =>
  ({ id, title, searchText, nativeTitle, romanizedTitle, status: 'finished', episodes: [] }) as unknown as AnimeSeries;

const CATALOG = [
  series('h', 'Higurashi: When They Cry', 'higurashi no naku koro ni ひぐらしのなく頃に', 'ひぐらしのなく頃に', 'Higurashi no Naku Koro ni'),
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

  // Real titles of the catalog, A to Z as the browser hands them over (RM56: my note, "when i type the letter d a
  // certain magical index and a certain scientific railgun and a sign of affection are surfaced first")
  const REAL = [
    series('index', 'A Certain Magical Index', 'a certain magical index toaru majutsu no index とある魔術の禁書目録', 'とある魔術の禁書目録'),
    series('railgun', 'A Certain Scientific Railgun', 'a certain scientific railgun toaru kagaku no railgun', 'とある科学の超電磁砲'),
    series('aot', 'Attack on Titan', 'attack on titan shingeki no kyojin 進撃の巨人', '進撃の巨人'),
    series('dandadan', 'DAN DA DAN', 'dan da dan dandadan ダンダダン', 'ダンダダン'),
    series('dungeon', 'Delicious in Dungeon', 'delicious in dungeon dungeon meshi ダンジョン飯', 'ダンジョン飯'),
    series('demon', 'Demon Slayer: Kimetsu no Yaiba', 'demon slayer: kimetsu no yaiba 鬼滅の刃 kny kimetsu no yaiba: kyoudai no kizuna', '鬼滅の刃'),
    series('dnote', 'Death Note', 'death note デスノート', 'DEATH NOTE'),
    series('onepiece', 'ONE PIECE', 'one piece ワンピース', 'ONE PIECE'),
    series('opm', 'One-Punch Man', 'one-punch man ワンパンマン one punch man', 'ワンパンマン'),
    series('higurashi', 'When They Cry', 'when they cry higurashi no naku koro ni ひぐらしのなく頃に', 'ひぐらしのなく頃に', 'Higurashi no Naku Koro ni'),
  ].sort(byTitle);
  const ids = (q: string) => filterCatalog(REAL, normalizeQuery(q)).map((s) => s.id);

  it('ranks a title that starts with the query first, an article skipped, then a word, anywhere, other names', () => {
    // "d": the four titles that start with d, A to Z, before the titles that only hold a d
    expect(ids('d').slice(0, 4)).toEqual(['dandadan', 'dnote', 'dungeon', 'demon'].sort((a, b) =>
      byTitle(REAL.find((s) => s.id === a)!, REAL.find((s) => s.id === b)!)));
    expect(ids('d').indexOf('index')).toBeGreaterThan(3);
    expect(ids('de')).toEqual(['dnote', 'dungeon', 'demon', 'index']); // inDEx: anywhere, so last
    // "one": ONE PIECE and One-Punch Man start with it; nothing else holds it
    expect(ids('one')).toEqual(['onepiece', 'opm']);
    // a leading article is skipped for "starts with"
    expect(ids('certain')).toEqual(['index', 'railgun']);
    expect(titleTier('A Certain Magical Index', 'certain')).toBe(0);
    expect(titleTier('A Certain Magical Index', 'magical')).toBe(1);
    expect(titleTier('A Certain Magical Index', 'agic')).toBe(2);
    // another name: the romaji and the native title find the series, after any title match
    expect(ids('higurashi')).toEqual(['higurashi']);
    expect(ids('進撃')).toEqual(['aot']);
    expect(ids('kimetsu')).toEqual(['demon']);
  });

  it('English only searches the English title alone', () => {
    const en = (q: string) => filterCatalog(REAL, normalizeQuery(q), 'english').map((s) => s.id);
    expect(en('進撃')).toEqual([]);
    expect(en('kimetsu')).toEqual(['demon']); // in the English title itself
    expect(en('higurashi')).toEqual([]);
    expect(en('d')).toEqual(ids('d').filter((id) => en('d').includes(id)));
  });

  it('calls two names the same when only capitals, spaces and punctuation differ', () => {
    expect(sameName('One-Punch Man', 'One Punch Man')).toBe(true);
    expect(sameName('BLEACH', 'Bleach')).toBe(true);
    expect(sameName('Haikyuu!!', 'HAIKYU!!')).toBe(false);
  });

  it('reads no long synonym: a name only in searchText finds nothing (RM59); "kny" finds by initials (RM60)', () => {
    expect(ids('kyoudai')).toEqual([]);
    expect(ids('kny')).toEqual(['demon']);
  });

  it("shows the native title, then the romanized, each unless it is the English again", () => {
    expect(subtextOf({ title: 'Attack on Titan', nativeTitle: '進撃の巨人', romanizedTitle: 'Shingeki no Kyojin' })).toBe('Shingeki no Kyojin · 進撃の巨人');
    expect(subtextOf({ title: 'Naruto', nativeTitle: 'NARUTO -ナルト-', romanizedTitle: 'NARUTO' })).toBe('NARUTO -ナルト-');
    expect(subtextOf({ title: 'One-Punch Man', nativeTitle: 'ワンパンマン', romanizedTitle: 'One Punch Man' })).toBe('ワンパンマン');
    expect(subtextOf({ title: 'Attack on Titan', nativeTitle: '進撃の巨人' })).toBe('進撃の巨人');
    expect(subtextOf({ title: 'Death Note', nativeTitle: 'DEATH NOTE' })).toBeNull();
    expect(subtextOf({ title: 'Bravo', nativeTitle: null })).toBeNull();
  });

  it('matches an abbreviation by the initials of consecutive words, two letters only as the first words (RM60)', () => {
    expect(initialsRanges('Dragon Ball Z', 'dbz')).toEqual([[0, 1], [7, 8], [12, 13]]);
    expect(initialsRanges('Hunter x Hunter (2011)', 'hxh')).toEqual([[0, 1], [7, 8], [9, 10]]);
    expect(initialsRanges('Demon Slayer: Kimetsu no Yaiba', 'kny')).toEqual([[14, 15], [22, 23], [25, 26]]);
    expect(initialsRanges('Dragon Ball Super', 'db')).toEqual([[0, 1], [7, 8]]); // two letters: the first two words
    expect(initialsRanges('Attack on Titan', 'ot')).toBeNull(); // two letters, not the first words
    expect(initialsRanges('Attack on Titan', 'att')).toBeNull(); // not consecutive initials
    // leeway: single letters apart read as the abbreviation they spell; words stay words
    expect(initialsRanges('Hunter x Hunter', 'h x h')).toEqual([[0, 1], [7, 8], [9, 10]]);
    expect(initialsRanges('Dragon Ball Z', 'd.b.z')).toEqual([[0, 1], [7, 8], [12, 13]]);
    expect(initialsRanges('Dragon Ball Z', 'd-b-z')).toEqual([[0, 1], [7, 8], [12, 13]]);
    expect(initialsRanges('Dragon Ball Z', 'dragon ball')).toBeNull();
    expect(initialsRanges('Hunter x Hunter', 'hx h')).toEqual([[0, 1], [7, 8], [9, 10]]);
    expect(initialsRanges('Hunter x Hunter', 'h xh')).toEqual([[0, 1], [7, 8], [9, 10]]);
    expect(abbreviationOf('one piece')).toBe('one piece');
    expect(abbreviationOf('my hero')).toBe('my hero');
  });

  it('ranks an abbreviation after "starts with" and lights its letters, a short form too (RM60)', () => {
    const dbz = series('dbz', 'Dragon Ball Z');
    const dbzRow = series('dbzrow', 'Dbz Fan Club'); // starts with "dbz": first
    const jjk = { ...series('jjk', 'JUJUTSU KAISEN', undefined, '呪術廻戦', 'Jujutsu Kaisen'), shortNames: ['JJK'] } as AnimeSeries;
    expect(filterCatalog([dbz, dbzRow].sort(byTitle), 'dbz').map((s) => s.id)).toEqual(['dbzrow', 'dbz']);
    expect(filterCatalog([jjk], 'jjk').map((s) => s.id)).toEqual(['jjk']);
    const aot = { ...series('aot', 'Attack on Titan'), shortNames: ['AoT'] } as AnimeSeries;
    const ace = series('ace', 'Ace of the Diamond'); // its initials happen to be a-o-t
    expect(filterCatalog([ace, aot], 'aot').map((s) => s.id)).toEqual(['aot', 'ace']);
    expect(matchesOf(jjk, 'jjk').title).toEqual([[0, 1], [2, 3], [8, 9]]);
    expect(filterCatalog([jjk], 'jjk', 'english')).toEqual([]); // English only reads no short form
    const kny = series('kny', 'Demon Slayer', undefined, '鬼滅の刃', 'Kimetsu no Yaiba');
    expect(filterCatalog([kny], 'kny').map((s) => s.id)).toEqual(['kny']); // the romaji's initials
    expect(matchesOf(kny, 'kny').sub).toEqual([[0, 1], [8, 9], [11, 12]]);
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

  it('a character typed anywhere opens the search with it; not Space, a modifier, another field or an open series', () => {
    const hook = setup();
    const e = key('d');
    expect(e.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(hook.result.current.input).toBe('d');
    input.blur();
    key('a', { metaKey: true });
    expect(hook.result.current.input).toBe('d');
    const other = document.createElement('input');
    document.body.appendChild(other);
    key('x', {}, other);
    expect(hook.result.current.input).toBe('d');
    other.remove();
    act(() => hook.result.current.setOpenId('h'));
    key('y');
    expect(hook.result.current.input).toBe('d');
  });

  it('Space opens the focused series while the search is not active, and types a space inside it', () => {
    setup();
    const e = key(' ');
    expect(view.current.openFocused).toHaveBeenCalledTimes(1);
    expect(e.defaultPrevented).toBe(true);
    input.focus();
    const typed = key(' ', {}, input);
    expect(view.current.openFocused).toHaveBeenCalledTimes(1);
    expect(typed.defaultPrevented).toBe(false);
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
