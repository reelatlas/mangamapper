// RM81 wave 1 (Sean, 2026-12-20, docs/FINDINGS.md ▸ Eleventh pass; the curation: research/rm81/CURATION.md ▸ Demon
// Slayer): the curated maps of Demon Slayer's package (P10), read by apply-demon-slayer-kimetsu-no-yaiba.ts. The
// verdict: out/demon-slayer-kimetsu-no-yaiba.json; the verifier's report: verify/demon-slayer-kimetsu-no-yaiba.md.
// - Ask 2 (ep 33, A3): END 69 -> 66, START 64, the sentence `64 (pp. 3-18), 65, 66` as the verdict's value_after; the
//   episode's list of rows with its sources, programming-cafe's dissent on START 64 said in that source's lineage (the
//   report: its ep 32 row is 62〜64 and its chapter table files 第64話 under 2-6 alone). The volume is never typed (V11):
//   the writer derives it from the boundary table, which holds only v18 (152-160), so it stays empty.
// - Ask 1 (ep 27, T26): the note's "(adapted properly in ep 28)" becomes ep 26's pp. 1-4, in the map's entry (edited in
//   place: lib/rulings/standing-annotations.ts, the same commit) and on the stored annotation (the corrections path).
// HELD, not in these maps (CURATION.md): ep 32's END 64 under A47 (eps 31 and 45 the same shape: a class, not three
// rows); ep 26's START 51 (contradicted by the wiki's own Chapter 51 infobox and by programming-cafe; a cluster with ep
// 25); the series' empty volume table (asks 3 and 4's volumes 11 and 15, ask 2's 8: a table, never typed values).
// Records only (the batch's close, lib/rulings/applied/rm81-w1.ts): asks 3 to 7, kept.
// WHERE THE WRITERS REFUSE what the curation asks (kept visible in the dry run, never worked around):
// - ep 33's START and sentence are stored NULL, and lib/anchor-research-write.ts matches no `old` to a stored NULL (its
//   header: "a stored NULL START or END cannot be filled through this writer as a change"), so both are refused; the
//   `old` below is '' for that reason, and the dry run names the refusal. END 69 -> 66 plans alone, and the package
//   offers no apply line while the two stand refused.
// - ep 27's annotation is a ruling-origin row (the report), which planAnnotationCorrections refuses: it changes in its
//   map entry, which this commit edits, and the heal's assert-overrides writes it.
import type { ResearchChange } from '../../lib/anchor-research-write';
import type { AnnotationCorrection } from '../../lib/annotation-research-write';
import type { StoredEpisodeChapterRow } from '../../lib/episode-chapters';

export const S = 'demon-slayer-kimetsu-no-yaiba';
export const VERDICT = 'scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba.json';
export const REPORT = 'scripts/ingest/research/rm81/verify/demon-slayer-kimetsu-no-yaiba.md';
const CALL = 'RM81 wave 1, my call of 2026-12-20';
/** a stored NULL as the verdict read it: the writer matches no `old` to it (above) */
export const STORED_NULL = '';

export const CHANGES: ResearchChange[] = [
  { series_id: S, episode: 33, field: 'end_chapter', old: '69', new: '66', why: `${CALL}, ask 2: ep 33 ends on ch 66 (the fan wiki's Episode 33 field and Mugen Train arc page; programming-cafe's 65〜66 and its arc line 7巻(54話)～8巻(66話); the episode's captions close on ch 66's last scene); chs 67-69 are ep 34's` },
  { series_id: S, episode: 33, field: 'start_chapter', old: STORED_NULL, new: '64', why: `${CALL}, ask 2: ep 33 opens in ch 64 at p. 3 (the fan wiki's field; the captions at 02:12 to 05:53 match the wiki's Chapter 64 summary); programming-cafe dissents (it files 64 under ep 32)` },
  { series_id: S, episode: 33, field: 'chapters_adapted', old: STORED_NULL, new: '64 (pp. 3-18), 65, 66', why: `${CALL}, ask 2: the fan wiki's Episode 33 field, page split as it gives it` },
];

/** ask 1: the stored annotation's words, through the corrections path (refused on a ruling-origin row: above) */
export const ANNOTATIONS: AnnotationCorrection[] = [
  { series_id: S, episode: 27, kind: 'loose_parallel', untrue: '(adapted properly in ep 28)', chapters: '53-54', words: `${CALL}: the station arrival the final scene restages is adapted in ep 26, pp. 1-4; ep 28 starts at p. 5 (fandom Episode 26's field, Chapter 54's anime episode = 26, 28)`, why: `${CALL}, ask 1: the note names the wrong episode for the restaged pages`, restsOn: [] },
];

/** the map entry's words (lib/rulings/standing-annotations.ts), read back by the dry run: the stored words and the ruled */
export const STANDING_NOTE = { untrue: '(adapted properly in ep 28)', ruled: '(adapted in ep 26, pp. 1-4)' };

const row = (seq: number, chapter: number, extent: StoredEpisodeChapterRow['extent'], pages: [number, number] | null, note: string | null): StoredEpisodeChapterRow =>
  ({ series_id: S, episode: 33, watch_position: null, seq, work: null, volume: null, chapter, extent, pages_from: pages?.[0] ?? null, pages_to: pages?.[1] ?? null, reshown: false, first_episode: null, note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: VERDICT });

/** ask 2's list: its rows, and the ask's sources (the verdict's, read by lib/read-from#readFromOfVerdict in the apply) */
export const LISTS: { episode: number; ask: number; rows: StoredEpisodeChapterRow[]; dissent: { url: string; words: string }[] }[] = [
  {
    episode: 33,
    ask: 2,
    rows: [
      row(1, 64, 'partially_adapted', [3, 18], "pp. 3-18, the fan wiki's field; programming-cafe files 64 under episode 32"),
      row(2, 65, 'whole', null, null),
      row(3, 66, 'whole', null, null),
    ],
    dissent: [{ url: 'https://programming-cafe.com/amazon/primevideo/anime/anicomi-kimetsu-list/', words: `dissents on START 64: its ep 32 row is 第六話 | 猗窩座 | 第8巻 | 62〜64 and its chapter table files 第64話 under 2-6 alone (${REPORT})` }],
  },
];
