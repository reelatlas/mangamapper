// RM99, call 96 (Sean, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass): Soul Eater Not! follows the publisher's
// numbering by default. The volumes (Yen Press's contents for all five; Square Enix's own reader, Manga UP!) number
// chapters 1 to 30 and print the last one with no number, so 31 under N36; the stored 42 is the fan wiki's count of
// magazine installments (souleater.fandom), kept as a named conversion table in the N35 entry's reason, never as the
// catalog's numbering. A publisher can misprint (Sean's word): the two publisher lineages agree here.
// The package (the second read's finding 1, verify/soul-eater-not.md): every value of episode 12 held in the 42-space
// moves with the total, in one dry run. The research: verdicts/soul-eater-not.json (F2, F3: the conversion table),
// verdicts/soul-eater-not-jp.json (J1, J5), both under docs/restructure/2026-12-19-rm99/.
// What this map does NOT do: episode 11's "opening of 40" clause stays as carried over (the second read's finding 3:
// on no cited page); the JOT extras adapted in episodes 4, 7 and 9 are not placed (they hold no position today, and the
// unnumbered-extra path, N35 side_story with A44, is their own research); latest_known_chapters 41 stays (displayTotal
// reads 31 once the ruled total is 31, because 41 sits above it); no volume table is made.
import type { ResearchChange } from '../../lib/anchor-research-write';
import type { AnnotationCorrection } from '../../lib/annotation-research-write';
import type { ContinueRuling } from '../../lib/continues';
import type { ReadFromEntry } from '../../lib/episode-chapters';

export const S = 'soul-eater-not';
const DIR = 'docs/restructure/2026-12-19-rm99';
export const VERDICT = `${DIR}/verdicts/soul-eater-not.json`;
const CALL = 'RM99 call 96 (2026-12-19): the publisher\'s numbering';

/** wiki installment -> the publisher's number, for the three chapters episode 12 holds (F3; J1, J5) */
export const CONVERT: ReadonlyMap<number, number> = new Map([[40, 29], [41, 30], [42, 31]]);

/** the curated continue of 43 goes back to the walk while the walk still reads it (END 42 + 1, post_series): the heal
 * after the re-base derives the finale's point from END 31 (C2 amended, C5, C7) */
export const CONTINUES: ContinueRuling[] = [
  { action: 'release', series_id: S, episode: 12, was: 43, ruled: 43, why: `${CALL}: the hand-set point restates the walk today (the finale, END + 1); released, the heal derives it again from the re-based END, and its note's numbers, all in the fan wiki's space, go with it` },
];

export const CHANGES: ResearchChange[] = [
  { series_id: S, episode: 12, field: 'start_chapter', old: '40', new: '29', why: `${CALL}: wiki installment 40 is the volumes' "Chapter 29: Death Fest! (Part 3)" (Yen Press vol 5 contents; Manga UP! 第29話 しぶさい！ その3)` },
  { series_id: S, episode: 12, field: 'end_chapter', old: '42', new: '31', why: `${CALL}: wiki installment 42 is the final chapter the volumes print with no number after Chapter 30 (Manga UP! 最終話), so 31 (N36)` },
  { series_id: S, episode: 12, field: 'chapters_adapted', old: "40-42 (ch 40 from the Anya-vs-Meme fight onward; ep 11 already carried ch 40's opening arrival at the bell tower)", new: "29 (from the Anya-vs-Meme fight onward; ep 11 already carried its opening arrival at the bell tower), 30, 31 (the final chapter, printed with no number)", why: `${CALL}: the same content in the publisher's numbers, extents unchanged; the ep 11 clause is carried over from the stored sentence, not sourced again (the second read's finding 3)` },
];

/** appended to the anchor's note after ' | ' (its stored words are the fan wiki's numbers, cut at 600 characters) */
export const ANCHOR_NOTE = `${CALL} (N35, N36): START 40 and END 42 above are the fan wiki's installment numbers; in the volumes' numbering they are 29 and the unnumbered final chapter, 31 (conversion table: ${VERDICT} F3)`;

export const ANNOTATIONS: AnnotationCorrection[] = [
  { series_id: S, episode: 12, kind: 'divergence', untrue: '40-42', chapters: '29-31', words: `${CALL}: chapters re-based from the fan wiki's installments 40-42 to the volumes' 29-31 (N35)`, why: `${CALL}: the annotation's chapters follow the position's space`, restsOn: [] },
];

/** the sources the re-based list carries: the two it holds today (RM96 back-fill), and the two publisher lineages that
 * give its numbers */
export const ADDED_SOURCES: ReadFromEntry[] = [
  { chapter: null, tells: 'chapters', kind: 'another_site', site: 'yen-press', url: 'https://yenpress.com/titles/9780316305020-soul-eater-not-vol-5', archived: false, read_on: '2026-12-19', lineage: "Yen Press's look-inside contents, vol 5: Chapter 26 to Chapter 30: Death Fest! (Part 4), then the final chapter with no number", verdict: VERDICT, written_by: 'manual' },
  { chapter: null, tells: 'chapters', kind: 'scan_reader', site: 'official-listing-only', url: 'https://www.manga-up.com/titles/172', archived: false, read_on: '2026-12-19', lineage: "Square Enix's reader Manga UP!: 第29話 しぶさい！ その3, 第30話 しぶさい！ その4, 最終話 殺伐だけど、ウキウキライフ♪", verdict: `${DIR}/verdicts/soul-eater-not-jp.json`, written_by: 'manual' },
];

/** the N35 entry as ruled: the total, and the fan wiki's numbering named as a conversion table */
export const RULED_TOTAL = 31;
