// Applied rulings — RM99, my calls 95 to 97 (2026-12-19; docs/FINDINGS.md ▸ Eleventh pass; docs/changelog.md §12.194):
// the three packages, extracted at their move to history under P34 (RM103, 2026-12-20). One entry for each decision
// of the package maps history/rm99-rulings-<series>.ts that no live map already holds; each reason is the map's own
// words. Already held elsewhere, so no entry here: the T6 types (My Dress-Up Darling 13 canon and 24 mixed, Ouran 26
// filler: lib/rulings/episode-types.ts), Soul Eater Not!'s ruled total of 31 (N35: lib/rulings/chapter-spaces.ts),
// and batch 10's entries these overtake, marked in place (applied/batch-10.ts, POSITIONS_OVERTAKEN and Ouran's A40).
// The rule id is the one the map's words name for the decision; where they name none, P10, under which the apply
// scripts say they write "the entries of rulings-<series>.ts (P10)".
// A record, read by docs/rulings.md, never a lookup.
import type { RulingEntry } from '../types';

const H = 'scripts/ingest/history';
const CL = 'docs/changelog.md §12.194';
const SEN = [`${H}/rm99-rulings-soul-eater-not.ts`, `${H}/rm99-apply-soul-eater-not.ts`, CL];
const MDD = [`${H}/rm99-rulings-my-dress-up-darling.ts`, `${H}/rm99-apply-my-dress-up-darling.ts`, CL];
const OUR = [`${H}/rm99-rulings-ouran.ts`, `${H}/rm99-apply-ouran.ts`, CL];
const D = '2026-12-19';
const CALL96 = "RM99 call 96 (2026-12-19): the publisher's numbering";
const CALL95 = 'RM99 call 95 (2026-12-19)';
const CALL97 = 'RM99 call 97 (2026-12-19)';

export const ENTRIES: RulingEntry[] = [
  // ---- Soul Eater Not!, call 96: episode 12 re-based to the publisher's numbering
  {
    seriesId: 'soul-eater-not',
    ruleId: 'N36',
    value: { episode: 12, start_chapter: '29', chapter: '31', chapters_adapted: '29 (from the Anya-vs-Meme fight onward; ep 11 already carried its opening arrival at the bell tower), 30, 31 (the final chapter, printed with no number)', was: { start_chapter: '40', chapter: '42', chapters_adapted: "40-42 (ch 40 from the Anya-vs-Meme fight onward; ep 11 already carried ch 40's opening arrival at the bell tower)" } },
    reason: `${CALL96}: wiki installment 40 is the volumes' "Chapter 29: Death Fest! (Part 3)" (Yen Press vol 5 contents; Manga UP! 第29話 しぶさい！ その3); wiki installment 42 is the final chapter the volumes print with no number after Chapter 30 (Manga UP! 最終話), so 31 (N36); the sentence is the same content in the publisher's numbers, extents unchanged; the ep 11 clause is carried over from the stored sentence, not sourced again (the second read's finding 3). The note's clause (N35, N36): START 40 and END 42 above are the fan wiki's installment numbers; in the volumes' numbering they are 29 and the unnumbered final chapter, 31.`,
    ruledBy: 'Sean', ruledOn: D, cite: SEN,
  },
  {
    seriesId: 'soul-eater-not',
    ruleId: 'P10',
    value: { episode: 12, rows: { 40: 29, 41: 30, 42: 31 }, sourcesAdded: ['https://yenpress.com/titles/9780316305020-soul-eater-not-vol-5', 'https://www.manga-up.com/titles/172'] },
    reason: `${CALL96}: the episode's chapter rows re-based with the position, wiki installment to the publisher's number (40 -> 29, 41 -> 30, 42 -> 31; F3, J1, J5); the list carries the two sources it held and the two publisher lineages that give its numbers: Yen Press's look-inside contents, vol 5 (Chapter 26 to Chapter 30: Death Fest! (Part 4), then the final chapter with no number) and Square Enix's reader Manga UP! (第29話 しぶさい！ その3, 第30話 しぶさい！ その4, 最終話 殺伐だけど、ウキウキライフ♪).`,
    ruledBy: 'Sean', ruledOn: D, cite: SEN,
  },
  {
    seriesId: 'soul-eater-not',
    ruleId: 'N35',
    value: { episodes: [12], kind: 'divergence', chapters: '29-31', was: '40-42' },
    reason: `${CALL96}: the annotation's chapters follow the position's space: chapters re-based from the fan wiki's installments 40-42 to the volumes' 29-31 (N35).`,
    ruledBy: 'Sean', ruledOn: D, cite: SEN,
  },
  {
    seriesId: 'soul-eater-not',
    ruleId: 'C2',
    value: { episode: 12, action: 'release', was: 43 },
    reason: `${CALL96}: the hand-set point restates the walk today (the finale, END + 1); released, the heal derives it again from the re-based END, and its note's numbers, all in the fan wiki's space, go with it (C2 amended, C5, C7).`,
    ruledBy: 'Sean', ruledOn: D, cite: SEN,
  },
  // ---- My Dress-Up Darling, call 95: 13 canon and 24 mixed (the T6 pins in episode-types.ts), and what follows
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'P10',
    value: { episode: 14, chapters_adapted: '40, 41 (pp. 1-2, 11-20), 48-49', was: '40-41, 48-49', rows: '40 whole, 41 partially_adapted (pp. 1-2 and 11-20), 48 whole, 49 whole' },
    reason: `${CALL95}: chapter 41 is split between episodes 14 and 15 (the fan wiki's chapter pages; the licensor's ep 15 synopsis on events); F3. Episodes 14 and 15 change their sentences with their rows, so neither reads chapter 41 whole; episode 14's rows are afg's and become manual (P8).`,
    ruledBy: 'Sean', ruledOn: D, cite: MDD,
  },
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'P10',
    value: { episode: 15, chapters_adapted: '41 (pp. 3-10), 42-43, 50', was: '41-43, 50', rows: '41 partially_adapted (pp. 3-10), 42 whole, 43 whole, 50 whole' },
    reason: `${CALL95}: the rest of chapter 41 opens episode 15; F3.`,
    ruledBy: 'Sean', ruledOn: D, cite: MDD,
  },
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'A1',
    value: { episode: 24, start_chapter: '82', chapter: '86', chapters_adapted: '82-85, 86 (pp. 1-3, 8)', rows: '82 shortened, 83 whole, 84 shortened, 85 shortened, 86 partially_adapted (pp. 1-3 and 8)' },
    reason: `${CALL95}: mixed, so the row takes its position (A1); chapters 82 to 86 for the first time over about 17 minutes (two lineages, F2), chapter 86's pages 1 to 3 and 8 read on the scan (E1, E3); the wiki's page trims of 82, 84 and 85 are in the rows as shortened (the second read's finding 1).`,
    ruledBy: 'Sean', ruledOn: D, cite: MDD,
  },
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'A41',
    value: { episodes: [13], kind: 'rearranged', chapters: '44-47' },
    reason: `${CALL95}: the season 2 premiere adapts chapters 44 to 47 (the bunny-girl and Halloween arc) before 40 to 43, which follow in episodes 14 and 15 (two lineages, F1, F3); ep 13 sits ahead of chapters adapted later: a rearrangement, not a skip (A41).`,
    ruledBy: 'Sean', ruledOn: D, cite: MDD,
  },
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'P10',
    value: { episodes: [24], kind: 'partial', chapters: '86' },
    reason: `${CALL95}: chapter 86's pages 1 to 3 (the apologies) and page 8 (Gojo's line on making props, moved into the original ending) are adapted; pages 4 to 7 and 9 to 20 (the Comiket plan, Haniel and Heaven's Will, the bookstore, the interrupted confession) are not; read page by page on one fan scan (E1). The unadapted part of the last chapter, page-read.`,
    ruledBy: 'Sean', ruledOn: D, cite: MDD,
  },
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'T28',
    value: { episodes: [24], kind: 'divergence', chapters: '86' },
    reason: `${CALL95}: an anime-original ending, caption track 19:41 to 23:13 (Sean's clock 19:18 to 22:50): the farewells, the train, Omiya, the walk home, Marin's 好き in her head and once softly aloud, unheard, the sunset and the two-shot selfie. It replaces chapter 86's close and keeps only its outcome (the confession does not land). Weight: significant, it carries the episode's confession beat, so the row is mixed (T28). The original share of a mixed row, on the track and my viewing (E2, E5).`,
    ruledBy: 'Sean', ruledOn: D, cite: MDD,
  },
  // ---- Ouran High School Host Club, call 97: episode 26 filler (the T6 pin in episode-types.ts)
  {
    seriesId: 'ouran-high-school-host-club',
    ruleId: 'A6',
    value: { episode: 26, deleted: { chapters_adapted: '34-36 + anime-original finale (parallels vol-6 chs 25-26)', start_chapter: '34', chapter: '36' } },
    reason: `${CALL97}: filler, no chapter adapted (A1, A6); 34-36 are episodes 22 and 23's; the hand-set reading point of 37 on this row goes with it.`,
    ruledBy: 'Sean', ruledOn: D, cite: OUR,
    supersedes: "applied/batch-10.ts: ouran-high-school-host-club 26's position (POSITIONS_OVERTAKEN) and the A40 entry's continue-point clause, each marked OVERTAKEN in place",
  },
  {
    seriesId: 'ouran-high-school-host-club',
    ruleId: 'P10',
    value: { episode: 26, rowsEmptied: [34, 35, 36] },
    reason: `${CALL97}: the rows put the Kasanoda chapters on the wrong episode; episode 26 adapts none.`,
    ruledBy: 'Sean', ruledOn: D, cite: OUR,
  },
];
