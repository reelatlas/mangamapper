// C2 (amended 2026-09-07) — CURATED CONTINUES BY RULING: the continue is derived by the coverage walk (lib/coverage.ts);
// a curated continue exists only for a page-level fact the walk cannot see, and it is recorded HERE so the audit
// (continue_offwalk_curated) knows the disagreement is ruled, never stale. One entry per row; the apply writes the
// value through lib/continues.ts (writeCuratedContinue, or planContinueRulings / applyContinueRulings, which hold the
// row as read; C7) and this map is the ruling the census reads (P5). A row whose entry no longer matches the stored
// value is listed — re-rule or retire the entry (P24).
import { type RulingEntry } from './types';

export type CuratedContinueRuling = { episode: number; chapter: number; kind: 'hole' | 'open' | 'walk' | 'post_series' };

export const ENTRIES: RulingEntry<CuratedContinueRuling>[] = [
  {
    seriesId: 'eyeshield-21',
    ruleId: 'C2',
    value: { episode: 57, chapter: 115, kind: 'walk' },
    reason:
      "Batch 23 wave 1 (Sean 2026-09-07 with Cursor): with ep 55's START at 113 ch 112 is no longer a position on any row, and its two page-ranged listings (ep 55 pp.20-24, ep 57 pp.5-19) leave the walk reading 112 as open after ep 57; the verifier established ch 112 COMPLETE by pages (images 3-4 non-story). After ep 57 the reader opens at 115: 113-114 were eps 55-56, 115 is never adapted (its rooftop opening is a flashback in ep 58), ep 58 opens at 116.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['scripts/ingest/research/batch23/verify/w1-eyeshield.md', 'scripts/ingest/research/batch23/out/eyeshield-21-w1.json'],
  },
  {
    seriesId: 'naruto-shippuden',
    ruleId: 'C2',
    value: { episode: 154, chapter: 410, kind: 'walk' },
    reason:
      "Batch 26 wave 5 (my ruling of 2026-12-16, call 57): ch 409 is whole in ep 154, and ch 410 is not finished before ep 155: ep 142's '410-411' is the Taka half, and ep 155 holds 410's Naruto half (its sentence: the Taka halves were adapted in eps 142-143). After ep 154 the reader opens at 410. The walk says 416: it reads the worded spans of eps 142 and 143 as whole and steps over 410-415, a known gap left for RM78 step 4.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['scripts/ingest/research/batch26/rulings-w5-continues.ts', 'scripts/ingest/research/batch26/dry/apply-w5-continues-2026-12-16.txt'],
    retiresWhen: 'RETIRED 2026-12-21 (the deep consolidate, P24): its condition is met. RM78 step 4 reads the rows (changelog §12.205), the walk says 410 [walk] here, and the row was released to it on 2026-12-21 (stored 410 [walk], healer). The condition as written: RM78 step 4 reads the words after a span and the walk says 410 here, then the row is released to the walk and this entry retired',
  },
];

export const CURATED_CONTINUES: Record<string, Record<number, CuratedContinueRuling>> = {};
/** an entry whose retiring condition was met stays above as the record and leaves the lookup: the row is the walk's (P24) */
const live = (e: RulingEntry<CuratedContinueRuling>): boolean => !/^RETIRED\b/.test(e.retiresWhen ?? '');
for (const e of ENTRIES.filter(live)) (CURATED_CONTINUES[e.seriesId] ??= {})[e.value.episode] = e.value;

/** the ruled curated continue for a row, if any */
export const ruledContinue = (seriesId: string, episode: number): CuratedContinueRuling | undefined => CURATED_CONTINUES[seriesId]?.[episode];
