// part: new — DS25, composed of AnimeCard and StatusChip
import { EmptyState } from '@/components/ErrorState';
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react';
import { animate } from 'motion/react';
import { AnimeSeries } from '@/types/anime';
import { AnimeCard } from '@/components/AnimeCard';
import { StatusChip } from '@/components/StatusChip';
import { matchesOf, subtextOf, type CatalogBrowser, type CatalogView } from '@/hooks/useCatalogBrowser';
import { langOf } from '@/lib/origins';

// ─── lab-tuned constants — rulings, not suggestions ─────────────────────────
// flat_basis_v1 (Rolodex Lab aac0a3db) · takeover_v1 (Expand Lab 1a9ff4ed) ·
// meta/grep (Row Meta & Grep Lab 9cb009f7). Contract:
// docs/components/catalog-field.md — a change here means a new lab round.
// The row's lines (RM56, my rulings of 2026-12-10), each a size of the system's, on the 4 px ladder: the title's
// line (its text `--text-heading-3`, 18 px), the subtext's (`--text-label`, 12 on 16) and the gap between rows. Every
// name: two lines; English only: one line, the row as ruled 2026-08-19.
const TITLE_LINE = 24;
const LABEL_LINE = 16; // --text-label's line height (text-xs): the room a row opens for its native title
// one line a row in both settings (my note, 2026-12-10: "can we actually match the spacing we have in english, except
// for the selected titles"): the focused row opens a second line as the focus reaches it, and a row whose native title
// matched the search keeps it open; geometry stays index math on ROW_H, the opening is drawn as a shift (styleRows)
const ROW_H = 36; // the row as ruled 2026-08-19: TITLE_LINE + 12
const FADE_PCT = 24;
// THE FOCUS LOCK (Focus Law Lab c6afc733, locked 2026-08-19): the focus line
// starts AT the first row, migrates down 1:1 as rows accumulate above, and
// locks at this fraction of the frame — the end of the list scrolls up into
// it (picker convention), never the focus down into the list. Everything
// anchors to the lock: the law, the bottom runway, the watermark + rail.
// Shifting the focus (and its chrome) up/down = this one number.
const FOCUS_LOCK = 0.36; // LOCKED 2026-08-19 (trialed 0.5 → 0.1 → 0.3 → 0.36)
const FALLOFF = 8;
const OP_MIN = 0.08;
const OP_EXP = 1.5;
const TRACK_MAX = 2;
// the status's share of its row's opacity: quieter than the title (RM56, my note of 2026-12-10; S68); the news
// (airing, upcoming, hiatus) brighter, "so it stands out a little more when scrolling" (my note, the same night)
const STATUS_ALPHA = 0.5;
const STATUS_ALPHA_NEWS = 1;
// how faint the news goes far from the focus: findable, never jarring (my note, 2026-12-10: "as it gets out of focus
// the brightness kind of fades down, its okay if still can kind of see it")
const STATUS_NEWS_FLOOR = 0.25;
const LAG = 0.4;
const LABEL_PX = 12; // --text-label's size (text-xs): the status and the subtext
// the status column (RM56: hung left of the titles on a wide screen): the widest status word ("finished",
// "upcoming" = 8ch) at LABEL_PX × Plex Mono's 0.6em advance, + the 16 px gap to the `>` (pr-4). The search line
// no longer subtracts it: the titles have the whole column.
const META_RESERVE = 8 * LABEL_PX * 0.6 + 16; // 73.6px
const OPEN_MS = 360;
const CLOSE_MS = 220;
const DIM = 0.15;
const DECODE_MS = 240;
const DECODE_ROW_DELAY = 12;
const RAIL_LINE = 18; // px per rail letter — column-wrap math needs it fixed

const CHARSET = '!<>-_\\/[]{}—=+*^?#';

const letterOf = (t: string) => {
  const m = t.match(/[a-zA-Z0-9]/);
  if (!m) return '#';
  return /[0-9]/.test(m[0]) ? '#' : m[0].toUpperCase();
};

interface Anim {
  step: (now: number) => boolean; // true = finished
}

interface CatalogFieldProps {
  // the catalog browser (src/hooks/useCatalogBrowser.ts): the list, the query,
  // the open series and the place; the field draws them and owns the motion
  browser: CatalogBrowser;
  loading?: boolean;
  // the field's moves, handed to the browser, which runs the keys
  ref?: Ref<CatalogView>;
}

export const CatalogField = ({ browser, loading, ref }: CatalogFieldProps) => {
  const { q, list: vis, openId, setOpenId, focusedIdRef, names } = browser;
  // which rows can open a second line (a native title to show) and which stay open (it matched the search), and the
  // count of open rows before each index, so a row's shift is one lookup
  const lines = useMemo(() => {
    const has = vis.map((s) => names === 'all' && !!subtextOf(s));
    // a row whose subtext matched keeps it open: a run of letters, the romaji's initials, a short form's letters (RM60)
    const held = vis.map((s) => names === 'all' && !!q && !!matchesOf(s, q, names).sub);
    const before = [0];
    held.forEach((h, i) => before.push(before[i] + (h ? 1 : 0)));
    return { has, held, before };
  }, [vis, names, q]);
  // how far row i is drawn from its index place, for the focus at u (a row index, fractional while it moves): each open
  // row adds LABEL_LINE under its title; the rows are moved so the focus stays on the focus line, the room above it
  // pulled up and below it pushed down. The focus's opening is a tent over the two rows around u, so the room it adds
  // is always one line and a scroll never jumps.
  const openOf = (j: number, u: number) =>
    lines.held[j] ? 1 : lines.has[j] ? Math.max(0, 1 - Math.abs(u - j)) : 0;
  const shiftAt = (i: number, u: number) => {
    const n = vis.length;
    const j0 = Math.max(0, Math.min(n - 1, Math.floor(u)));
    const above = lines.before[j0] + openOf(j0, u) * Math.max(0, Math.min(1, u - j0));
    let mine = lines.before[Math.min(i, n)];
    for (const j of [j0, j0 + 1]) if (j < i && j < n && !lines.held[j]) mine += openOf(j, u);
    return (mine - above) * LABEL_LINE;
  };
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // the rail's marks: one a run of rows that share a first letter, in the list's order (RM56, my note of 2026-12-10: a
  // ranked search lists C, D, C, D, and the rail should too, "so when i scroll through the list it has the right
  // anchor points"); A to Z with nothing typed, one run a letter. Each mark jumps to its run's first row, and the
  // focus lights the run it stands in.
  const runs = useMemo(() => {
    const out: { label: string; start: number; key: string; again: boolean }[] = [];
    const seen = new Set<string>();
    vis.forEach((s, i) => {
      const L = letterOf(s.title);
      if (out.length && out[out.length - 1].label === L) return;
      out.push({ label: L, start: i, key: `${L}@${i}`, again: seen.has(L) });
      seen.add(L);
    });
    return out;
  }, [vis]);
  /** The run the row at index i stands in (the last run starting at or before i). */
  const runAt = (i: number) => {
    let lo = 0;
    let hi = runs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (runs[mid].start <= i) lo = mid;
      else hi = mid - 1;
    }
    return runs[lo];
  };

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const padTopRef = useRef<HTMLDivElement>(null);
  const padBotRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // rail plan: a 1D map of the scroll axis, one mark a run of letters; when the
  // marks outgrow the frame they spill into further columns (measure, below)
  const [railUi, setRailUi] = useState<{
    items: { label: string; start: number; key: string; again: boolean }[];
    top: number;
    h: number;
  } | null>(null);

  // takeover state — `open` renders the overlay; busyRef guards choreography.
  // Which series is open is the browser's, by id; where its row sat when it
  // opened (the overlay's anchor) is the field's
  const [anchorY, setAnchorY] = useState(0);
  const openIdx = openId ? vis.findIndex((s) => s.id === openId) : -1;
  const open = useMemo(() => (openIdx >= 0 ? { idx: openIdx, y: anchorY } : null), [openIdx, anchorY]);
  const [closing, setClosing] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const busyRef = useRef(false);

  // mutable engine state — never React state, the rAF pass owns it
  const eng = useRef({
    smoothTop: 0,
    lastTop: 0,
    vel: 0,
    raf: 0,
    lastT: 0,
    prevLo: 0,
    prevHi: -1,
    letter: '',
    litKey: '',
    stageH: 0,
    lockY: 0,
    padBot: 0,
    maskTop: -1,
    maskBot: -1,
    scrolling: false,
    anims: [] as Anim[],
  }).current;

  const contentH = vis.length * ROW_H;
  const maxScroll = () => Math.max(0, contentH + eng.padBot - eng.stageH);
  const rowY = (i: number) => i * ROW_H;
  // the traveling law: focus rides the first row until enough rows sit above
  // it, then locks. focusAbs = the focused content-coordinate for a scrollTop.
  const focusY = (t: number) => Math.min(eng.lockY, ROW_H / 2 + t);
  const focusAbs = (t: number) => t + focusY(t);
  // invert focusAbs for click / rail / glide targeting (monotonic → bisection)
  const scrollForRow = (i: number) => {
    const want = rowY(i) + ROW_H / 2;
    let lo = 0;
    let hi = maxScroll();
    for (let k = 0; k < 28; k++) {
      const mid = (lo + hi) / 2;
      if (focusAbs(mid) < want) lo = mid;
      else hi = mid;
    }
    return Math.round((lo + hi) / 2);
  };

  const wake = () => {
    if (!eng.raf && scrollerRef.current) {
      eng.lastT = performance.now();
      eng.raf = requestAnimationFrame(frame);
    }
  };

  const clearRow = (el: HTMLDivElement) => {
    // restore the BASE state — never browser defaults: removing the inline
    // opacity means opacity 1, and a cleared row's title must present dim
    // (OP_MIN). The fade is the title's and the native title's, never the
    // row's, so a news status keeps its own full brightness (RM56)
    (el.children[1] as HTMLElement).style.opacity = String(OP_MIN);
    el.style.letterSpacing = '';
    el.style.fontWeight = '';
    el.style.color = '';
    (el.children[0] as HTMLElement).style.opacity = '';
    (el.children[2] as HTMLElement).style.opacity = '';
    (el.children[3] as HTMLElement).style.opacity = '';
    el.style.transform = '';
  };

  const styleRows = () => {
    const n = vis.length;
    if (!n) return;
    // the styled window covers the REAL viewport (plus margin) so fast
    // scrolling can never outrun it — the emphasis ramp still reads from the
    // lagged focus, which is the tuned trailing-highlight behavior
    const top = eng.lastTop;
    const centerY = focusAbs(eng.smoothTop);
    const lo = Math.max(0, Math.floor(top / ROW_H) - 3);
    const hi = Math.min(n - 1, Math.ceil((top + eng.stageH) / ROW_H) + 3);
    for (let i = eng.prevLo; i <= eng.prevHi; i++) {
      if ((i < lo || i > hi) && rowRefs.current[i]) clearRow(rowRefs.current[i]!);
    }
    eng.prevLo = lo;
    eng.prevHi = hi;
    // above the focus the ramp decays within the room that actually exists
    // (lockY), so rows finish dimming BEFORE the frame edge clips them —
    // identical to the tuned 8 rows whenever 8 rows fit (any lock ≥ ~0.35)
    const falloffAbove = Math.min(FALLOFF, Math.max(1.5, eng.lockY / ROW_H));
    // the rows' opening reads the scroll as it is, never the lagged emphasis: read from the lag, the rows moved with
    // the scroll and then back as the lag caught up, about 0.85 px a frame and 250 reversals in 150 frames of a steady
    // scroll (measured 2026-12-10, my note: "it feels a little jittery ... it glitches around")
    const u = (focusAbs(eng.lastTop) - ROW_H / 2) / ROW_H;
    for (let i = lo; i <= hi; i++) {
      const el = rowRefs.current[i];
      if (!el) continue;
      const d = (rowY(i) + ROW_H / 2 - centerY) / ROW_H;
      const a = Math.abs(d) / (d < 0 ? falloffAbove : FALLOFF);
      const f = Math.max(0, 1 - Math.pow(Math.min(1, a), OP_EXP));
      const fade = OP_MIN + (1 - OP_MIN) * f;
      (el.children[1] as HTMLElement).style.opacity = fade.toFixed(3);
      el.style.letterSpacing = (TRACK_MAX * f).toFixed(2) + 'px';
      el.style.fontWeight = Math.abs(d) < 0.5 ? '600' : Math.abs(d) < 2 ? '500' : '400';
      const centered = Math.abs(d) < 0.5 && !openRef.current;
      el.style.color = centered ? 'hsl(var(--primary))' : '';
      (el.children[0] as HTMLElement).style.opacity = centered ? '1' : '0';
      // the status: every row's, quieter than the title (RM56, my note of 2026-12-10: "a little more faded/transparent
      // so they really dont stick out as much"), revealed toward the center as before
      const status = el.children[2] as HTMLElement;
      // the news at the focused title's brightness as it nears the focus, fading toward STATUS_NEWS_FLOOR as it leaves
      // (my notes, 2026-12-10: "the same brightness that comes through as the highlighted title", then "more faint
      // when not in the focus"); finished fades with its row, at half
      // `data-news` is present-or-absent: its value is "", which reads as false (the boost never ran before this)
      status.style.opacity = (
        status.dataset.news !== undefined
          ? STATUS_NEWS_FLOOR + (STATUS_ALPHA_NEWS - STATUS_NEWS_FLOOR) * f * f
          : fade * f * f * STATUS_ALPHA
      ).toFixed(3);
      // the native title under the focused title only (RM56): it fades in as a row reaches the focus line and out as it
      // leaves, so a scroll crossfades it from row to row; a row whose native title matched the search keeps it
      (el.children[3] as HTMLElement).style.opacity = (openOf(i, u) * fade).toFixed(3);
      const shift = shiftAt(i, u);
      el.style.transform = shift ? `translateY(${shift.toFixed(1)}px)` : '';
    }
  };

  const updateWayfinding = (top: number) => {
    const n = vis.length;
    const g = glyphRef.current;
    if (!g) return;
    if (!n) {
      g.textContent = '';
      return;
    }
    const centerY = focusAbs(top);
    const ci = Math.max(0, Math.min(n - 1, Math.round((centerY - ROW_H / 2) / ROW_H)));
    focusedIdRef.current = vis[ci].id;
    const L = letterOf(vis[ci].title);
    if (L !== eng.letter) {
      eng.letter = L;
      g.textContent = L;
      if (!reducedMotion) {
        g.classList.remove('animate-glyph-push');
        void g.offsetWidth;
        g.classList.add('animate-glyph-push');
      }
    }
    // the rail lights the run the focus stands in, which changes within one letter when a ranked list repeats it
    const key = runs.length ? runAt(ci).key : '';
    if (key !== eng.litKey) {
      if (eng.litKey) railRefs.current[eng.litKey]?.classList.remove('text-primary');
      eng.litKey = key;
      railRefs.current[key]?.classList.add('text-primary');
    }
  };

  // adaptive fade, companion to the traveling law: each zone = min(the tuned
  // 24%, the content actually beyond that edge) — full drum fade mid-list,
  // receding at the ends so it never swallows the focused row
  const updateMask = (sc: HTMLDivElement, top: number) => {
    if (openRef.current) return;
    const full = (FADE_PCT / 100) * eng.stageH;
    // the fade NEVER crosses the focus line: each zone must complete before
    // the focused row begins, whatever FOCUS_LOCK is (found at lock 0.1 —
    // the tuned 24% band swallowed the focused title)
    const topCap = Math.max(0, eng.lockY - ROW_H / 2 - 6);
    const botCap = Math.max(0, eng.stageH - eng.lockY - ROW_H / 2 - 6);
    // quantized to 4px steps: the mask re-rasterizes on every change, and
    // per-pixel growth near the list ends reads as scroll jank
    const q = (v: number) => Math.round(v / 4) * 4;
    const topPx = q(Math.min(full, topCap, Math.max(0, top)));
    const botPx = q(Math.min(full, botCap, Math.max(0, contentH - top - eng.stageH)));
    if (topPx === eng.maskTop && botPx === eng.maskBot) return;
    eng.maskTop = topPx;
    eng.maskBot = botPx;
    const m = `linear-gradient(to bottom, transparent 0, black ${topPx}px, black calc(100% - ${botPx}px), transparent 100%)`;
    sc.style.maskImage = m;
    (sc.style as CSSStyleDeclaration & { webkitMaskImage: string }).webkitMaskImage = m;
  };

  const frame = (now: number) => {
    const sc = scrollerRef.current;
    if (!sc) {
      eng.raf = 0;
      return;
    }
    const dt = Math.min(40, now - eng.lastT) / 1000;
    eng.lastT = now;
    const top = sc.scrollTop;
    const v = dt > 0 ? (top - eng.lastTop) / dt : 0;
    eng.lastTop = top;
    eng.vel += (v - eng.vel) * Math.min(1, dt * 12);
    // lagged emphasis: styling reads a lerped scrollTop (flat_basis_v1 LAG)
    const k = LAG > 0 && !reducedMotion ? Math.min(1, dt * (14 * (1 - LAG) + 1.5)) : 1;
    eng.smoothTop += (top - eng.smoothTop) * k;
    if (Math.abs(top - eng.smoothTop) < 0.15) eng.smoothTop = top;

    // mutation-safe queue: mid-step enqueues (chained choreography) survive
    const running = eng.anims.splice(0);
    const survivors = running.filter((a) => !a.step(now));
    eng.anims.unshift(...survivors);

    styleRows();
    updateWayfinding(top);
    updateMask(sc, top);

    const busy =
      eng.anims.length > 0 || Math.abs(top - eng.smoothTop) > 0.15 || Math.abs(eng.vel) > 2;
    eng.raf = busy || eng.scrolling ? requestAnimationFrame(frame) : 0;
  };

  // geometry + listeners; re-arms whenever the visible list changes
  useEffect(() => {
    const sc = scrollerRef.current;
    if (!sc) return;
    // a list remap invalidates everything in flight: the anims queue, and an
    // open series the new list no longer holds. Reset ALL of it or busyRef
    // wedges and openRow goes dead. An open series the list still holds stays
    // open, kept by id through a filter (docs/interfaces.md §3): the search's
    // late filter closed a card clicked inside its 200 ms wait (RM57 call 8).
    busyRef.current = false;
    if (!openRef.current) setOpenId(null);
    setClosing(false);
    const measure = () => {
      // the traveling law's geometry: no top pad (the list anchors to the
      // frame's top edge), and a bottom runway sized so the LAST row rests at
      // the focus lock — larger for short lists so the focus sweep can reach
      // their last row. Any list of 2+ rows scrolls through the focus.
      eng.stageH = sc.clientHeight;
      eng.lockY = eng.stageH * FOCUS_LOCK;
      eng.padBot = Math.max(
        0,
        Math.max(eng.stageH - eng.lockY, eng.stageH - contentH / 2) - ROW_H / 2,
      );
      if (padTopRef.current) padTopRef.current.style.height = '0px';
      if (padBotRef.current) padBotRef.current.style.height = eng.padBot + 'px';
      eng.maskTop = -1;
      eng.maskBot = -1;
      // the chrome anchors to the focus lock
      if (glyphRef.current) glyphRef.current.style.top = eng.lockY + 'px';
      // the rail never overflows the field, and EVERY letter stays surfaced
      // (ruling 2026-08-19: full alphabet beats iOS-style · abbreviation,
      // which was tried and rejected). When the alphabet outgrows the frame,
      // it overflows into additional columns — first column filled to what
      // fits, the remainder spilling over (20/7, not balanced halves).
      const n = runs.length;
      const fit = Math.max(3, Math.floor(Math.max(RAIL_LINE, eng.stageH - 24) / RAIL_LINE));
      const railH = Math.min(n, fit) * RAIL_LINE;
      setRailUi({
        items: runs,
        h: railH,
        top: Math.min(Math.max(eng.lockY, railH / 2 + 8), eng.stageH - railH / 2 - 8),
      });
    };
    measure();
    eng.prevLo = 0;
    eng.prevHi = -1;
    eng.letter = '';
    eng.litKey = '';
    // the active-letter class is engine-owned, not React-owned — sweep it on
    // remap or a reused button keeps a stale highlight (the "G" bug)
    Object.values(railRefs.current).forEach((b) => b?.classList.remove('text-primary'));
    eng.anims.length = 0;
    // where the list starts: a typed filter moves the focus to its first match, by design; a cleared search (Esc,
    // or the field emptied) keeps the series that was in focus where the focus is (RM56, my rulings of 2026-12-10)
    const keepIdx = q ? -1 : vis.findIndex((s) => s.id === focusedIdRef.current);
    const start = keepIdx > 0 ? scrollForRow(keepIdx) : 0;
    sc.scrollTop = start;
    eng.smoothTop = start;
    eng.lastTop = start;
    wake();

    let scrollOff = 0;
    const onScroll = () => {
      eng.scrolling = true;
      clearTimeout(scrollOff);
      scrollOff = window.setTimeout(() => {
        eng.scrolling = false;
      }, 90);
      wake();
    };
    const onResize = () => {
      // a resize NEVER dismisses the open card (Sean's ruling 2026-08-21 —
      // only Esc / the x / click-away close it; this also covers mobile
      // soft-keyboard resizes). The overlay re-solves its own geometry via
      // its window-resize handler; the field just re-measures beneath it.
      measure();
      eng.prevLo = 0;
      eng.prevHi = -1;
      wake();
    };
    sc.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      sc.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      clearTimeout(scrollOff);
      if (eng.raf) cancelAnimationFrame(eng.raf);
      eng.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vis]);

  // the rail's highlight after the rail redraws (a new set of letters, a resize): the engine lit a letter before React
  // drew its button, so it is lit again here, and only it (the first frame drew no letter lit at all, 2026-12-10)
  useLayoutEffect(() => {
    Object.entries(railRefs.current).forEach(([k, b]) => b?.classList.toggle('text-primary', k === eng.litKey));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [railUi]);

  // mask ownership: the rAF pass paints it; an open overlay lifts it (spelled
  // here so React and the engine never fight over the same style property)
  useEffect(() => {
    const sc = scrollerRef.current;
    if (!sc) return;
    if (open) {
      sc.style.maskImage = 'none';
      (sc.style as CSSStyleDeclaration & { webkitMaskImage: string }).webkitMaskImage = 'none';
    }
    eng.maskTop = -1;
    eng.maskBot = -1;
    if (!open) wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, vis]);

  // decode-in: every filter change (and first load) scrambles the visible
  // window into place — event-scoped, never continuous (grep ruling)
  useEffect(() => {
    if (reducedMotion || !vis.length) return;
    const coverage = Math.ceil(eng.stageH / ROW_H) + 2;
    const hi = Math.min(vis.length - 1, coverage);
    const t0 = performance.now();
    for (let i = 0; i <= hi; i++) {
      const el = rowRefs.current[i];
      if (!el) continue;
      const tEl = el.children[1] as HTMLElement;
      const finalHTML = tEl.innerHTML; // React-rendered, highlight included
      const text = vis[i].title;
      const delay = i * DECODE_ROW_DELAY;
      const res = Array.from(text, () => 0.2 + Math.random() * 0.7);
      eng.anims.push({
        step(now) {
          const p = (now - t0 - delay) / DECODE_MS;
          if (p < 0) return false;
          if (p >= 1) {
            tEl.innerHTML = finalHTML; // highlight ignites on resolve
            return true;
          }
          let out = '';
          for (let j = 0; j < text.length; j++) {
            const c = text[j];
            out += p >= res[j] || c === ' ' ? c : CHARSET[(Math.random() * CHARSET.length) | 0];
          }
          tEl.textContent = out;
          return false;
        },
      });
    }
    wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vis]);

  // ── the open: the card grows from the row in place ───────────────────────
  const openRow = (idx: number) => {
    const sc = scrollerRef.current;
    if (!sc || busyRef.current || openRef.current || closing) return;
    busyRef.current = true;
    // the card grows from the row where it stands: the list never moves first (my note, 2026-12-10: "it repositions
    // the text before opening the dialog, shouldnt the text just stay still and allow the dialog to open?"; measured:
    // after a scroll the focused row sat 16 px off the focus line, and the open slid it there over 150 ms, paused
    // 320 ms, then grew). Was takeover_v1's glide, then settle, then grow.
    setAnchorY(rowY(idx) + ROW_H / 2 - sc.scrollTop + shiftAt(idx, (focusAbs(eng.smoothTop) - ROW_H / 2) / ROW_H));
    setOpenId(vis[idx].id);
  };
  const requestClose = () => {
    if (openRef.current && !closing) setClosing(true);
  };

  // LIGHT DISMISS, document-level (2026-08-21, Sean's report: clicks ABOVE
  // the card didn't close it — the old handler lived on the stage div, but
  // the card borrows 132px of headroom above the stage and the search band
  // + header belong to no stage). Best practice: ANY pointerdown outside
  // the dialog dismisses (pointerdown, not click — dismiss on press, like
  // native <dialog>/Radix). requestClose is idempotent, so overlap with
  // Esc/x paths is safe. Phase-2 caveat: portal-rendered content (Radix
  // selects) lives OUTSIDE the dialog DOM — exempt it here when it
  // arrives.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest('[role="dialog"]')) return;
      requestClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const finishClose = () => {
    // the field uncovers already positioned on the opened title (focus ruling)
    setOpenId(null);
    setClosing(false);
    busyRef.current = false;
    eng.prevLo = 0;
    eng.prevHi = -1;
    wake();
  };

  // ── the field's moves (2026-08-21), run by the browser's keymap: ↑/↓ step
  // the catalog through the focus line (the browser paces a held key); Enter
  // opens the focused row; Esc closes the open one. The keys themselves are
  // the browser's (src/hooks/useCatalogBrowser.ts, docs/interfaces.md §4).
  const focusedIndex = () => {
    const sc = scrollerRef.current;
    if (!sc || !vis.length) return -1;
    const centerY = focusAbs(sc.scrollTop);
    return Math.max(0, Math.min(vis.length - 1, Math.round((centerY - ROW_H / 2) / ROW_H)));
  };
  useImperativeHandle(ref, () => ({
    moveFocus: (dir) => {
      const sc = scrollerRef.current;
      if (!sc || openRef.current || busyRef.current) return;
      const ci = focusedIndex();
      if (ci < 0) return;
      sc.scrollTop = scrollForRow(Math.max(0, Math.min(vis.length - 1, ci + dir)));
      wake();
    },
    openFocused: () => {
      const ci = focusedIndex();
      if (ci < 0) return false;
      openRow(ci);
      return true;
    },
    close: requestClose,
  }));

  // Titles render as ONE opaque HTML string (dangerouslySetInnerHTML), never
  // as React children: the decode churn rewrites these nodes directly, and
  // React reconciling child elements it no longer owns crashes with
  // removeChild errors (the search-clear black screen, 2026-08-19).
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const subHTML = (s: AnimeSeries) => {
    const sub = names === 'english' ? null : subtextOf(s);
    return sub ? highlightHTML(sub, matchesOf(s, q, names).sub) : '';
  };
  // every matched letter lit: one run for a match in the letters, one a letter for initials or a short form (RM60)
  const highlightHTML = (text: string, ranges: [number, number][] | null) => {
    if (!ranges?.length) return esc(text);
    let out = '';
    let at = 0;
    for (const [a, b] of ranges) {
      out += esc(text.slice(at, a)) + '<span class="text-primary">' + esc(text.slice(a, b)) + '</span>';
      at = b;
    }
    return out + esc(text.slice(at));
  };
  // status renders through StatusChip, unstyled (one-register ruling
  // 2026-08-21: 12px untracked everywhere — this row meta IS the reference;
  // the wrapper's text-label = text-xs, so wrapper and chip agree)
  const statusMeta = (s: AnimeSeries) => <StatusChip status={s.status} />;

  // MODAL BACKGROUND (2026-08-21): while the takeover is open, the field
  // scroller + rail are `inert` — unfocusable, unclickable, hidden from
  // assistive tech (pointer-events was already cut; inert closes the
  // keyboard/AT path so Tab can never land in the dimmed field). Attribute-
  // toggled because React 18 has no inert prop.
  const railWrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollerRef.current?.toggleAttribute('inert', !!open);
    railWrapRef.current?.toggleAttribute('inert', !!open);
  }, [open]);

  // close-on-click lives at the DOCUMENT level (light dismiss effect
  // above), not on the stage — the card overhangs the stage's top edge
  return (
    <div ref={stageRef} className="relative h-full min-h-0">
      {/* watermark letter — centered on the field, i.e. on the focus line */}
      <div
        ref={glyphRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 select-none font-bold leading-none text-foreground opacity-5"
        style={{ fontSize: 'clamp(90px, 18vh, 160px)' }}
      />

      <div
        ref={scrollerRef}
        className="absolute inset-0 overflow-y-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
        style={{ overflowY: open ? 'hidden' : 'auto' }}
      >
        <div
          className="mx-auto w-[min(52ch,82%)] transition-opacity duration-200"
          style={{
            fontSize: 'var(--text-heading-3)',
            opacity: open ? DIM : undefined,
            pointerEvents: open ? 'none' : undefined,
          }}
        >
          <div ref={padTopRef} aria-hidden />
          {vis.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              role="button"
              tabIndex={0}
              // the status hangs left of the title column on a wide screen, right-aligned against the `>` (RM56):
              // the row reaches left by the status's width, so the titles keep the whole column; the title, the
              // `>` and the status share one baseline (they sat 2.5 px apart, centered, measured 2026-12-10)
              // the title's line stands 6 px down the 36 px row, and the native title's line under it overflows the
              // row into the room the rows below are moved to open (styleRows)
              className="grid cursor-pointer grid-cols-[2ch_minmax(0,1fr)] content-start items-baseline whitespace-nowrap lg:-ml-(--status-w) lg:grid-cols-[var(--status-w)_2ch_minmax(0,1fr)]"
              style={{
                height: ROW_H,
                paddingTop: (ROW_H - TITLE_LINE) / 2,
                gridTemplateRows: `${TITLE_LINE}px ${LABEL_LINE}px`,
                ['--status-w' as string]: `${META_RESERVE}px`,
                visibility: open && open.idx === i ? 'hidden' : undefined,
              }}
              onClick={(e) => {
                e.stopPropagation();
                openRow(i);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault(); // Space scrolls the page otherwise
                  openRow(i);
                }
              }}
            >
              <span className="col-start-1 row-start-1 w-[2ch] shrink-0 whitespace-pre text-primary opacity-0 lg:col-start-2">
                {/* the focus is its color alone (RM56, my pick of 2026-12-10); the 2ch gutter stays, where the
                    search's magnifier sits, so the titles keep their line with the search's text */}
              </span>
              <span
                className="col-start-2 row-start-1 min-w-0 shrink overflow-hidden text-ellipsis lg:col-start-3"
                style={{ opacity: OP_MIN }}
                dangerouslySetInnerHTML={{ __html: highlightHTML(s.title, matchesOf(s, q, names).title) }}
              />
              {/* the status: on a phone or a narrow window, none for now (RM56; a phone's treatment is RM61) */}
              {/* it spans the empty focus gutter, 24 px from the title, the switch's distance from the search line
                  (my notes, 2026-12-10: 16 + 2ch was too far, 12 too tight); a news status glows (status-glow) */}
              <span
                data-news={s.status === 'finished' ? undefined : ''}
                className={`hidden text-right tabular-nums text-label tracking-normal text-muted-foreground opacity-0 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:block lg:pr-6 ${s.status === 'finished' ? '' : 'status-glow'}`}
              >
                {statusMeta(s)}
              </span>
              {/* the subtext (RM56): the native title, smaller and quieter, never the English twice; its own weight,
                  tracking and color, so the focus's emphasis on the row stays on the title */}
              <span
                className="col-start-2 row-start-2 min-w-0 overflow-hidden text-ellipsis text-label font-normal tracking-normal text-muted-foreground opacity-0 lg:col-start-3"
                lang={langOf(s.originCountry)}
                dangerouslySetInnerHTML={{ __html: subHTML(s) }}
              />
            </div>
          ))}
          <div ref={padBotRef} aria-hidden />
        </div>
      </div>

      {/* a–z rail — anchored to the focus lock, clamped inside the frame;
          overflows into further columns when vertical space runs out */}
      {railUi && railUi.items.length > 1 && (
        <div
          ref={railWrapRef}
          className="absolute right-0 z-10 flex -translate-y-1/2 flex-col flex-wrap items-center gap-x-0.5 text-sm text-muted-foreground/60"
          style={{ top: railUi.top, height: railUi.h, lineHeight: RAIL_LINE + 'px' }}
        >
          {railUi.items.map((it) => (
            <button
              // keyed by its run (its letter and its first row), never its place: a button kept across a redraw by
              // place took another letter and kept the engine's highlight, so the rail lit the wrong letter, or
              // several (my note, 2026-12-10)
              key={it.key}
              ref={(el) => {
                railRefs.current[it.key] = el;
              }}
              aria-label={`jump to ${it.label}${it.again ? ', further down' : ''}`}
              // a click leaves the focus where it was, so ↓ after a jump walks the list and lights no ring on the
              // letter (the names switch's fault, 2026-12-10, found here too)
              onMouseDown={(e) => e.preventDefault()}
              className="cursor-pointer px-1 hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation();
                if (openRef.current) return;
                scrollerRef.current?.scrollTo({
                  top: scrollForRow(it.start),
                  behavior: reducedMotion ? 'auto' : 'smooth',
                });
                wake();
              }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}

      {/* status lines */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
          {'>'} fetch_series() ...
        </div>
      )}
      {!loading && vis.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          {q ? (
            <EmptyState code="no_matches" line={<>no results for <span className="text-syntax-string">"{q}"</span></>} />
          ) : (
            <EmptyState code="no_series" line="the catalog is empty" />
          )}
        </div>
      )}

      {open && vis[open.idx] && (
        <TakeoverOverlay
          key={vis[open.idx].id}
          anime={vis[open.idx]}
          anchorY={open.y}
          rowH={ROW_H}
          stageRef={stageRef}
          closing={closing}
          reducedMotion={reducedMotion}
          onRequestClose={requestClose}
          onOpened={() => {
            busyRef.current = false;
          }}
          onClosed={finishClose}
        />
      )}
    </div>
  );
};

// ─── the takeover overlay: grows from the row's own line, hosts the card ────
interface TakeoverOverlayProps {
  anime: AnimeSeries;
  anchorY: number;
  /** the row's height the overlay grows from and shrinks back to */
  rowH: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  closing: boolean;
  reducedMotion: boolean;
  onRequestClose: () => void;
  onOpened: () => void;
  onClosed: () => void;
}

const TakeoverOverlay = ({
  anime,
  anchorY,
  rowH: ROW_H,
  stageRef,
  closing,
  reducedMotion,
  onRequestClose,
  onOpened,
  onClosed,
}: TakeoverOverlayProps) => {
  const ovlRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const geomRef = useRef({ H: 0, startTop: 0, finalTop: 0, stageH: 0 });
  const openedRef = useRef(false);

  // FOCUS OWNERSHIP (2026-08-21, Sean's repro): the overlay takes DOM focus
  // on open — otherwise focus stays wherever it was (typically the ACTIVE
  // SEARCH INPUT on an Enter-open), and the card's global walkers correctly
  // defer to the editable, so ↑/↓ go dead. Programmatic focus (tabIndex -1),
  // no visible ring. Close restores focus to whoever had it (query iteration:
  // Enter → explore → Esc → keep typing), if it still exists.
  useEffect(() => {
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ovlRef.current?.focus({ preventScroll: true });
    return () => {
      // restore ONLY if focus is still ours (in the overlay, or fell to
      // body) — a light-dismiss click may have already placed focus where
      // the user aimed (e.g. the search input above the card), and
      // stealing it back would fight their click (2026-08-21)
      const active = document.activeElement;
      const stillOurs =
        active === null ||
        active === document.body ||
        (ovlRef.current?.contains(active) ?? false);
      if (stillOurs && prev && prev !== document.body && prev.isConnected) {
        prev.focus({ preventScroll: true });
      }
    };
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const ovl = ovlRef.current;
    const inner = innerRef.current;
    if (!stage || !ovl || !inner) return;
    // a tall card may borrow the headroom above the field (the search band) —
    // the takeover is an overlay, not a prisoner of the field's frame
    const HEADROOM = 132;
    // layout() reads FRESH stage dimensions every call (2026-08-21 —
    // resize-survivable: the mount-time snapshot forced the old handler to
    // close the card on any resize). anchorY stays the mount-time anchor;
    // the finalTop clamp re-runs against the new stage, so the card holds
    // its place and stays inside the frame.
    const layout = () => {
      const stageH = stage.clientHeight;
      const stageW = stage.clientWidth;
      const w = Math.min(960, stageW - 32);
      ovl.style.left = (stageW - w) / 2 + 'px';
      ovl.style.width = w + 'px';
      const H = Math.max(ROW_H, Math.min(stageH + HEADROOM - 24, inner.scrollHeight));
      geomRef.current = {
        H,
        startTop: anchorY - ROW_H / 2,
        finalTop: Math.max(12 - HEADROOM, Math.min(stageH - 12 - H, anchorY - H / 2)),
        stageH,
      };
    };
    const solve = layout;
    solve();
    const apply = (e: number) => {
      const g = geomRef.current;
      ovl.style.top = (g.startTop + (g.finalTop - g.startTop) * e).toFixed(1) + 'px';
      ovl.style.height = (ROW_H + (g.H - ROW_H) * e).toFixed(1) + 'px';
      inner.style.opacity = (0.25 + 0.75 * e).toFixed(2);
    };
    // the card's data loads async (mapping → strip + episode list), so the
    // measured height GROWS after mount — re-solve and follow, or the first
    // open clips to the placeholder card (the "tiny card" bug, 2026-08-20)
    const ro = new ResizeObserver(() => {
      const prev = geomRef.current.H;
      solve();
      if (Math.abs(geomRef.current.H - prev) < 4) return;
      if (openedRef.current) {
        if (reducedMotion) apply(1);
        else animate(0, 1, { duration: 0.18, ease: 'easeOut', onUpdate: () => apply(1) });
      }
      // mid-grow: the running tween's next frame picks up the new geometry
    });
    ro.observe(inner);
    // window resize: re-solve against the fresh stage and snap the OPEN
    // card to its new geometry (mid-grow, the running tween's next frame
    // picks it up). The card stays open — resizes never dismiss it.
    const onWinResize = () => {
      layout();
      if (openedRef.current) apply(1);
    };
    window.addEventListener('resize', onWinResize);
    if (reducedMotion) {
      apply(1);
      inner.classList.add('card-in');
      openedRef.current = true;
      onOpened();
      return () => {
        ro.disconnect();
        window.removeEventListener('resize', onWinResize);
      };
    }
    apply(0);
    // the print entrance (instrument_v1) starts its stepped line delays now —
    // they land mid-grow (see .card-print in index.css)
    requestAnimationFrame(() => inner.classList.add('card-in'));
    const c = animate(0, 1, {
      duration: OPEN_MS / 1000,
      ease: 'easeOut',
      onUpdate: apply,
      onComplete: () => {
        openedRef.current = true;
        onOpened();
      },
    });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onWinResize);
      c.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!closing) return;
    const ovl = ovlRef.current;
    const inner = innerRef.current;
    if (!ovl || !inner || reducedMotion) {
      onClosed();
      return;
    }
    const { H, startTop, finalTop } = geomRef.current;
    const apply = (e: number) => {
      ovl.style.top = (finalTop + (startTop - finalTop) * e).toFixed(1) + 'px';
      ovl.style.height = (H + (ROW_H - H) * e).toFixed(1) + 'px';
      inner.style.opacity = (1 - 0.75 * e).toFixed(2);
    };
    const c = animate(0, 1, {
      duration: CLOSE_MS / 1000,
      ease: 'easeOut',
      onUpdate: apply,
      onComplete: onClosed,
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  // FOCUS TRAP (2026-08-21, completes the focus-management item): Tab and
  // Shift+Tab cycle within the card — the WAI-ARIA dialog pattern. The
  // background field is inert (host-side), but the page header above is
  // not; the trap keeps keyboard focus in the modal regardless.
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const ovl = ovlRef.current;
    if (!ovl) return;
    const els = Array.from(
      ovl.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null);
    if (els.length === 0) {
      e.preventDefault();
      return;
    }
    const first = els[0];
    const last = els[els.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || active === ovl) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last || active === ovl) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      ref={ovlRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${anime.title} — series map`}
      className="absolute z-20 overflow-hidden outline-hidden"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={trapTab}
    >
      <div ref={innerRef} className="card-print" style={{ opacity: 0.25 }}>
        <AnimeCard anime={anime} onClose={onRequestClose} />
      </div>
    </div>
  );
};
