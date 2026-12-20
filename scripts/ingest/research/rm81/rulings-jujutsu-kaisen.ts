// RM81 wave 1, Jujutsu Kaisen: what rm81/CURATION.md lands (my calls of 2026-12-20, docs/FINDINGS.md ▸ Eleventh pass),
// as the curated maps of one package (P10; the apply-batch skill, kit B63). The research: rm81/out/jujutsu-kaisen.json
// (22 asks, 5 repairs); the second read: rm81/verify/jujutsu-kaisen.md. Where the curation and the verdict disagree, the
// curation wins. Every value below is the verdict's or the curation's words; the sources are read from the verdict file
// itself (never typed again), each with its kind and site from the register (R32, lib/read-from#siteOf).
// What lands (apply-jujutsu-kaisen.ts plans it):
// - ep 47, one package (my call 1): END 136 -> 137 [136] with its list; the hand-set continue (137, 2026-09-07) released
//   to the healer, which then gives 138 (ask 16's "retire" becomes this release); ep 48 START 139 -> 138, its afg row
//   moving whole to the manual tier (P8).
// - ep 59: END 180 -> 181 [174], its list naming whole chapters bare (a "p.2-19" that is the chapter less its title page
//   is the whole chapter), 181's share as pages; `partial {181}` as an annotation.
// - ask 12 (ep 30): graft {64, 79-80} retired by A45 (lib/rulings/retired-annotations.ts, the entry of this commit) and
//   rearranged {64} added. Ask 13 (eps 31-33): one partial a row, as the verdict (the corrections path).
// - repairs, each afg row moving whole to the manual tier: ep 25 END 76 -> 66 [65], its list "65, 66"; ep 28 START
//   76 -> 73; ep 33 END 91 -> 90. Ep 37 START 100 -> 101 lands only with ch 100's share worded as closing it
//   (`100 (p.17-21, its close)`), so the walk still finishes ch 100; else not at all (the apply script reads the words
//   with lib/coverage.ts#spanReadings and leaves ep 37 out when they do not close).
// HELD, not in this map (the curation's list, and what a verdict proposes that the curation does not land):
// - ep 32's END 88 on three pages (A47's sibling of ep 33);
// - eps 26 and 27, which hold no anchor;
// - ep 44's note on ch 133's opening (the stored "trio flashback" gloss);
// - ep 29 (ask 3): the row already holds END 79: a record only; the verdict's START 76 and list are not landed;
// - ep 25's graft {76 (p.11-14)} (the verdict's prose; the curation lands END, START and list only);
// - a `partial` naming ep 47's 138 and 139 tails (the second read's note 4 on ask 4; not in the curation);
// - ep 28's END 76 on fandom-only pages, ep 33's side-story volume pages, the fandom's ch 80 split, the AFG robots
//   question: the verdict's flags, none ruled here;
// - asks 17-21 (START seeds), asks 1, 2, 6-11, 14, 15, 22 (keeps) and ask 3: records at the batch's close
//   (lib/rulings/applied/rm81-w1.ts), not written here.
// What this map cannot do: the anchor writer fills no stored NULL START or sentence (lib/anchor-research-write.ts, its
// header: "a stored NULL START or END cannot be filled through this writer as a change"), and eps 47 and 59 hold END
// only. Their START and sentence are stated as changes against the NULL the verdict read, so the dry run shows the
// refusal; nothing works around it.
// 2026-12-20 (RM101): `few_pages` retired with A10's and A47's five pages; the rows this package wrote as few_pages
// were moved to partially_adapted by 20261220100000, and the word here follows them. Applied; never run again (P34).
import { readFileSync } from 'node:fs';
import type { NewAnnotation, ResearchChange } from '../../lib/anchor-research-write';
import type { AnnotationCorrection } from '../../lib/annotation-research-write';
import type { ContinueRuling } from '../../lib/continues';
import type { EpisodeChapterExtent, ReadFromEntry, StoredEpisodeChapterRow } from '../../lib/episode-chapters';
import { siteOf } from '../../lib/read-from';

export const S = 'jujutsu-kaisen';
export const VERDICT = 'scripts/ingest/research/rm81/out/jujutsu-kaisen.json';
const CALL = 'RM81 wave 1 (my calls of 2026-12-20)';

type VSource = { url: string; quote?: string; shows?: string; lineage?: string };
type VRuling = { ask: number; value_after: unknown; reason_after: string; sources: VSource[] };
type VRepair = { episode: number; field: string; old: unknown; new: unknown; why: string; sources: (VSource | string)[] };
export const V: { rulings: VRuling[]; repairs: VRepair[] } = JSON.parse(readFileSync(VERDICT, 'utf8'));
export const ask = (n: number): VRuling => V.rulings.find((r) => r.ask === n)!;
export const repair = (episode: number, field: string): VRepair => V.repairs.find((r) => r.episode === episode && r.field === field)!;
const after = (n: number) => ask(n).value_after as Record<string, unknown>;
const words = (s: string) => s.replace(/\|/g, '/');

/** the hand-set continue of 2026-09-07 goes back to the walk, which today derives 137 from END 136 (the second read:
 * "today's rows give 137"); the healer's run after the END moves gives 138 (C2, C7) */
export const CONTINUES: ContinueRuling[] = [
  { action: 'release', series_id: S, episode: 47, was: 137, ruled: 137, why: `${CALL}, call 1: ep 47 finishes ch 137 (ask 4), so the walk gives 138 from END 137 and the hand-set point is released to the healer (ask 16's retire becomes this release)` },
];

const a4 = after(4), a5 = after(5);
/** ep 59's list: the verdict's, a share "p.2-19" (the chapter less its title page) written as the bare chapter (the curation) */
export const EP59_SENTENCE = String(a5.chapters_adapted).replace(/(\d+) \(p\.2-19\)/g, '$1');
export const CHANGES: ResearchChange[] = [
  // ep 47 (ask 4): END and the list; START and the sentence stand on a stored NULL (refused by the writer, shown)
  { series_id: S, episode: 47, field: 'end_chapter', old: '136', new: String(a4.chapter), why: `${CALL}, call 1 (ask 4): ${ask(4).reason_after}` },
  { series_id: S, episode: 47, field: 'start_chapter', old: null, new: String(a4.start_chapter), why: `${CALL}, call 1 (ask 4): START 136, the verdict's` },
  { series_id: S, episode: 47, field: 'chapters_adapted', old: null, new: String(a4.chapters_adapted), why: `${CALL}, call 1 (ask 4): the verdict's list` },
  // ep 48 (repair 4, in the ep 47 package)
  { series_id: S, episode: 48, field: 'start_chapter', old: String(repair(48, 'start_chapter').old), new: String(repair(48, 'start_chapter').new), why: `${CALL}, call 1 (repair 4): ${repair(48, 'start_chapter').why}` },
  // ep 59 (ask 5): END; START and the sentence stand on a stored NULL (refused by the writer, shown)
  { series_id: S, episode: 59, field: 'end_chapter', old: '180', new: String(a5.chapter), why: `${CALL} (ask 5): ${ask(5).reason_after}` },
  { series_id: S, episode: 59, field: 'start_chapter', old: null, new: String(a5.start_chapter), why: `${CALL} (ask 5): START 174, the verdict's` },
  { series_id: S, episode: 59, field: 'chapters_adapted', old: null, new: EP59_SENTENCE, why: `${CALL} (ask 5): the verdict's list with whole chapters bare (a p.2-19 is the chapter less its title page), 181's share as pages (the curation)` },
  // repairs on afg rows: each row whole at the manual tier (P8: the writer moves the tier with the change)
  { series_id: S, episode: 25, field: 'end_chapter', old: String(repair(25, 'end_chapter').old), new: String(repair(25, 'end_chapter').new), why: `${CALL} (repair 2): ${repair(25, 'end_chapter').why}` },
  { series_id: S, episode: 25, field: 'chapters_adapted', old: '76, 65-66', new: '65, 66', why: `${CALL} (repair 2): the verdict's list; the 4-page cold open of 76 is not a position (its graft is held, the head comment)` },
  { series_id: S, episode: 28, field: 'start_chapter', old: String(repair(28, 'start_chapter').old), new: String(repair(28, 'start_chapter').new), why: `${CALL} (repair 3): ${repair(28, 'start_chapter').why}` },
  { series_id: S, episode: 33, field: 'end_chapter', old: String(repair(33, 'end_chapter').old), new: String(repair(33, 'end_chapter').new), why: `${CALL} (repair 1): ${repair(33, 'end_chapter').why}` },
];

/** ep 37 (repair 5): lands only when ch 100's share reads as closing it (the apply script asks spanReadings) */
export const EP37_CLOSING = '100';
/** the sentence the verdict read (the context's stored row; the second read: "100 (p.17-21), …"), and ch 100's share as
 * stored and as the curation words it */
export const EP37_STORED = '100 (p.17-21), 101 (p.9-19), 102 (p.2-4), 103-105, 106 (p.1-7)';
export const EP37_SHARE = '100 (p.17-21)';
export const EP37_CLOSED = '100 (p.17-21, its close)';
export const EP37_CHANGES: ResearchChange[] = [
  { series_id: S, episode: 37, field: 'start_chapter', old: String(repair(37, 'start_chapter').old), new: String(repair(37, 'start_chapter').new), why: `${CALL} (repair 5): ${repair(37, 'start_chapter').why}` },
  { series_id: S, episode: 37, field: 'chapters_adapted', old: EP37_STORED, new: EP37_STORED.replace(EP37_SHARE, EP37_CLOSED), why: `${CALL} (repair 5): ch 100's share worded as closing it, so the walk still finishes ch 100 (the curation)` },
];

export const ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 30, kind: 'rearranged', chapters: String(after(12).chapters), note: words(`${CALL} (ask 12): ${ask(12).reason_after}`), why: 'ask 12: the retired graft {64, 79-80} is replaced by the reorder it was (A41, A45)' },
  { series_id: S, episode: 59, kind: 'partial', chapters: '181', note: words(`${CALL} (ask 5): ch 181's pp. 4-8 and 17 (Yuta spares Ryu and Uro and takes their points) air in ep 59; the rest of 181 (the Tokyo No. 2 Colony pages) is unaired, and reading resumes in 181 (C1)`), why: 'ask 5: the finale ends inside ch 181 (A47: a finale\'s tail stands, with a partial naming it)' },
];

/** ask 13: the three stored partial {80-91}, each narrowed to the shares its row leaves open */
const a13 = ask(13).value_after as { episodes: number[]; chapters: string }[];
export const CORRECTIONS: AnnotationCorrection[] = a13.map((v) => ({
  series_id: S, episode: v.episodes[0], kind: 'partial', untrue: 'Shibuya onset boundaries page-split; nearest safe anchor = ep 34', chapters: v.chapters,
  words: words(`${CALL} (ask 13): ${ask(13).reason_after}`), why: 'ask 13: one partial a row, as the verdict', restsOn: [],
}));

// the lists: rows read from the sentence (a bare number or a range is whole; a share is its extent, the pages in its
// note), and the sources the verdict gives that episode
const row = (episode: number, seq: number, chapter: number, extent: EpisodeChapterExtent, note: string | null): StoredEpisodeChapterRow =>
  ({ series_id: S, episode, watch_position: null, seq, work: null, volume: null, chapter, extent, story_weight: null, pages_from: null, pages_to: null, reshown: false, first_episode: null, note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: VERDICT });
/** the sentence's parts, split at the commas outside parentheses */
export const partsOf = (sentence: string): string[] => {
  const out: string[] = []; let depth = 0, cur = '';
  for (const ch of sentence) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  return cur.trim() ? [...out, cur.trim()] : out;
};
export const rowsOf = (episode: number, sentence: string, shares: Readonly<Record<number, EpisodeChapterExtent>>): StoredEpisodeChapterRow[] => {
  const rows: StoredEpisodeChapterRow[] = [];
  for (const p of partsOf(sentence)) {
    const m = /^(\d+)(?:-(\d+))?(?:\s*\((.+)\))?$/.exec(p);
    if (!m) throw new Error(`${S} ep ${episode}: "${p}" is not a chapter, a range or a share`);
    if (m[2]) for (let c = Number(m[1]); c <= Number(m[2]); c++) rows.push(row(episode, rows.length + 1, c, 'whole', null));
    else rows.push(row(episode, rows.length + 1, Number(m[1]), m[3] ? (shares[Number(m[1])] ?? 'partially_adapted') : 'whole', m[3] ?? null));
  }
  return rows;
};
const allSources = (): VSource[] => [...V.rulings.flatMap((r) => r.sources ?? []), ...V.repairs.flatMap((r) => r.sources ?? [])].filter((s): s is VSource => typeof s === 'object');
const hostOf = (u: string) => { try { return new URL(u).host; } catch { return u; } };
/** one source of the verdict as a list's read-from row: its kind and site from the register, what it tells, the
 * chapter it is a page of (a "Chapter N" page, or `chapter` for a scan), its lineage and what it shows */
export const sourceOf = (s: VSource | string, episode: number, chapter: number | null = null): ReadFromEntry => {
  const url = typeof s === 'string' ? s : s.url;
  const known = typeof s === 'object' ? s : allSources().find((o) => o.url === url);
  const kin = known ?? allSources().find((o) => hostOf(o.url) === hostOf(url));
  const m = siteOf(url);
  const kind = (m?.site.kind ?? 'another_site') as ReadFromEntry['kind'];
  const page = /Chapter(?:_|%20| )(\d+)/.exec(url);
  const tells: ReadFromEntry['tells'] = kind === 'subtitle_track' ? 'episode' : kind === 'scan_reader' || page ? 'chapters' : 'mapping';
  const shows = known?.shows ?? `cited by the verdict for ep ${episode}'s list`;
  return { chapter: chapter ?? (page ? Number(page[1]) : null), tells, kind, site: m?.site.id ?? null, url, archived: m?.archived ?? false, read_on: '2026-12-19', lineage: `${kin?.lineage ?? 'as the verdict cites it'}; shows: ${shows}`, verdict: VERDICT, written_by: 'manual' };
};

export const LISTS: { episode: number; sentence: string; rows: StoredEpisodeChapterRow[]; read_from: ReadFromEntry[] }[] = [
  { episode: 47, sentence: String(a4.chapters_adapted), shares: { 138: 'partially_adapted', 139: 'partially_adapted' }, from: ask(4).sources, scans: {} },
  { episode: 59, sentence: EP59_SENTENCE, shares: {}, from: ask(5).sources, scans: { 3: 181 } },
  { episode: 25, sentence: '65, 66', shares: {}, from: repair(25, 'end_chapter').sources, scans: {} },
].map((l) => ({ episode: l.episode, sentence: l.sentence, rows: rowsOf(l.episode, l.sentence, l.shares as Record<number, EpisodeChapterExtent>), read_from: l.from.map((s, i) => sourceOf(s, l.episode, (l.scans as Record<number, number>)[i] ?? null)) }));

/** the A45 retirement this package rests on (lib/rulings/retired-annotations.ts, the same commit): the apply refuses
 * until the map holds it */
export const RETIRED = [{ episode: 30, kind: 'graft' as const }];
