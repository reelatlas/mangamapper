// RM81 wave 1 (Sean, 2026-12-20, docs/FINDINGS.md ▸ Eleventh pass; the curation: research/rm81/CURATION.md ▸ The
// Promised Neverland): the curated maps of the package (P10), read by apply-the-promised-neverland.ts. The verdict:
// out/the-promised-neverland.json; the verifier's report: verify/the-promised-neverland.md.
// - Ask 2 (ep 15, A3): END 50 -> 55, START 50, the sentence as the verdict's value_after, its list of rows with the
//   ask's sources, and `rearranged {71, 72}` for the closing door and call (the wiki's differences page: chapters 71-72
//   moved forward; chapter 72's message itself opens ep 16). The volume is the writer's (V11), never typed.
// - Ask 3 (eps 16-19, A43): the batch-5 divergence narrowed to 16-19 (rows 20-23 carry their own), its chapters
//   ("compresses ch 53-181", prose) null, and the stored note corrected through the corrections path.
// - Ask 6 (ep 22, T26): chapter 171's one scene, trailing chapter 170's last beat, is `partial {171}` with its tail in
//   the sentence and in the list (A47); END stays 170 (ep 23 starts on 172, so the tail is not owned: lib/sliver.ts
//   reads `tail-not-end`). The applied/batch-21 skip is the batch's close's record, not this script's.
// HELD, not in these maps (CURATION.md): ep 16's START 72 (the verdict's repair; the row is afg-tier, and landing it
// would promote an unverified END 109 and its list `73, 104-109` to the manual tier).
// Records only (the batch's close): asks 1, 4, 5, kept. Not ruled, so not here: the verdict's flag of divergence{53, 54}
// on ep 15, and rows for the moved chapters 71-72 in ep 15's list (the annotation records them).
// WHERE THE WRITERS REFUSE what the curation asks (kept visible in the dry run, never worked around):
// - ep 15's START and sentence are stored NULL, and lib/anchor-research-write.ts matches no `old` to a stored NULL (its
//   header), so both are refused; the `old` below is '' for that reason. END 50 -> 55 plans alone, and the package
//   offers no apply line while the two stand refused.
// - ask 3's "rewritten": planAnnotationCorrections appends its words after ' | ', never over the stored note, so the
//   words "ep 4+ anime-original" stay in the note ahead of the clause that strikes them.
// - ep 22's list: the stored rows are carried as they stand and 171 is added after them; the dry run refuses where no
//   list is stored or the stored rows are not a research writer's (a tail added to a derivation tier's rows is a P8
//   question, curated, never decided here).
import type { NewAnnotation, ResearchChange } from '../../lib/anchor-research-write';
import type { AnnotationCorrection } from '../../lib/annotation-research-write';
import type { StoredEpisodeChapterRow } from '../../lib/episode-chapters';

export const S = 'the-promised-neverland';
export const VERDICT = 'scripts/ingest/research/rm81/out/the-promised-neverland.json';
export const REPORT = 'scripts/ingest/research/rm81/verify/the-promised-neverland.md';
const CALL = 'RM81 wave 1, my call of 2026-12-20';
/** a stored NULL as the verdict read it: the change names old: null (the writer holds it to IS NULL since a6d875f0) */
export const STORED_NULL = null;

/** ep 22's tail, as the sentence and the row say it (A47) */
export const TAIL_171 = "171 (one scene, the next chapter's opening, trailing: the Mamas' chest chips already nullified)";

export const CHANGES: ResearchChange[] = [
  { series_id: S, episode: 15, field: 'end_chapter', old: '50', new: '55', why: `${CALL}, ask 2: S2 ep 3 runs through ch 55 (the shelter's water and power, matched on the episode's track); the fan wiki's Episode 15 field and chapter pages, en-WP's summary` },
  { series_id: S, episode: 15, field: 'start_chapter', old: STORED_NULL, new: '50', why: `${CALL}, ask 2: the episode opens on ch 50's farewell (the track at 01:46-03:40 against the wiki's Chapter 50 page)` },
  { series_id: S, episode: 15, field: 'chapters_adapted', old: STORED_NULL, new: '50, 51, 52 (to the way into the shelter), 54 (the HELP room), 55', why: `${CALL}, ask 2: the verdict's sentence; the man of 53-54 is not in the episode` },
  { series_id: S, episode: 22, field: 'chapters_adapted', old: '166, 167, 168, 169, 170', new: `166, 167, 168, 169, 170, ${TAIL_171}`, why: `${CALL}, ask 6: the tail stays in the sentence (A47); END 170` },
];

export const NEW_ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 15, kind: 'rearranged', chapters: '71, 72', note: `${CALL}: the episode's last 30 seconds (a Pen-coded door, the phone ringing, 'This is William Minerva') are chapters 71-72 moved forward (the fan wiki's Anime and Manga Differences page; the episode's track); chapter 72's recorded message itself opens ep 16`, why: 'a moved scene ahead of the progression: a rearrangement, not progression (A41)' },
  { series_id: S, episode: 22, kind: 'partial', chapters: '171', note: `${CALL}: one scene of chapter 171, trailing chapter 170's last beat: Peter's threat cut off, a gunshot, Isabella's reveal that the Mamas' chest chips were nullified in the system jack (the episode's track 16:48-16:54; en-WP's summary; the fan wiki's Chapter 171 page, unchanged since 2020-11-10); the rest of 171 (the Royal Capital, Leuvis and Palvus) is not in the episode; ep 23 starts on 172`, why: 'A47: the trailing tail is named, END stays 170' },
];

/** ask 3: rows 16-19's divergence, its prose chapters nulled and its note corrected */
const ASK3_WORDS = `${CALL}: rows 16-19 adapt numbered chapters (the fan wiki's Episode 16 to 19 fields), within season 2's abbreviated telling of the events of chapters 38-181 (en-WP), which skips the Goldy Pond and Seven Walls arcs and largely skips Cuvitidala and King of Paradise (the fan wiki's Anime and Manga Differences page); rows 20-23 carry their own divergences (batches 17 and 21)`;
export const ANNOTATIONS: AnnotationCorrection[] = [16, 17, 18, 19].map((episode) => ({
  series_id: S, episode, kind: 'divergence' as const, untrue: 'ep 4+ anime-original with cherry-picked scenes; Goldy Pond and later arcs skipped entirely', chapters: null, words: ASK3_WORDS, why: `${CALL}, ask 3: the divergence narrowed to 16-19, chapters null`, restsOn: [],
}));

const row = (episode: number, seq: number, chapter: number, extent: StoredEpisodeChapterRow['extent'], note: string | null): StoredEpisodeChapterRow =>
  ({ series_id: S, episode, watch_position: null, seq, work: null, volume: null, chapter, extent, story_weight: null, pages_from: null, pages_to: null, reshown: false, first_episode: null, note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: VERDICT });

/** ask 2's list: its rows as the sentence names them, and the ask's sources (read from the verdict in the apply) */
export const LISTS: { episode: number; ask: number; rows: StoredEpisodeChapterRow[] }[] = [
  {
    episode: 15,
    ask: 2,
    rows: [row(15, 1, 50, 'whole', null), row(15, 2, 51, 'whole', null), row(15, 3, 52, 'partially_adapted', 'to the way into the shelter'), row(15, 4, 54, 'partially_adapted', 'the HELP room'), row(15, 5, 55, 'whole', null)],
  },
];

/** ask 6's tail, added to ep 22's stored list (its seq set after the stored rows' in the apply); its sources are ask 6's,
 * each tied to chapter 171 */
export const TAIL = { episode: 22, ask: 6, chapter: 171, row: (seq: number) => row(22, seq, 171, 'partially_adapted', "one scene, trailing: the Mamas' chest chips already nullified") };
