// Volume boundaries from Wikipedia chapter lists (data-pipeline.md §1, §12).
// Targets: every manga behind an anchored series (where volumes display).
// Boundaries are static once printed — this is a one-time ingest per manga,
// re-runnable safely (hash-gated staging, full-replace boundaries).
//   npx tsx --env-file=.env.ingest scripts/ingest/volumes-backfill.ts [mangaAnilistId ...]
//
// IDENTITY + NUMBERING-SPACE rules (2026-08-23 s2, the Slime/Dragon Ball
// lesson — ten manga carried boundaries from OTHER series' pages, Dragon
// Ball's came from the Z list in Viz's restarted numbering): the manga's own
// title leads the page search (the anime title is the fallback key); a manga
// whose page family no longer qualifies loses its stale rows (never kept on
// faith); for a FINISHED manga with a known total, rows past the total are
// TRIMMED (a shared page lists sequels — Cardcaptor + Clear Card, Rosario
// Season II) instead of poisoning the readout; audit-ui-truth's
// boundaries_wrong_page / boundaries_beyond_total classes verify outcome-side.

import { findChapterPages, fetchWikitext, parseVolumes, boundariesWithDrops, type WikiVolume } from './lib/wikipedia';
import { contentHash } from './lib/hash';
import { db, selectAll, startRun, finishRun, fileFlagOnce } from './lib/db';
import { toRuledChapter } from './lib/rulings/chapter-spaces';
import { isSourceClosed } from './lib/rulings/source-kinds';
import { trimBoundsToTotal } from './lib/volumes';
import { boundariesBesideHeld, closeLastWikiVolume, fileFlagByCondition } from './lib/anchors';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ONLY = new Set(process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number));

async function main() {
  const runId = await startRun('resolve');
  const counters = { fetched: 0, unchanged: 0, changed: 0, flagged: 0 };
  const actions: string[] = [];

  try {
    // manga targets: anchored series first (volumes actually render there).
    // chapter_anchors exceeds PostgREST's 1000-row cap — page it.
    const anchored = new Set<string>();
    for (const r of await selectAll<{ series_id: string }>('chapter_anchors', 'series_id')) anchored.add(r.series_id);
    const series = await selectAll<{
      id: string;
      title: string;
      anilist_id: number | null;
      manga_anilist_id: number | null;
      popularity: number | null;
      total_chapters: number | null;
      manga_status: string | null;
    }>('series', 'id, title, anilist_id, manga_anilist_id, popularity, total_chapters, manga_status', (q) =>
      q.not('manga_anilist_id', 'is', null).order('popularity', { ascending: false }),
    );
    const targets = new Map<number, { title: string; candidates: string[]; totalChapters: number | null; closed: boolean; seriesId: string }>();
    for (const s of series) {
      if (targets.has(s.manga_anilist_id!)) continue;
      // an explicit id list overrides the anchored-only default (healing a
      // manga whose anchors are still landing)
      if (ONLY.size ? !ONLY.has(s.manga_anilist_id!) : !anchored.has(s.id)) continue;
      // candidates: the manga's own title FIRST (Dragon Ball, not Dragon Ball
      // Z Kai), the anime series title as the fallback key
      const candidates = [s.title];
      if (s.anilist_id) {
        const { data: al } = await db.from('ingest_anilist_media').select('raw').eq('anilist_id', s.anilist_id).maybeSingle();
        const media = al?.raw as { relations?: { edges: { relationType: string; node: { id: number; title: { romaji: string | null } } }[] } } | undefined;
        const mangaNode = media?.relations?.edges.find(
          (e) => e.relationType === 'ADAPTATION' && e.node.id === s.manga_anilist_id,
        )?.node;
        if (mangaNode?.title.romaji) candidates.unshift(mangaNode.title.romaji);
      }
      targets.set(s.manga_anilist_id!, { title: s.title, candidates, totalChapters: s.total_chapters, closed: isSourceClosed(s.manga_status), seriesId: s.id }); // T32: finished or discontinued, the count final
    }
    console.log(`[wiki] ${targets.size} manga targets`);

    for (const [mangaId, t] of targets) {
      try {
        const pages = await findChapterPages(t.candidates);
        await sleep(1000);
        if (!pages.length) {
          // stale rows from an earlier, looser page match are wrong by
          // definition once no page qualifies — clear them (ratio fallback
          // is honest; a stranger's volumes are not)
          const { count: stale } = await db.from('volume_boundaries').select('*', { count: 'exact', head: true }).eq('manga_anilist_id', mangaId).eq('source', 'wikipedia');
          if (stale) {
            const { error } = await db.from('volume_boundaries').delete().eq('manga_anilist_id', mangaId).eq('source', 'wikipedia');
            if (error) throw new Error(error.message);
          }
          await fileFlagOnce(runId, `manga:${mangaId}`, 'wikipedia', 'match_ambiguous', {
            title: t.title,
            note: 'no "List of X chapters" page family found',
          });
          counters.flagged++;
          actions.push(`${t.title}: no chapter-list pages${stale ? ` — ${stale} stale wikipedia rows CLEARED` : ''}`);
          continue;
        }

        const allVolumes: WikiVolume[] = [];
        for (const page of pages) {
          const wikitext = await fetchWikitext(page);
          counters.fetched++;
          await sleep(1000);
          if (!wikitext) continue;
          const hash = contentHash(wikitext);
          const { data: staged } = await db
            .from('ingest_wikipedia_chapters')
            .select('content_hash')
            .eq('page_title', page)
            .maybeSingle();
          if (staged?.content_hash !== hash) {
            await db.from('ingest_wikipedia_chapters').upsert({
              page_title: page,
              manga_anilist_id: mangaId,
              raw_wikitext: wikitext,
              content_hash: hash,
              fetched_at: new Date().toISOString(),
              changed_at: new Date().toISOString(),
            });
            counters.changed++;
          } else {
            counters.unchanged++;
          }
          // a page whose parse repeats volume numbers or runs backwards is a
          // franchise/disambiguation page, not a chapter list ("List of
          // Dragon Ball chapters" vs the clean "... (series)" page) — merging
          // it poisons the family; skip it
          const parsed = parseVolumes(wikitext);
          const volNums = parsed.map((v) => v.volume);
          const consistent = new Set(volNums).size === volNums.length && parsed.every((v, i) => i === 0 || v.chapterStart > parsed[i - 1].chapterStart);
          if (!consistent) {
            actions.push(`${t.title}: page "${page}" parse inconsistent (repeated/backward volumes) — skipped`);
            continue;
          }
          allVolumes.push(...parsed);
        }

        // MONOTONIC-START GATE (Sean 2026-08-24): boundariesWithDrops discards
        // parsed volumes whose chapter_start does not exceed the previous
        // one's — each such row would otherwise be written with an impossible
        // end (derived as next-start − 1) and mis-label every later chapter's
        // volume. Dropped volumes are flagged: the table ships self-consistent
        // but thinner, and research can restore the true starts.
        const parsedBounds = boundariesWithDrops(allVolumes);
        if (parsedBounds.dropped.length) {
          await fileFlagOnce(runId, `manga:${mangaId}`, 'wikipedia', 'parse_integrity', {
            title: t.title,
            pages,
            kind_of_note: 'boundary_parse_artifact',
            dropped: parsedBounds.dropped.slice(0, 20),
            note: `${parsedBounds.dropped.length} volume row(s) had a chapter_start that does not exceed the previous volume's — parse artifacts, dropped rather than written as impossible rows`,
          });
          counters.flagged++;
          actions.push(`${t.title}: ${parsedBounds.dropped.length} non-increasing volume start(s) dropped — flagged`);
        }
        let bounds = parsedBounds.boundaries.filter((b) => b.chapterStart < 5000);
        // a closed manga (finished or discontinued, T32) with a known total: rows past the total belong to a
        // sequel/other series sharing the page — trim, clamp the last end (lib/volumes.ts#trimBoundsToTotal)
        const cut = trimBoundsToTotal(bounds, t.totalChapters, t.closed);
        const trimmed = cut.trimmed;
        bounds = cut.bounds;
        if (bounds.length < 2) {
          await fileFlagOnce(runId, `manga:${mangaId}`, 'wikipedia', 'parse_integrity', {
            title: t.title,
            pages,
            volumesParsed: bounds.length,
          });
          counters.flagged++;
          actions.push(`${t.title}: only ${bounds.length} volumes parsed — flagged`);
          continue;
        }
        // sanity: known chapter totals should land inside the boundary span
        const lastStart = bounds[bounds.length - 1].chapterStart;
        if (t.totalChapters && lastStart > t.totalChapters + 50) {
          await fileFlagOnce(runId, `manga:${mangaId}`, 'wikipedia', 'count_mismatch', {
            title: t.title,
            lastVolumeStart: lastStart,
            knownTotalChapters: t.totalChapters,
          });
          counters.flagged++;
          actions.push(`${t.title}: boundaries exceed known totals — flagged`);
          continue;
        }

        // research-tier rows for LATER volumes (Dragon Ball's Z volumes 17-42,
        // which Wikipedia only lists in Viz's restarted numbering) close the
        // last wiki volume at their first chapter − 1 — an open-ended wiki
        // row would otherwise swallow every later chapter in chToVol
        // the rows of other sources (research, the AFG continua: RM58 fix 2) are never this script's to delete
        const laterRows = await selectAll<{ volume: number; chapter_start: number; chapter_end: number | null; source: string }>('volume_boundaries', 'volume, chapter_start, chapter_end, source', (q) => q.eq('manga_anilist_id', mangaId).neq('source', 'wikipedia'));
        const lastWiki = bounds[bounds.length - 1];
        // only an open end is closed by a later row; a stated end is never rewritten, and a later row that starts inside
        // the last Wikipedia volume closes nothing and is flagged with the disagreements below (RM58 round 3, item 5)
        const closed = closeLastWikiVolume(lastWiki, laterRows);
        lastWiki.chapterEnd = closed.chapterEnd;
        {
          const { error } = await db.from('volume_boundaries').delete().eq('manga_anilist_id', mangaId).eq('source', 'wikipedia');
          if (error) throw new Error(error.message);
        }
        // N35 sourceShifts (2026-09-02): en-WP's list numbering converted into the ruled (printed) space before the rows land
        const parsedRows = bounds.map((b) => ({
          manga_anilist_id: mangaId,
          volume: b.volume,
          chapter_start: toRuledChapter(t.seriesId, 'wikipedia', b.chapterStart, 'start') ?? b.chapterStart,
          chapter_end: toRuledChapter(t.seriesId, 'wikipedia', b.chapterEnd) ?? b.chapterEnd,
          source: 'wikipedia',
          source_page: pages[0],
        }));
        // a volume another source holds keeps that row; a disagreeing Wikipedia row is flagged, never written over it
        const { insert: rows, disagree } = boundariesBesideHeld(parsedRows, laterRows);
        if (disagree.length || closed.conflicts.length) {
          // keyed by its own condition (fileFlagByCondition): the open volumes-staleness flag on the same key and kind
          // (lib/anchors.ts syncAnchors) can no longer hide it
          await fileFlagByCondition(runId, `manga:${mangaId}`, 'wikipedia', 'count_mismatch', {
            condition: 'boundary_disagrees',
            title: t.title,
            disagree: disagree.map((d) => ({ volume: d.wiki.volume, wikipedia: { chapter_start: d.wiki.chapter_start, chapter_end: d.wiki.chapter_end }, [d.held.source]: { chapter_start: d.held.chapter_start, chapter_end: d.held.chapter_end } })),
            inverted: closed.conflicts.map((r) => ({ volume: r.volume, [r.source]: { chapter_start: r.chapter_start, chapter_end: r.chapter_end }, wikipediaLastVolume: { volume: lastWiki.volume, chapter_start: lastWiki.chapterStart } })),
            note: 'Wikipedia volume boundaries disagree with a boundary of another source (the same volume, or a later volume starting inside Wikipedia\'s last) — that row kept, verify which edition',
          });
          counters.flagged++;
        }
        for (let i = 0; i < rows.length; i += 500) {
          const { error } = await db.from('volume_boundaries').insert(rows.slice(i, i + 500));
          if (error) throw new Error(error.message);
        }
        actions.push(`${t.title}: ${bounds.length} volumes (${pages.length} pages: ${pages[0]})${trimmed ? ` — ${trimmed} volume(s) past the ${t.totalChapters}-chapter total trimmed` : ''}`);
      } catch (err) {
        actions.push(`${t.title}: ERROR ${String(err).slice(0, 120)}`);
      }
    }

    await finishRun(runId, 'ok', counters, 'wikipedia volume boundaries');
    console.log('\n=== VOLUMES BACKFILL COMPLETE ===');
    for (const a of actions) console.log('  -', a);
    const { count } = await db.from('volume_boundaries').select('*', { count: 'exact', head: true });
    console.log(`total boundary rows: ${count}`);
  } catch (err) {
    await finishRun(runId, 'error', counters, String(err));
    throw err;
  }
}
main().then(() => process.exit(0));
