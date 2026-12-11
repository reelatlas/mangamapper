// part: extends Card — DS26, holds InlinePositionRow, MappingStrip and EpisodeList
import { useMemo, useState } from 'react';
import { AnimeSeries, EpisodeType } from '@/types/anime';
import { Card, CardContent } from '@/components/ui/card';
import { useCatalogMapping, useCatalogSeries } from '@/hooks/useCatalog';
import { usePositionLookup } from '@/hooks/usePositionLookup';
import { buildEpisodeList } from '@/lib/mapping';
import { MappingStrip } from './MappingStrip';
import { InlinePositionRow } from './InlinePositionRow';
import { EpisodeList } from './EpisodeList';
import { TypeBadge, type TypeBadgeKind } from './TypeBadge';
import { StatusChip } from './StatusChip';
import { subtextOf } from '@/hooks/useCatalogBrowser';
import { langOf, originLine } from '@/lib/origins';
import { MinimapToggle, useMinimapPref } from './MinimapToggle';

interface AnimeCardProps {
  anime: AnimeSeries;
  // takeover host wires the card's own close control (path bar x)
  onClose?: () => void;
}

// original run years for the identity line: "1997–1998", "1999", "2023–".
// Air dates are INCOMPLETE data (45+ series lack them on some rows — AFL
// omits dates on newer pages; AFG/canon-tier rows never had them): compute
// from the VALID dates only, and render nothing rather than NaN when none
// exist (Sean 2026-08-23). Full date completeness ships with the episode
// data initiative (§12.19d).
const airYears = (a: AnimeSeries): string | null => {
  const years = a.episodes
    .map((e) => new Date(e.airDate).getFullYear())
    .filter((y) => Number.isFinite(y));
  if (!years.length) return null;
  const first = years[0];
  if (a.status === 'airing') return `${first}–`;
  const last = years[years.length - 1];
  return first === last ? String(first) : `${first}–${last}`;
};

// entrance line index for the print choreography (see .card-print in index.css)
const line = (i: number) => ({ 'data-line': true, style: { '--line-i': i } as React.CSSProperties });

// Expanded variant — skin: instrument_v1 (Card Skin Lab a3222c3b, locked
// 2026-08-20). Solid border-strong (dashed = list vocabulary), path-bar
// window chrome, duotone cover with hover reveal, print entrance.
export const AnimeCard = ({ anime: listItem, onClose }: AnimeCardProps) => {
  // HYDRATION (Sean's Kenshin report, 2026-08-23): the prop is the SHALLOW
  // catalog-list item — episodes deliberately empty (list() stays light). The
  // expanded card must run on the FULL series (episode rows with titles +
  // anchor mangaMappings + volume boundaries) or every readout silently
  // degrades to the anchor-less linear estimate. getById hydrates on open;
  // until it lands, the shallow item renders identity fields only.
  const { data: hydrated } = useCatalogSeries(listItem.id);
  const anime = hydrated ?? listItem;
  const { data: mapping } = useCatalogMapping(anime.id);
  // Lookup state lives here so InlinePositionRow (inputs) and MappingStrip (needle +
  // click-to-set) operate as one instrument.
  const lookup = usePositionLookup(anime, mapping);

  const hasSource = mapping ? mapping.hasInstrument : anime.hasManga; // T25: the manga position needs an instrument
  // The ep field works for EVERY mapped series (incl. studio originals) —
  // inline field, strip clicks, and list rows are one instrument. The vol/ch
  // fields are editable only when manga values exist (the hook handles it).
  const lookupEnabled = !!mapping && mapping.airedEpisodes > 0;

  // full aired run as rows + collapsible sections (docs/components/episode-list.md)
  const episodeList = useMemo(
    () => (mapping && mapping.airedEpisodes > 0 ? buildEpisodeList(anime, mapping) : null),
    [anime, mapping],
  );

  // list selection follows the lookup; a source_only (hatch) position orients
  // the list at the nearest aired episode before it
  const selectedEp = useMemo(() => {
    const r = lookup.result;
    if (!r || !mapping) return null;
    if (r.state === 'run' && r.ep !== null && r.ep <= mapping.airedEpisodes) return r.ep;
    if (r.state === 'hatch') return mapping.airedEpisodes;
    return null;
  }, [lookup.result, mapping]);

  // visible slice of the list → the strip's minimap band (M1 fill-only)
  const [viewband, setViewband] = useState<{ start: number; end: number } | null>(null);
  // minimap visibility — user chrome preference, localStorage-shared across
  // cards (hook + control live in MinimapToggle.tsx)
  const [minimapOn, toggleMinimap] = useMinimapPref();

  // legend-as-filter, CLICK-TO-HIDE: everything is "selected" by default;
  // clicking a badge hides that type, clicking again restores it. Purely a
  // VIEW concern — the lookup instrument is never filtered.
  const [hiddenKinds, setHiddenKinds] = useState<ReadonlySet<TypeBadgeKind>>(new Set());
  const toggleFilter = (kind: TypeBadgeKind) =>
    setHiddenKinds((prev) => {
      const next = new Set(prev);
      if (next.has(kind)) next.delete(kind);
      else next.add(kind);
      return next;
    });
  const hiddenTypes = useMemo(() => {
    if (hiddenKinds.size === 0) return undefined;
    const hidden = new Set<EpisodeType | 'source_only'>();
    (['canon', 'mixed', 'filler'] as const).forEach((t) => {
      if (hiddenKinds.has(t)) hidden.add(t);
    });
    if (hiddenKinds.has('source_only')) hidden.add('source_only');
    return hidden;
  }, [hiddenKinds]);
  const visibleSections = useMemo(
    () =>
      episodeList
        ? hiddenTypes
          ? episodeList.sections.filter((s) => !hiddenTypes.has(s.type))
          : episodeList.sections
        : [],
    [episodeList, hiddenTypes],
  );
  const badgeState = (kind: TypeBadgeKind) => ({
    onClick: () => toggleFilter(kind),
    pressed: !hiddenKinds.has(kind), // visible = selected
    dimmed: hiddenKinds.has(kind),
  });

  const years = airYears(anime);

  return (
      <Card className="overflow-hidden border-border-strong">
        {/* path bar — window chrome: where you are + the kill switch. The
            command metaphor ("> open(...)") was rejected as stale once the
            card is running; a path stays true for the card's whole life. */}
        <div
          className="flex items-center justify-between border-b border-border-strong px-3 py-2 text-[11px] leading-none"
          {...line(0)}
        >
          <span className="text-muted-foreground">~/catalog/{anime.id}</span>
          {onClose && (
            <button
              aria-label="close"
              onClick={onClose}
              className="text-[13px] leading-none text-muted-foreground hover:text-primary"
            >
              x
            </button>
          )}
        </div>
        <CardContent className="p-0">

            {/* Readout — full width; card rhythm: per-seam tokens
                (region/tight), not a uniform gap */}
            <div className="p-4 flex flex-col font-mono min-w-0">
              {/* Identity BAND (stamp ruling, 2026-08-20): 2:3 poster stamp
                  left (shown as-is; duotone shelved), titles top-aligned
                  beside it, chip far right. Gap stamp→titles = the readout's
                  own padding (gap-4 = p-4). The instrument runs full-width
                  BELOW the band. */}
              <div className="flex items-start justify-between gap-4 min-w-0" {...line(1)}>
                <div className="flex min-w-0 items-start gap-4">
                  <div className="relative aspect-2/3 w-[104px] shrink-0 overflow-hidden border border-border-strong">
                    <img
                      src={anime.coverImage}
                      alt={anime.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    {/* 18px = the field's TEXT_PX (title seam ruling,
                        2026-08-21): the takeover morph keeps the title's
                        SIZE; the hue change stays semantic — cyan =
                        transient focus (field), green glow = string-value
                        content at rest (instrument_v1's one phosphor) */}
                    <div className="title-glow text-[18px] font-semibold text-syntax-string leading-tight wrap-break-word">
                      {anime.title}
                    </div>
                    {/* two lines under the title (my note, 2026-12-10): the names, then the years and the origin */}
                    {subtextOf(anime) && (
                      <div className="text-xs text-muted-foreground mt-0.5 wrap-break-word" lang={langOf(anime.originCountry)}>
                        {subtextOf(anime)}
                      </div>
                    )}
                    {(years || originLine(anime, mapping?.sourceType)) && (
                      <div className="text-xs text-muted-foreground mt-0.5 whitespace-nowrap">
                        {[years, originLine(anime, mapping?.sourceType)].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                </div>
                <StatusChip status={anime.status} className="mt-0.5 shrink-0" />
              </div>

              {/* THE position instrument — totals row and lookup merged: the
                  current numbers are the inputs, totals live after the /.
                  Spec: docs/components/position-row.md */}
              <div className="mt-loose" {...line(2)}>
                <InlinePositionRow anime={anime} mapping={mapping} lookup={lookup} hasSource={hasSource} />
              </div>

              {/* Whole-story density + episode list (C1 hierarchy: the badge
                  legend lives with the strip it describes; the list header is
                  purely functional; the episode total lives in anime totals) */}
              <div className="mt-tight">
                {mapping ? (
                  <>
                    <div {...line(3)}>
                    <MappingStrip
                      spans={mapping.spans}
                      airedEpisodes={mapping.airedEpisodes}
                      markerEpisode={lookup.markerUnit}
                      markerRest={lookup.markerRest}
                      mangaAheadUnits={mapping.mangaAheadUnits}
                      tailBadge={mapping.tailBadge}
                      mangaAheadChapters={mapping.mangaAheadChapters}
                      onUnitClick={lookupEnabled ? lookup.stripClick : undefined}
                      viewband={minimapOn ? viewband : null}
                      hiddenTypes={hiddenTypes}
                    />
                    </div>
                    {/* badge legend — below the strip, right-aligned (G4,
                        2026-08-19): graphic first, key tucked right. Badges
                        with no data don't render; each badge is a
                        click-to-hide filter toggle */}
                    {/* chips carry their own boxes — gap back down from the
                        naked-tag gap-5 (that air was doing the brackets' job) */}
                    <div className="mt-tight flex flex-wrap items-center justify-end gap-2" {...line(4)}>
                      {/* left slot: view chrome, not a data filter —
                          bare_miniature contract lives in MinimapToggle */}
                      <MinimapToggle on={minimapOn} onToggle={toggleMinimap} className="mr-auto" />
                      {/* legend renders purely by count — NO source-type
                          branching. The mock era's two branches each hid real
                          tags on real data (originals with filler — Super
                          Dragon Ball Heroes). Data decides, not class. The
                          tail badge is the source's own noun (T25). */}
                      {mapping.canonCount > 0 && (
                        <TypeBadge type="canon" count={mapping.canonCount} {...badgeState('canon')} />
                      )}
                      {mapping.mixedCount > 0 && (
                        <TypeBadge type="mixed" count={mapping.mixedCount} {...badgeState('mixed')} />
                      )}
                      {mapping.fillerCount > 0 && (
                        <TypeBadge
                          type="filler"
                          count={`${mapping.fillerCount} (${mapping.fillerPercent}%)`}
                          {...badgeState('filler')}
                        />
                      )}
                      {mapping.mangaAheadChapters != null && mapping.mangaAheadChapters > 0 && mapping.tailBadge && (
                        <TypeBadge
                          type="source_only"
                          label={mapping.tailBadge}
                          count={`+${mapping.mangaAheadChapters}ch`}
                          {...badgeState('source_only')}
                        />
                      )}
                    </div>
                    {/* legend → list spacing matches the card's region rhythm;
                        separation is spacing, not divider lines */}
                    {episodeList && (
                      <div className="mt-region" {...line(5)}>
                        <EpisodeList
                          rows={episodeList.rows}
                          sections={visibleSections}
                          entries={anime.watchOrderEntries ?? []}
                          selectedEp={selectedEp}
                          jumpSerial={lookup.jumpSerial}
                          restEp={lookup.restEp}
                          interactive={lookupEnabled}
                          onSelectEpisode={lookupEnabled ? lookup.selectEpisode : undefined}
                          onVisibleRangeChange={setViewband}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-1.5 w-full bg-muted" aria-hidden />
                )}
              </div>
            </div>
        </CardContent>
      </Card>
  );
};
