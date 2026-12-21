// RM81 wave 2, Jujutsu Kaisen, the held positions (CURATION-W2.md ▸ Jujutsu Kaisen (held), read again under RM101's
// edges). The research: out/jujutsu-kaisen-held.json; the second read: verify/jujutsu-kaisen-held.md (holds). What lands:
// - eps 26 and 27: first positions (67-69, 70-72), in one plan. Ep 26's one panel of ch 74 (Shoko's reverse cursed
//   technique, five seconds) is a moved scene and a glimpse on its row and a graft {74 (p.11)}; ep 27's cold open
//   re-shows ep 26's close and is no row.
// - ep 32 (my call 3): END 88 -> 87. Its three pages of ch 88 (p.8-10) come before the episode's last scene (ch 84) and
//   are a later scene pulled forward: a moved scene on its row, named by the stored partial {85 (p.20-22), 88 (p.8-10)},
//   which stays. The list is written in chapter order; rearranged {84-88} names the reorder.
// - ep 37: the verdict moved START to 101 under A10's five pages (100 p.17-21); a START is read at any size since
//   2026-12-20 and those pages are first shown here, so START 100 STAYS. Its sentence gains "the rest" so the walk
//   reads chapter 100 as finished at ep 37, character for character as the curation gives it.
// - ep 44: the note's untrue words corrected (ch 133 p.1-3 are Todo and Nitta on the platform; the trio memory is
//   ch 126's first page). The position holds as stored.
// Not landed: the verdicts' continues (the healer derives them, C2).
import type { FirstPosition, NewAnnotation, NoteCorrection } from '../lib/anchor-research-write';
import type { Mark, W2List, W2Package } from '../research/rm81/w2-package';
import { makeRows, position, readVerdict, sourcesOf } from '../research/rm81/w2-package';

export const S = 'jujutsu-kaisen';
const V = readVerdict('scripts/ingest/research/rm81/out/jujutsu-kaisen-held.json');
const rows = makeRows(S, V.path);
const CALL = 'RM81 wave 2 (my rulings of 2026-12-20; the edges by RM101)';

const EP26 = "67, 74 (one panel, p.11: Shoko's reverse cursed technique, moved here; ep 28 adapts the chapter), 68, 69";
const EP27 = '70-72';
const EP32 = '83 (p.10-19), 84, 85 (p.20-22), 86, 87, 88 (p.8-10, pulled forward: it airs before 84)';
const EP37 = '100 (the rest, p.17-21), 101 (p.9-19), 102 (p.2-4), 103-105, 106 (p.1-7)';

const list = (episode: number, sentence: string, o: { asks?: number[]; repairs?: number[] }, marks: Record<number, Mark> = {}): W2List => ({ episode, sentence, marks, rows: rows(episode, sentence, marks), sources: sourcesOf(V, o) });

const FIRSTS: FirstPosition[] = [
  { series_id: S, episode: 26, sentence: EP26, start: '67', end: '69', why: `${CALL}, held ask 1: ep 26 adapts ch 67-69 whole, in order (the fandom's episode and chapter pages; programming-cafe's two tables; the captions at both ends); ep 25 ends on 66 and ep 27 opens on 70` },
  { series_id: S, episode: 27, sentence: EP27, start: '70', end: '72', why: `${CALL}, held ask 2: ep 27 adapts ch 70-72 whole, in order (the fandom's episode and chapter pages; programming-cafe's two tables; the captions at both ends); its cold open re-shows ep 26's close; ep 28 opens on 73` },
];
const ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 26, kind: 'graft', chapters: '74 (p.11)', note: "RM81 wave 2 (2026-12-20): one panel of ch 74, Shoko's explanation of reverse cursed technique, shown as a five-second flashback (the captions 04:56-05:01; the ch 74 scan, image 11); ch 74 is adapted whole in ep 28 (the fandom's ch 74 page; programming-cafe)", why: `${CALL}, held ask 1: a moved scene is named on the row (A12); a glimpse, it sets no position` },
  { series_id: S, episode: 32, kind: 'rearranged', chapters: '84-88', note: "RM81 wave 2 (2026-12-20, my call 3): the episode tells the Mei Mei team's thread (85 p.20-22, 86, 87, 88 p.8-10) before Gojo's platform scene (84), un-cross-cutting the manga; its storyline leaves off in ch 87, and 88's three pages are a later scene pulled forward (the fandom's field and summary; programming-cafe; the ch 88 scan, folios 176-178; the captions)", why: `${CALL}, call 3: the reorder is named on the row; the END is where the storyline leaves off (A8)` },
];
const NOTES: NoteCorrection[] = [
  { series_id: S, episode: 44, field: 'note', untrue: "Ch 133 p.1-3 (Yuji/Megumi/Nobara flashback) grafted between 126's ending and 127", words: "Ch 133 p.1-3 (Todo and Nitta on the B5 Fukutoshin platform at 11:09 P.M.) grafted between 126's ending and 127; the first-years' memory is ch 126's own first page (RM81 wave 2, held ask 5: the ch 133 and ch 126 scans, the fandom's ch 133 summary, the captions 06:38-07:16 and 00:08-01:35)", why: `${CALL}, held ask 5: the note named the wrong scene; the position holds as stored`, restsOn: ['chapters_adapted'] },
];

export const PACKAGE: W2Package = {
  series: S, name: 'jujutsu-kaisen', verdict: V.path,
  note: "RM81 wave 2 (2026-12-20): the list from the fandom's episode field, the pages and the caption track (out/jujutsu-kaisen-held.json); START and END read from its rows (A10, A47 as ruled 2026-12-20)",
  firsts: FIRSTS, annotations: ANNOTATIONS, noteCorrections: NOTES,
  changes: [
    ...position(S, 32, `${CALL}, call 3: ep 32 adapts 83 from p.10, 84, 85 p.20-22, 86 and 87; ch 88's three pages (p.8-10) are a later scene pulled forward, so the END is 87, where its storyline leaves off (A8)`, { end: ['88', '87'], sentence: ['83-88', EP32] }),
    ...position(S, 37, `${CALL}, held ask 4: ch 100's share is the chapter's rest (p.17-21 of 21), first shown here; a START is read at any size, so 100 stands, and the share is worded as the rest so chapter 100 is finished at ep 37`, { sentence: ['100 (p.17-21), 101 (p.9-19), 102 (p.2-4), 103-105, 106 (p.1-7)', EP37] }),
  ],
  lists: [
    list(26, EP26, { asks: [1], repairs: [26] }, { 74: { extent: 'moved_scene', glimpse: true } }),
    list(27, EP27, { asks: [2] }),
    list(32, EP32, { asks: [3], repairs: [32] }, { 88: { extent: 'moved_scene' } }),
    list(37, EP37, { asks: [4] }, { 100: { closes: true } }),
  ],
};
