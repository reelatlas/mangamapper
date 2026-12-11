import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useParams, Link } from 'react-router-dom';
import { EpisodeType } from '@/types/anime';
import { cn } from '@/lib/utils';
import { PULSE_COLOR } from '@/lib/jump';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { MangaMappingDisplay } from '@/components/MangaMappingDisplay';
import { TypeBadge } from '@/components/TypeBadge';
import { StatusChip } from '@/components/StatusChip';
import { CollectionSection } from '@/components/CollectionSection';
import { EpisodeJump } from '@/components/EpisodeJump';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCatalogSeries, useCatalogMapping } from '@/hooks/useCatalog';
import { MappingStrip } from '@/components/MappingStrip';
import { FetchError } from '@/components/FetchError';
import { motion } from 'motion/react';
import { Play, ArrowLeft, SkipForward } from 'lucide-react';
import { BookOpenIcon as BookOpen } from '@/components/icons';

const AnimeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const seriesQuery = useCatalogSeries(id);
  const { data: anime, isLoading } = seriesQuery;
  const mappingQuery = useCatalogMapping(id);
  const { data: mapping } = mappingQuery;
  const [showAll, setShowAll] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<EpisodeType>>(new Set(['canon', 'mixed', 'filler']));

  const toggleFilter = useCallback((type: EpisodeType) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }, []);

  // ── the episode jump: make the row visible, scroll to it, flash it ────────
  const listRef = useRef<HTMLDivElement>(null);
  const [jump, setJump] = useState<{ ep: number; n: number } | null>(null);
  const episodeByNumber = useMemo(
    () => new Map((anime?.episodes ?? []).map((ep) => [ep.number, ep])),
    [anime],
  );
  const typeOf = useCallback((ep: number) => episodeByNumber.get(ep)?.type ?? null, [episodeByNumber]);
  const jumpTo = useCallback(
    (ep: number) => {
      const episode = episodeByNumber.get(ep);
      // a row with no data yet renders only in the full run (`// data_pending`);
      // a row whose type the legend has hidden is shown again — the jump names
      // a row, so the row must be there to land on
      if (!episode) setShowAll(true);
      else if (!activeFilters.has(episode.type)) toggleFilter(episode.type);
      setJump((prev) => ({ ep, n: (prev?.n ?? 0) + 1 }));
    },
    [episodeByNumber, activeFilters, toggleFilter],
  );
  useEffect(() => {
    if (!jump) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-ep="${jump.ep}"]`);
    // a list opening on a row centers it (kit:F114); smooth unless the
    // reader asked for reduced motion
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }, [jump]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background font-mono">
        <Header />
        <main className="container py-16">
          <div className="flex items-center gap-2 py-16 justify-center border border-dashed text-sm">
            <motion.span
              className="text-muted-foreground"
              initial={{ opacity: 0.35 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
            >
              {'>'} fetch_series({id}) ...
            </motion.span>
          </div>
        </main>
      </div>
    );
  }

  // A fetch that failed is not "not found": say so, and offer the retry.
  if (seriesQuery.isError) {
    return (
      <div className="min-h-screen bg-background font-mono">
        <Header />
        <main className="container py-16">
          <FetchError code="fetch_failed" detail={`fetch_series(${id}) did not return`} onRetry={() => void seriesQuery.refetch()} />
        </main>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-background font-mono">
        <Header />
        <main className="container py-16 text-center">
          <div className="border border-dashed p-8 max-w-md mx-auto">
            <p className="text-destructive text-sm mb-4">
              <span className="text-syntax-key">error</span>
              <span className="text-muted-foreground">: </span>
              <span className="text-syntax-string">anime_not_found</span>
            </p>
            <Button asChild className="border-dashed text-xs">
              <Link to="/" className="flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" /> back_to_home
              </Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // Full-run counts from the mapping summary; fall back to the loaded
  // episode sample while the mapping is in flight.
  const canonCount = mapping?.canonCount ?? anime.episodes.filter(ep => ep.type === 'canon').length;
  const mixedCount = mapping?.mixedCount ?? anime.episodes.filter(ep => ep.type === 'mixed').length;
  const fillerCount = mapping?.fillerCount ?? anime.episodes.filter(ep => ep.type === 'filler').length;

  // Every list row stands in a frame that carries its number (the jump's
  // target) and, after a jump, the flash in the row's own type color (DS16).
  const listRow = (ep: number, type: EpisodeType | null, content: ReactNode) => {
    const pulsing = jump !== null && jump.ep === ep;
    return (
      <div
        key={pulsing ? `${ep}-p${jump.n}` : ep}
        data-ep={ep}
        className={cn('relative overflow-hidden rounded-lg', pulsing && 'animate-row-pulse')}
        style={pulsing && type ? ({ '--pulse-color': PULSE_COLOR[type] } as CSSProperties) : undefined}
      >
        {content}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background font-mono">
      <Header />
      
      <main className="container py-8">
        {mappingQuery.isError && (
          // The series loaded but its mapping did not: the page stays usable
          // (counts fall back to the episode sample) and the gap is named.
          <div className="mb-8">
            <FetchError code="mapping_unavailable" onRetry={() => void mappingQuery.refetch()} />
          </div>
        )}
        {/* Hero section */}
        <div className="flex flex-col lg:flex-row gap-6 mb-10">
          {/* Cover image */}
          <div className="w-full lg:w-64 shrink-0">
            <Card className="border-dashed overflow-hidden">
              <div className="terminal-header">
                <span className="text-muted-foreground">cover</span>
              </div>
              <div className="relative aspect-3/4">
                <img
                  src={anime.coverImage}
                  alt={anime.title}
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-linear-to-t from-background/80 via-transparent to-transparent" />
                {/* StatusChip is THE airing-status render (drift fix
                    2026-08-21) — the wrapper pill only grounds it on art */}
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="border px-2 py-1 bg-background/80 rounded-full">
                    <StatusChip status={anime.status} />
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Info */}
          <div className="flex-1 flex flex-col gap-4">
            <Card className="border-dashed flex-1 flex flex-col">
              <div className="terminal-header">
                <span className="text-muted-foreground">series_data</span>
              </div>
              <CardContent className="p-4 space-y-3 text-sm flex-1">
                <div>
                  <span className="text-syntax-key">title</span>
                  <span className="text-muted-foreground">: </span>
                  <span className="text-syntax-string text-lg">{anime.title}</span>
                </div>
                <div>
                  <span className="text-syntax-key">title_jp</span>
                  <span className="text-muted-foreground">: </span>
                  <span className="text-syntax-string">{anime.japaneseTitle}</span>
                </div>
                <div>
                  <span className="text-syntax-key">genres</span>
                  <span className="text-muted-foreground">: </span>
                  {anime.genres.map((genre, i) => (
                    <span key={genre}>
                      <span className="text-syntax-number">{genre.toLowerCase()}</span>
                      {i < anime.genres.length - 1 && <span className="text-muted-foreground">, </span>}
                    </span>
                  ))}
                </div>
                <div className="pt-2 border-t border-dashed">
                  <span className="text-syntax-key">synopsis</span>
                  <span className="text-muted-foreground">: </span>
                  <p className="text-muted-foreground text-xs mt-1 leading-relaxed">
                    {anime.synopsis}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="border-dashed">
                <CardContent className="p-3 text-center">
                  <Play className="w-4 h-4 mx-auto mb-1 text-syntax-number" />
                  <div className="text-xl font-bold text-syntax-number">{anime.currentEpisode}</div>
                  <div className="text-[10px] text-muted-foreground">episodes</div>
                </CardContent>
              </Card>
              {/* type-encoded stats wear the syntax_v1 TYPE tokens (drift
                  fix 2026-08-21 — accent/destructive/syntax-keyword were the
                  pre-syntax_v1 colors; episode-type encodings use ONLY
                  --type-*) */}
              <Card className="border-dashed">
                <CardContent className="p-3 text-center">
                  <BookOpen className="w-4 h-4 mx-auto mb-1 text-type-canon" />
                  <div className="text-xl font-bold text-type-canon">{canonCount}</div>
                  <div className="text-[10px] text-muted-foreground">canon</div>
                </CardContent>
              </Card>
              <Card className="border-dashed">
                <CardContent className="p-3 text-center">
                  <SkipForward className="w-4 h-4 mx-auto mb-1 text-type-filler" />
                  <div className="text-xl font-bold text-type-filler">{fillerCount}</div>
                  <div className="text-[10px] text-muted-foreground">filler</div>
                </CardContent>
              </Card>
            </div>

            {/* Full-run density strip */}
            {mapping && (
              <Card className="border-dashed">
                <div className="terminal-header flex items-center justify-between">
                  <span className="text-muted-foreground">episode_density</span>
                  {/* colon-tight key:value + type tokens (drift fix — the
                      ep_1 underscore style and pre-syntax_v1 hues retired) */}
                  <span className="text-muted-foreground tabular-nums">
                    ep:1-{mapping.airedEpisodes}
                    {mapping.hasSource && (
                      <> · <span className="text-type-filler">filler</span>:{mapping.fillerPercent}%</>
                    )}
                    {mapping.mangaAheadChapters != null && (
                      <> · <span className="text-type-manga">{(mapping.tailBadge ?? 'source only').replace(' ', '_')}</span>:+{mapping.mangaAheadChapters}ch</>
                    )}
                  </span>
                </div>
                <CardContent className="p-4">
                  <MappingStrip
                    spans={mapping.spans}
                    airedEpisodes={mapping.airedEpisodes}
                    mangaAheadUnits={mapping.mangaAheadUnits}
                      tailBadge={mapping.tailBadge}
                    mangaAheadChapters={mapping.mangaAheadChapters}
                    className="h-2.5"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Collection section */}
        <div className="mb-6">
          <CollectionSection anime={anime} />
        </div>

        {/* Episodes list */}
        <Card className="border-dashed">
          <div className="terminal-header">
            <span className="text-muted-foreground">episode_list</span>
          </div>
          <div className="px-4 pt-3 pb-0 flex items-end justify-between flex-wrap gap-2">
            <div className="flex items-center flex-wrap gap-x-6 gap-y-2">
              <div
                className="group cursor-pointer flex items-center gap-1 text-xs text-muted-foreground"
                onClick={() => setShowAll(!showAll)}
              >
                <span className="text-syntax-key">{'//'}</span>
                {' '}show {'>'} {showAll ? anime.currentEpisode : anime.episodes.length} of {anime.currentEpisode}
                <span className="opacity-0 group-hover:opacity-100 ml-2 text-syntax-key transition-opacity">
                  {'>'} {showAll ? 'show_episodes(less)' : 'show_episodes(all)'}
                </span>
              </div>
              {anime.currentEpisode > 0 && (
                <EpisodeJump max={anime.currentEpisode} typeOf={typeOf} onJump={jumpTo} />
              )}
            </div>
            {/* legend = TypeBadges with counts inside, click-to-hide (the
                card's legend grammar; EpisodeBadge + "= explainer" text
                retired 2026-08-21). A badge with no data doesn't render. */}
            <div className="flex flex-wrap items-center gap-2">
              {canonCount > 0 && (
                <TypeBadge
                  type="canon"
                  count={canonCount}
                  onClick={() => toggleFilter('canon')}
                  pressed={activeFilters.has('canon')}
                  dimmed={!activeFilters.has('canon')}
                />
              )}
              {mixedCount > 0 && (
                <TypeBadge
                  type="mixed"
                  count={mixedCount}
                  onClick={() => toggleFilter('mixed')}
                  pressed={activeFilters.has('mixed')}
                  dimmed={!activeFilters.has('mixed')}
                />
              )}
              {fillerCount > 0 && (
                <TypeBadge
                  type="filler"
                  count={fillerCount}
                  onClick={() => toggleFilter('filler')}
                  pressed={activeFilters.has('filler')}
                  dimmed={!activeFilters.has('filler')}
                />
              )}
            </div>
          </div>
          <CardContent className="p-4">
            <ScrollArea className={showAll ? 'max-h-[500px]' : ''}>
              <div ref={listRef} className="space-y-2">
                {showAll
                  ? Array.from({ length: anime.currentEpisode }, (_, i) => {
                      const epNum = i + 1;
                      const episode = anime.episodes.find(ep => ep.number === epNum);
                      if (episode) {
                        if (!activeFilters.has(episode.type)) return null;
                        return listRow(
                          epNum,
                          episode.type,
                          <MangaMappingDisplay episode={episode} showEpisodeNumber={true} />,
                        );
                      }
                      return listRow(
                        epNum,
                        null,
                        <div className="flex items-center gap-3 p-2.5 bg-muted/30 border border-dashed font-mono text-sm rounded-lg text-muted-foreground">
                          <span className="text-syntax-number shrink-0">#{epNum}</span>
                          <span className="text-xs">// data_pending</span>
                        </div>,
                      );
                    })
                  : anime.episodes
                      .filter(ep => activeFilters.has(ep.type))
                      .map((episode) =>
                        listRow(
                          episode.number,
                          episode.type,
                          <MangaMappingDisplay episode={episode} showEpisodeNumber={true} />,
                        ),
                      )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
};

export default AnimeDetail;
