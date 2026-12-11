import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from 'react';
import type { AnimeSeries } from '@/types/anime';
import { HOLD_DELAY, holdInterval } from '@/lib/hold';

// The catalog browser (docs/interfaces.md §3 and §4; RM47): the search, the place and the keys every interface
// shares, lifted out of the homepage. An interface draws the list and owns how a move looks (the field's glide,
// its takeover); it hands its moves to the browser through `view` (`useImperativeHandle`), and the browser decides
// when each runs. The open series and the focused series are kept by id, never by index, so a filter or a switch of
// interface can find them again.

/** What an interface's view does when the browser asks. */
export interface CatalogView {
  /** Move the focus one series up (-1) or down (1). */
  moveFocus: (dir: -1 | 1) => void;
  /** Open the series in focus; false when there was none to open. */
  openFocused: () => boolean;
  /** Ask the open series to close; the view calls `setOpenId(null)` once it has. */
  close: () => void;
}

/** The query follows the typing this long after the last key (the field's walk, 2026-08-19). */
export const QUERY_DEBOUNCE_MS = 200;

/** The default order: A to Z by the display title, numbers by value ("2" before "10"). */
export const byTitle = (a: AnimeSeries, b: AnimeSeries) =>
  a.title.localeCompare(b.title, 'en', { numeric: true, sensitivity: 'base' });

/** The query as the filter reads it: trimmed, lower case. */
export const normalizeQuery = (query: string) => query.trim().toLowerCase();

/**
 * Which names a row shows and the search reads (RM56, my ruling of 2026-12-10): `english`, the English title alone;
 * `all`, the native title and the romaji too. Kept in the browser between visits; signing in may carry it later.
 */
export type Names = 'english' | 'all';
export const NAMES_STORAGE_KEY = 'mangamapper:names';
const readNames = (): Names => {
  try {
    return localStorage.getItem(NAMES_STORAGE_KEY) === 'english' ? 'english' : 'all';
  } catch {
    return 'all'; // storage refused (a private window's quota): the default
  }
};

/** A name as two names are compared: lower case, letters and digits of any script only. */
const nameKey = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/**
 * Two names are the same name when only capitals, spaces and punctuation differ ("One Punch Man" and "One-Punch
 * Man", "BLEACH" and "Bleach"), so the row never shows one name twice (RM56, my ruling of 2026-12-10).
 */
export const sameName = (a: string, b: string) => nameKey(a) === nameKey(b);

/**
 * The row's second line (RM56, RM59): the romanized title, then ` · ` and the native title in its own script (romaji
 * first, my yes of 2026-12-10: the name most can read and type leads), each left out when it is the English title
 * again (or, for the native, the romanized one); null when neither shows.
 */
export const subtextOf = (s: Pick<AnimeSeries, 'title' | 'nativeTitle' | 'romanizedTitle'>) => {
  const parts: string[] = [];
  const r = s.romanizedTitle;
  if (r && !sameName(r, s.title)) parts.push(r);
  if (s.nativeTitle && !sameName(s.nativeTitle, s.title) && !(r && sameName(r, s.nativeTitle))) parts.push(s.nativeTitle);
  return parts.length ? parts.join(' · ') : null;
};

/** A run of letters or digits in a name, with where it starts. */
const wordsOf = (name: string) => [...name.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ at: m.index ?? 0, w: m[0] }));
/** A query an abbreviation can be: two to eight letters or digits, no space (two only as a title's first words). */
const ABBREVIATION = /^[\p{L}\p{N}]{2,8}$/u;

/**
 * A query typed as short pieces apart ("h x h", "hx h", "h xh", "d.b.z", "d-b-z": every piece three letters or fewer)
 * read as the abbreviation it spells ("hxh"); any other query as it is, so words stay words ("one piece", "my hero")
 * (my notes, 2026-12-10: "some leeway with how the abbreviations are typed", then "what about stuff like hx h or h xh").
 */
export const abbreviationOf = (q: string) => {
  const parts = q.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return parts.length > 1 && parts.every((p) => [...p].length <= 3) && parts.join('').length <= 8 ? parts.join('') : q;
};

/**
 * Where a query matches a name by its initials (RM60, my yes of 2026-12-10: "dbz" lights the D, B and Z of Dragon
 * Ball Z): each character the first of one word, the words one after another, anywhere in the name; null otherwise.
 */
export const initialsRanges = (name: string, typed: string): [number, number][] | null => {
  const q = abbreviationOf(typed);
  if (!ABBREVIATION.test(q)) return null;
  const words = wordsOf(name);
  // two letters match only the name's first two words ("db": Dragon Ball), so they do not fish initials out of the
  // middle of unrelated titles (my note, 2026-12-10: "shouldn't db trigger dragon ball series too")
  const last = q.length === 2 ? 0 : words.length - q.length;
  for (let s = 0; s <= last && s + q.length <= words.length; s++) {
    let ok = true;
    for (let k = 0; k < q.length && ok; k++) ok = words[s + k].w[0].toLowerCase() === q[k];
    if (ok) return Array.from({ length: q.length }, (_, k) => [words[s + k].at, words[s + k].at + 1] as [number, number]);
  }
  return null;
};

/**
 * Where a short form's letters stand in a name, in order (a short form the initials cannot explain: "jjk" in
 * JUJUTSU KAISEN lights J, J, K), the first occurrence of each after the last; null when they are not all there.
 */
const lettersRanges = (name: string, q: string): [number, number][] | null => {
  const t = name.toLowerCase();
  const out: [number, number][] = [];
  let from = 0;
  for (const c of q) {
    const i = t.indexOf(c, from);
    if (i < 0) return null;
    out.push([i, i + 1]);
    from = i + 1;
  }
  return out;
};

/** A series' short forms the query is (AniList's short synonyms, "JJK", "HxH"), case aside; the digits may follow. */
const isShortForm = (s: Pick<AnimeSeries, 'shortNames'>, typed: string) => {
  const q = abbreviationOf(typed);
  return ABBREVIATION.test(q) && !!s.shortNames?.some((n) => n.toLowerCase() === q);
};

/** How a query matches one name, as the ranges to light: its run of letters, else its initials. */
export const nameRanges = (name: string | null | undefined, q: string): [number, number][] | null => {
  if (!name || !q) return null;
  const r = matchRange(name, q);
  return r ? [r] : initialsRanges(name, q);
};

/**
 * What a query lights on a series (RM60): on the title, its run of letters, its initials, or the letters of a short
 * form the series is known by; on the subtext (all names only), the same, so a romaji match (kny: Kimetsu no Yaiba)
 * shows where it matched.
 */
export const matchesOf = (s: AnimeSeries, q: string, names: Names = 'all') => {
  if (!q) return { title: null, sub: null };
  const sub = names === 'english' ? null : subtextOf(s);
  const short = names === 'all' && isShortForm(s, q);
  const a = abbreviationOf(q);
  const title = nameRanges(s.title, q) ?? (short ? lettersRanges(s.title, a) : null);
  const subR = sub ? (nameRanges(sub, q) ?? (short && !title ? lettersRanges(sub, a) : null)) : null;
  return { title, sub: subR };
};

const ARTICLE = /^(a|an|the)\s+/;
const WORD_START = /[\s\-:;.,!?'"()[\]/☆×]/;

/**
 * How well a query matches the display title (RM56, my ruling of 2026-12-10): 0 the title starts with it (a leading
 * "A", "An" or "The" skipped), 1 a word of it starts with it, 2 it stands anywhere in it; null when it is not there.
 */
export const titleTier = (title: string, q: string): 0 | 1 | 2 | null => {
  const t = title.toLowerCase();
  const at = t.indexOf(q);
  if (at < 0) return null;
  if (at === 0 || t.replace(ARTICLE, '').startsWith(q)) return 0;
  for (let i = at; i >= 0; i = t.indexOf(q, i + 1)) if (WORD_START.test(t[i - 1])) return 1;
  return 2;
};

/**
 * The series a query keeps, best match first (RM56): the title starting with the query, then a word of it, then
 * anywhere in it, then a match in its native or its romanized title (RM59), so "higurashi", "when they cry" and
 * "ひぐらしのなく頃に" all land. Within a rank the
 * order given is kept (A to Z by default), so ranking never reorders equals.
 */
export const filterCatalog = (series: AnimeSeries[], q: string, names: Names = 'all') => {
  if (!q) return series;
  const ranked: { s: AnimeSeries; rank: number }[] = [];
  for (const s of series) {
    // the title: starts with (0), an abbreviation (1: its initials, or a short form the series is known by; RM60), a
    // word starts with it (2), anywhere (3); English only searches the English title alone (RM56, my ruling of
    // 2026-12-10); every name: the native and the romanized titles too (4), and a short form; no other synonym (RM59)
    const tier = titleTier(s.title, q);
    // a short form fans use ranks above initials that happen to fit ("aot": Attack on Titan, then Ace of the Diamond)
    const short = names === 'all' && isShortForm(s, q);
    const initials = initialsRanges(s.title, q) || (names === 'all' && initialsRanges(s.romanizedTitle ?? '', q));
    const other =
      names === 'english'
        ? -1
        : s.nativeTitle?.toLowerCase().includes(q) || s.romanizedTitle?.toLowerCase().includes(q)
          ? 4
          : -1;
    const rank = tier === 0 ? 0 : short ? 1 : initials ? 1.5 : tier != null ? tier + 1 : other;
    if (rank >= 0) ranked.push({ s, rank });
  }
  return ranked.sort((a, b) => a.rank - b.rank).map((r) => r.s); // Array.prototype.sort is stable
};

/** Where the query falls in the display title, [start, end), or null; only the title's own match is marked. */
export const matchRange = (title: string, q: string): [number, number] | null => {
  if (!q) return null;
  const i = title.toLowerCase().indexOf(q);
  return i < 0 ? null : [i, i + q.length];
};

const EDITABLE = 'input, textarea, select, [contenteditable]';
const NO_SERIES: AnimeSeries[] = [];

export interface CatalogBrowserOptions {
  series: AnimeSeries[] | undefined;
  /** The interface's view, filled by its `useImperativeHandle`. */
  view: RefObject<CatalogView | null>;
  /** The order the interface asks for; A to Z by default. Keep it stable (a module constant). */
  sort?: (a: AnimeSeries, b: AnimeSeries) => number;
}

export function useCatalogBrowser({ series = NO_SERIES, view, sort = byTitle }: CatalogBrowserOptions) {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [names, setNamesState] = useState<Names>(readNames);
  const setNames = useCallback((next: Names) => {
    setNamesState(next);
    try {
      localStorage.setItem(NAMES_STORAGE_KEY, next);
    } catch {
      // kept for this visit only
    }
  }, []);
  const searchRef = useRef<HTMLInputElement>(null);
  // the place: written by the view as its focus moves (every frame of a scroll), read when an interface mounts; a
  // ref, so a scroll never re-renders the page
  const focusedIdRef = useRef<string | null>(null);
  // the keymap's listener reads the open series through a ref, so it is installed once
  const openRef = useRef(openId);
  useLayoutEffect(() => {
    openRef.current = openId;
  }, [openId]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(input), QUERY_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [input]);

  const q = normalizeQuery(query);
  const sorted = useMemo(() => [...series].sort(sort), [series, sort]);
  const list = useMemo(() => filterCatalog(sorted, q, names), [sorted, q, names]);

  const clearSearch = useCallback(() => {
    setInput('');
    setQuery('');
  }, []);
  const activateSearch = useCallback(() => searchRef.current?.focus(), []);

  // The search field's own rungs of the Esc ladder (§4): text → clear and stay; empty → blur (as a click out). While
  // a series is open the press is the series' to close it, so it is left to bubble to the window. Consumed otherwise,
  // so the window's rungs below never see it.
  const onSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Escape' || openRef.current) return;
    e.stopPropagation();
    if (e.currentTarget.value) clearSearch();
    else e.currentTarget.blur();
  };

  // The keymap (§4), one listener: ⌘K / ctrl K; Esc's window rungs; ←/→ recall the search caret; Enter and Space open
  // the focused series; a character typed anywhere opens the search with it (RM56); ↑/↓ walk the list with the app's hold pacing (one acceleration vocabulary, imported, never
  // forked; e.repeat ignored, so a held key and a held pointer feel the same). The search field is the page's one
  // editable and ↑/↓ have no vertical meaning in it, so walking works while typing; other editables win.
  useEffect(() => {
    let timer = 0;
    let held: string | null = null;
    const end = () => {
      if (timer) window.clearTimeout(timer);
      timer = 0;
      held = null;
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      const search = searchRef.current;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); // browsers own ⌘K otherwise
        search?.focus();
        return;
      }
      if (e.key === 'Escape') {
        // an open series owns Esc first, wherever focus is
        if (openRef.current) {
          view.current?.close();
          return;
        }
        // the blurred rung (Sean, 2026-08-21): a query held while search is not active is cleared and search
        // activated, focused and blank, so the next Esc blurs it; blurred and empty, Esc stays free; other
        // editables keep their native Esc; a focused search ran its own rungs above
        if (!search || document.activeElement === search) return;
        if (t?.closest(EDITABLE)) return;
        if (search.value) {
          clearSearch();
          search.focus();
        }
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (e.metaKey || e.ctrlKey || e.altKey || openRef.current) return;
        if (!search || !search.value || document.activeElement === search) return;
        if (t?.closest(EDITABLE)) return;
        e.preventDefault();
        search.focus(); // browsers restore the caret it had before the blur; step it one glyph
        const pos = search.selectionStart ?? search.value.length;
        const next = Math.max(0, Math.min(search.value.length, pos + (e.key === 'ArrowRight' ? 1 : -1)));
        search.setSelectionRange(next, next);
        return;
      }
      if (openRef.current || e.metaKey || e.ctrlKey || e.altKey) return;
      if (t?.closest('textarea, select, [contenteditable]')) return;
      if (e.key === 'Enter') {
        // rows and buttons own their native Enter; anywhere else (the search field too) Enter opens the focus
        if (t?.closest('button, a, [role="button"]')) return;
        if (view.current?.openFocused()) e.preventDefault();
        return;
      }
      if (e.key === ' ') {
        // Space opens the focused series as Enter does while the search is not active, and types a space inside it
        // (RM56, my ruling of 2026-12-10); rows and buttons own their native Space
        if (t === search || t?.closest('button, a, [role="button"], input')) return;
        if (view.current?.openFocused()) e.preventDefault();
        return;
      }
      if (e.key.length === 1 && search && t !== search && !t?.closest('input')) {
        // typing anywhere opens the search with that character (RM56): no modifier (above), no other field in
        // focus, Space excepted (above); an IME's first key arrives as "Process", so composing starts in the field
        e.preventDefault();
        search.focus();
        setInput((v) => v + e.key);
        return;
      }
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      if (e.repeat) return;
      end();
      held = e.key;
      const dir = e.key === 'ArrowUp' ? -1 : 1;
      view.current?.moveFocus(dir);
      let ticks = 0;
      const tick = () => {
        ticks++;
        view.current?.moveFocus(dir);
        timer = window.setTimeout(tick, holdInterval(ticks));
      };
      timer = window.setTimeout(tick, HOLD_DELAY);
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === held) end();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', end);
    return () => {
      end();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', end);
    };
  }, [view, clearSearch]); // setInput is React's own setter, stable

  return {
    /** What the search field holds, as typed. */
    input,
    setInput,
    /** The query the list is filtered by (the typing, settled), normalized. */
    q,
    /** Which names the rows show and the search reads, and its setter (kept in the browser). */
    names,
    setNames,
    /** The catalog in the interface's order, filtered by the query. */
    list,
    /** How many series the catalog holds, before any query. */
    total: series.length,
    searchRef,
    activateSearch,
    clearSearch,
    onSearchKeyDown,
    /** The open series' id; set by the view when it has opened one and cleared when it has closed. */
    openId,
    setOpenId,
    /** The focused series' id: the place an interface keeps and a new one starts from. */
    focusedIdRef,
  };
}

export type CatalogBrowser = ReturnType<typeof useCatalogBrowser>;
