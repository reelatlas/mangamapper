// RM81 wave 2, Demon Slayer, the held positions (CURATION-W2.md ▸ Demon Slayer (held), read again under RM101's
// edges). The research: out/demon-slayer-kimetsu-no-yaiba-held.json; the second read: verify/held-three.md (the four
// asks and the eps 25/26 pair hold, with notes). What lands, as ONE write (the second read: eps 25 and 26 are one write
// of four or none; alone, ep 26 would send a reader from ep 25 past ch 51's close and ch 52):
// - ep 25 (my call 3): END 53 -> 51. Its three pages of ch 53 (Shinobu's check-up) are a later scene pulled forward,
//   a moved scene on its row and a graft {53 (p.1-4)}; the storyline leaves off in ch 51.
// - ep 26: START 53 -> 51 (an eight-page lead, 51 p.12-19, first shown here); END 54 STAYS: the verdict held it at 53
//   under A47's five pages (54 p.1-4), and an END is read at any size since 2026-12-20. No partial annotation.
// - eps 31, 32, 45: the verdict moved each END back one chapter under A47 (the next chapter's first two pages close
//   each episode). The ENDs STAY 62, 64, 102; what lands is the list, page by page. No partial annotations: the rows
//   hold the parts. programming-cafe ends eps 31 and 45 a chapter earlier (60-61, 98-101): it lists whole chapters; the
//   share is in the fan wiki's field and on the caption track against the pages, so it is not a one-source share
//   (A47's existence clause). Named for my look in the report.
// - ep 32's sentence says what its half-minute after the credits is (the second read's note 5).
// Not landed: the verdicts' "walk" continues (the healer derives them, C2); the series' empty volume table.
import type { NewAnnotation } from '../lib/anchor-research-write';
import type { Mark, W2List, W2Package } from '../research/rm81/w2-package';
import { makeRows, position, readVerdict, sourcesOf } from '../research/rm81/w2-package';

export const S = 'demon-slayer-kimetsu-no-yaiba';
const V = readVerdict('scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba-held.json');
const rows = makeRows(S, V.path);
const CALL = 'RM81 wave 2 (my rulings of 2026-12-20; the edges by RM101)';

const EP25 = "50 (p.14-21), 51 (p.1-11), 53 (p.1-4: Shinobu's check-up, pulled forward)";
const EP26 = '51 (p.12-19), 52, 53 (the rest, p.5-21), 54 (p.1-4)';
const EP31 = '60, 61, 62 (p.1-2)';
const EP32 = "62 (p.3-19), 63, 64 (p.1-2; the half-minute after the credits plays p.3's calls and the vow of a later page, which ep 33 adapts)";
const EP45 = '98, 99, 100, 101, 102 (p.1-2)';

const list = (episode: number, sentence: string, o: { asks?: number[]; repairs?: number[] }, marks: Record<number, Mark> = {}): W2List => ({ episode, sentence, marks, rows: rows(episode, sentence, marks), sources: sourcesOf(V, o) });

const ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 25, kind: 'graft', chapters: '53 (p.1-4)', note: "RM81 wave 2 (2026-12-20, my call 3): Shinobu's check-up and the Hinokami Kagura / Flame Hashira talk, moved ahead of ch 51's close and ch 52 (ep 26's opening); first and only adapted here (ep 26 has p.5-21). The fan wiki's Episode 25 field and Chapter 53 page; the caption track 17:58-19:43", why: `${CALL}, call 3: a later scene pulled forward is named on the row and never sets the END` },
];

export const PACKAGE: W2Package = {
  series: S, name: 'demon-slayer-kimetsu-no-yaiba', verdict: V.path,
  note: "RM81 wave 2 (2026-12-20): the list page by page from the fan wiki's episode field, the pages and the caption track (out/demon-slayer-kimetsu-no-yaiba-held.json); START and END read from its rows (A10, A47 as ruled 2026-12-20)",
  annotations: ANNOTATIONS,
  changes: [
    ...position(S, 25, `${CALL}, call 3: ep 25 adapts 50 from p.14 and 51 to p.11, then plays ch 53's first four pages ahead of 51's close and all of 52; the storyline leaves off in ch 51 (A8)`, { end: ['53', '51'], sentence: ['50-51, 53', EP25] }),
    ...position(S, 26, `${CALL}, held ask 1: ep 26 opens on 51 p.12-19 (eight pages, first shown here), adapts 52 and the rest of 53, and closes on 54 p.1-4 (first-time pages; ep 28 goes on from p.5)`, { start: ['53', '51'], sentence: ['51-54', EP26] }),
    ...position(S, 31, `${CALL}, held ask 2: ep 31 closes on ch 62's first two pages (the title page and Enmu's scream), first shown here; an END is read at any size, so 62 stands`, { sentence: ['60-62', EP31] }),
    ...position(S, 32, `${CALL}, held ask 3: ep 32 opens on 62 from p.3 and closes on ch 64's first two pages (Akaza's line, the wounded Kyojuro), first shown here; an END is read at any size, so 64 stands`, { sentence: ['62-64', EP32] }),
    ...position(S, 45, `${CALL}, held ask 4: ep 45 closes on ch 102's first two pages (the boy refusing Muichiro the key), first shown here; an END is read at any size, so 102 stands`, { sentence: ['98-102', EP45] }),
  ],
  lists: [
    list(25, EP25, { repairs: [25] }, { 53: { extent: 'moved_scene' } }),
    list(26, EP26, { asks: [1], repairs: [26] }, { 53: { closes: true } }),
    list(31, EP31, { asks: [2], repairs: [31] }),
    list(32, EP32, { asks: [3], repairs: [32] }),
    list(45, EP45, { asks: [4], repairs: [45] }),
  ],
};
