// part: new — the field interface's view (docs/interfaces.md §5), composed of CatalogField, Kbd and ErrorState — was the homepage's body
import { Search } from 'lucide-react';
import { Kbd } from '@/components/Kbd';
import { ErrorState } from '@/components/ErrorState';
import { useOnline } from '@/hooks/useOnline';
import type { InterfaceProps } from '../registry';
import { CatalogField } from './CatalogField';

// ⌘K on mac, ctrl K elsewhere — display only; the handler accepts both
const IS_MAC = /mac/i.test(navigator.platform || navigator.userAgent);

// the underline's share of the title area — Sean's tuning walk 2026-08-21:
// full column → title area → 2/3 → 58% → 0.5. A ruling, not a suggestion.
const LINE_FRACTION = 0.5;

// The field: every series as a title row, grep to narrow, click to expand in
// place (docs/components/catalog-field.md). The search, the place and the keys
// (⌘K, the Esc ladder, ←/→ caret recall, Enter, ↑/↓) are the catalog
// browser's (docs/interfaces.md §3 and §4); the field draws its search line
// and hands the browser its moves through `view`.
const Field = ({ browser, view, loading, failed, retry }: InterfaceProps) => {
  // offline is its own state, and the catalog loads again by itself when the network returns (RM57 call 2)
  const online = useOnline(failed ? retry : undefined);
  const { input, setInput, searchRef, activateSearch, clearSearch, onSearchKeyDown, names, setNames, q, list, total } = browser;

  return (
    <>
      {/* lone search — 96px below the global header, 64px above the field
          (spacing ruling, 2026-08-19). Left-aligned with the series title
          column: same width formula as the field's column, plus the 2ch
          cursor gutter so the label sits flush with the title glyphs. */}
      {/* the count's line takes 24 px of the 64 below the search (8 + 16), so the field stands where it did */}
      <div className="container pb-10 pt-24 text-sm">
        {/* fontSize 18 = the field's TEXT_PX, so 52ch/2ch resolve identically
            to the title column's; the children size themselves in rem */}
        <div className="mx-auto w-[min(52ch,82%)] pl-[2ch]" style={{ fontSize: 18 }}>
          {/* THE UNDERLINE: one fixed dashed rule from the title-glyph
              start (the 2ch gutter, via the wrapper's padding), width =
              (title area) × LINE_FRACTION. Title area = the whole
              column since RM56 hung the status left of it. The
              width is a formula, so the line's geometry is
              state-invariant by construction; the keycap hint hangs right
              of the line's end (empty+inactive only), and the input
              flexes inside the line. */}
          {/* active state lives on the ICON, not the line (ruling 2026-08-19) */}
          {/* gutter magnifier (ruling 2026-08-21): hangs LEFT of the line,
              in the 2ch cursor gutter — the same column where the rows'
              `> ` caret renders. The gutter is the cursor zone in both
              registers: `>` lights primary at row focus, the magnifier
              lights primary at search focus. The input now starts flush
              with the line = flush with the title glyphs. */}
          <div className="group/search flex items-center">
            <span
              className="relative flex items-center border-b border-dashed border-border pb-1"
              style={{ width: `calc(100% * ${LINE_FRACTION})` }}
            >
              {/* the magnifier is a real control (2026-08-21): click =
                  activate search, same target as ⌘K. Hover steps muted →
                  foreground (the rail letters' pressable grammar); active
                  = primary, as ever. */}
              <button
                type="button"
                aria-label="activate search"
                onClick={activateSearch}
                className="absolute left-[-2ch] top-[calc(50%-2px)] -translate-y-1/2 cursor-pointer text-muted-foreground/60 transition-colors hover:text-foreground group-focus-within/search:text-primary"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              {/* keycap hint LEFT-ALIGNED on the bar (placement walk
                  2026-08-21: off-line right → on-line right → on-line
                  LEFT): the caps rest where the caret will land — trigger
                  and they vanish into the typing position. Same behavior:
                  empty+inactive only. Line width is a formula, so caps
                  mounting cannot move the rule. */}
              {!input && (
                <span
                  aria-hidden
                  onClick={activateSearch}
                  className="flex shrink-0 cursor-pointer select-none items-center gap-1 group-focus-within/search:hidden"
                >
                  {(IS_MAC ? ['⌘', 'K'] : ['ctrl', 'K']).map((key) => (
                    <Kbd key={key} glyph={key} />
                  ))}
                </span>
              )}
              <span className="relative flex flex-1 items-baseline">
                <input
                  id="search"
                  ref={searchRef}
                  aria-label="search series"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onSearchKeyDown}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full border-0 bg-transparent p-0 pr-[2ch] font-mono text-sm text-foreground caret-[currentColor] focus:outline-hidden pointer-coarse:text-base pointer-coarse:leading-5"
                />
                {input && (
                  <button
                    aria-label="clear search"
                    onClick={clearSearch}
                    className="absolute right-0 text-muted-foreground hover:text-primary"
                  >
                    x
                  </button>
                )}
              </span>
            </span>
            {/* the names switch (RM56, my ruling of 2026-12-10): English alone, or every name (the native title and
                the romaji as subtext, every name searched); kept in the browser; the browser owns it, the field
                draws it beside the search line, the rows' own size and quiet */}
            {/* beside the search line, a standard 24 px after it (my note, 2026-12-10: "not so far to the right") */}
            <div role="group" aria-label="names" className="ml-6 flex shrink-0 items-baseline gap-3 text-label">
              {(['english', 'all'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={names === v}
                  // a click leaves the focus where it was (my note, 2026-12-10: after a click, ↓ lit a ring on the
                  // button and Space would press it again); Tab still reaches it, and Enter and Space press it
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setNames(v)}
                  className="-my-3 cursor-pointer py-3 text-muted-foreground hover:text-foreground aria-pressed:text-primary"
                >
                  {v === 'english' ? 'english' : 'all names'}
                </button>
              ))}
            </div>
          </div>
          {/* the count (RM56, my pick of 2026-12-10): every series, or how many the search keeps; its line holds its
              height while the catalog loads, so nothing under it moves (F150) */}
          <div className="mt-2 h-4 text-label tabular-nums text-muted-foreground" aria-live="polite">
            {/* the number in the bright text, the words quiet (the round-2 page's look, my pick of 2026-12-10) */}
            {total > 0 && (
              <>
                <span className="text-foreground">{q ? list.length : total}</span>
                {q ? ` of ${total} series` : ' series'}
              </>
            )}
          </div>
        </div>
      </div>

      <main className="min-h-0 flex-1">
        {/* the field's chrome (watermark letter, A–Z rail) aligns to the same
            content frame as the Header — container, not viewport edges. Frame
            law = fill_offset (Sean's pick, Frame Size Lab): header + search
            spacing stay fixed, ALL remaining height goes to the field. The
            traveling focus law anchors the list to the frame's top edge, so
            there is no dead space regardless of frame height. */}
        <div className="container h-full">
          {failed ? (
            // P5 on the UI side: a failed fetch is a failure state, never an
            // empty catalog that reads as "no series".
            online ? (
              <ErrorState call="fetch_series" status="failed" line="the catalog didn't load" onRetry={retry} />
            ) : (
              <ErrorState call="fetch_series" status="offline" line="the catalog loads when you're back" onRetry={retry} />
            )
          ) : (
            // remounted when the names setting changes, so every row is styled afresh for it; the place is kept by
            // the browser's focused id
            <CatalogField key={names} ref={view} browser={browser} loading={loading} />
          )}
        </div>
      </main>
    </>
  );
};

export default Field;
