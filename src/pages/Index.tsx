// part: new — page, composed of Header, CatalogField and Kbd
import { useRef } from 'react';
import { Search } from 'lucide-react';
import { Header } from '@/components/Header';
import { Kbd } from '@/components/Kbd';
import { FetchError } from '@/components/FetchError';
import { CatalogField, META_RESERVE } from '@/components/CatalogField';
import { useCatalogList } from '@/hooks/useCatalog';
import { useCatalogBrowser, type CatalogView } from '@/hooks/useCatalogBrowser';

// ⌘K on mac, ctrl K elsewhere — display only; the handler accepts both
const IS_MAC = /mac/i.test(navigator.platform || navigator.userAgent);

// the underline's share of the title area — Sean's tuning walk 2026-08-21:
// full column → title area → 2/3 → 58% → 0.5. A ruling, not a suggestion.
const LINE_FRACTION = 0.5;

// The homepage IS the catalog field: every series as a title row, grep to
// narrow, click to expand in place (docs/components/catalog-field.md).
const Index = () => {
  // whole catalog, sorted A–Z by the browser — grep narrows client-side while
  // the catalog is mock-scale (see contract §3 for the AniList swap)
  const listQuery = useCatalogList({ status: 'all', limit: 500, sortBy: 'popularity' });
  // the search, the place and the keys (⌘K, the Esc ladder, ←/→ caret recall,
  // Enter, ↑/↓) are the catalog browser's (docs/interfaces.md §3 and §4); the
  // field hands it its moves through `view`
  const view = useRef<CatalogView>(null);
  const browser = useCatalogBrowser({ series: listQuery.data, view });
  const { input, setInput, searchRef, activateSearch, clearSearch, onSearchKeyDown } = browser;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background font-mono">
      <Header />

      {/* lone search — 96px below the global header, 64px above the field
          (spacing ruling, 2026-08-19). Left-aligned with the series title
          column: same width formula as the field's column, plus the 2ch
          cursor gutter so the label sits flush with the title glyphs. */}
      <div className="container pb-16 pt-24 text-sm">
        {/* fontSize 18 = the field's TEXT_PX, so 52ch/2ch resolve identically
            to the title column's; the children size themselves in rem */}
        <div className="mx-auto w-[min(52ch,82%)] pl-[2ch]" style={{ fontSize: 18 }}>
          {/* THE UNDERLINE: one fixed dashed rule from the title-glyph
              start (the 2ch gutter, via the wrapper's padding), width =
              (title area) × LINE_FRACTION. Title area = column minus
              META_RESERVE — the rows' status zone, imported from
              CatalogField so line and rows share ONE derivation. The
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
              style={{ width: `calc((100% - ${META_RESERVE}px) * ${LINE_FRACTION})` }}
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
          {listQuery.isError ? (
            // P5 on the UI side: a failed fetch is a failure state, never an
            // empty catalog that reads as "no series".
            <FetchError code="catalog_unavailable" onRetry={() => void listQuery.refetch()} />
          ) : (
            <CatalogField ref={view} browser={browser} loading={listQuery.isLoading} />
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
