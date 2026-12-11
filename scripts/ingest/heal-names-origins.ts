// Re-derive series.title_romanized, origin_country and source_origin_country from staging, and short_names from the
// row's synonyms (RM60), through
// lib/names.ts#namesAndOrigins (RM59, my yes of 2026-12-10). Standard HEAL roster entry, like heal-source-kinds: the
// derivation is the mechanism, so this healer IS the fill of the three new fields and the standing assertion (the
// resolvers write the same function at every refresh; the audit's names_origins_drift lists a row that differs).
// Reads no source: the AniList media the import already staged. Idempotent.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-names-origins.ts [--dry-run]

import { db, finishRun, selectAll, startRun } from './lib/db';
import type { AniListMedia } from './lib/anilist';
import { namesAndOrigins, shortNamesOf, type NamesAndOrigins } from './lib/names';

const DRY = process.argv.includes('--dry-run');
const FIELDS = ['title_romanized', 'origin_country', 'source_origin_country'] as const;

async function main() {
  const series = await selectAll<{ id: string; anilist_id: number | null; manga_anilist_id: number | null; synonyms: string[] | null; short_names: string[] } & NamesAndOrigins>(
    'series',
    `id, anilist_id, manga_anilist_id, synonyms, short_names, ${FIELDS.join(', ')}`,
  );
  const ids = series.map((s) => s.anilist_id).filter((n): n is number => n != null);
  const staged = await selectAll<{ anilist_id: number; raw: AniListMedia }>('ingest_anilist_media', 'anilist_id, raw', (q) => q.in('anilist_id', ids));
  const rawBy = new Map(staged.map((r) => [r.anilist_id, r.raw]));
  const runId = DRY ? 0 : await startRun('resolve');
  let changed = 0, unstaged = 0;
  const sourceCountries = new Map<string, number>();
  for (const s of series) {
    const media = s.anilist_id != null ? rawBy.get(s.anilist_id) : undefined;
    if (!media) { unstaged++; console.log(`  ${s.id}: AniList media not staged — left as it is`); continue; }
    // RM60: the short names from the row's own synonyms (the writers store both from the same list)
    const want = { ...namesAndOrigins(media, s.manga_anilist_id), short_names: shortNamesOf(s.synonyms) };
    sourceCountries.set(String(want.source_origin_country), (sourceCountries.get(String(want.source_origin_country)) ?? 0) + 1);
    const diff: string[] = FIELDS.filter((f) => (s[f] ?? null) !== want[f]);
    if ((s.short_names ?? []).join('|') !== want.short_names.join('|')) diff.push('short_names');
    if (!diff.length) continue;
    changed++;
    if (changed <= 12) console.log(`  ${s.id}: ${diff.map((f) => `${f} ${String(s[f as keyof typeof s])} → ${String(want[f as keyof typeof want])}`).join(' · ')}`);
    if (!DRY) {
      const { error } = await db.from('series').update(want).eq('id', s.id);
      if (error) throw new Error(`${s.id}: ${error.message}`);
    }
  }
  console.log(`[heal-names-origins] ${series.length} series: ${changed} changed, ${unstaged} unstaged; source countries ${[...sourceCountries].map(([k, n]) => `${k}=${n}`).join(' ')}${DRY ? ' — DRY RUN' : ''}`);
  if (!DRY) await finishRun(runId, 'ok', { fetched: series.length, unchanged: series.length - changed, changed, flagged: 0 }, `heal-names-origins: ${changed} changed, ${unstaged} unstaged`);
}
main().then(() => process.exit(0));
