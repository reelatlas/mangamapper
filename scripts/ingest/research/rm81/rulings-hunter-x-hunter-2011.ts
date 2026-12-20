// RM81 wave 1, Hunter x Hunter (2011): what rm81/CURATION.md lands (my calls of 2026-12-20, docs/FINDINGS.md ▸ Eleventh
// pass), as the curated maps of one package (P10; the apply-batch skill, kit B63). The research:
// rm81/out/hunter-x-hunter-2011.json (18 asks, 26 repairs); the second read: rm81/verify/hunter-x-hunter-2011.md. Where
// the curation and the verdict disagree, the curation wins. Every value below is the verdict's or the curation's words;
// the sources are read from the verdict file itself (never typed again), each with its kind and site from the register
// (R32, lib/read-from#siteOf). The verdict cites its repairs' sources as bare page addresses (the fandom's live /wiki/
// pages, which its own account says were read through api.php); each is written as cited, its lineage taken from a
// source of the same host the verdict describes, and the second read's finding on those addresses is named in it.
// What lands (apply-hunter-x-hunter-2011.ts plans it):
// - asks 14 and 15: the page ranges, as the verdict: ep 80's graft {204} -> {204 (p.1-8)} (the corrections path); ask
//   15's annotation already holds {288 (p.9-10)}: a record only.
// - ask 16 (ep 87): a moved scene, so a new graft {197 (p.12-13)}; the stored partial {197} retired by A45 (A12; the
//   labels registry calls `graft` a moved scene; lib/rulings/retired-annotations.ts, the entry of this commit).
// - ep 136 (my call 2): START 315 (its first minute is a narration from ch 318, under five pages: A10 skips it), END 318,
//   rearranged {315-316}, the cold open said in the row's note: one plan of its own, so the note goes on that row alone.
// - ep 110: its span `261 (p.1-8, 10-18), 262 (p.1-19)` (the second read: "to p.19" reads as a one-page tail).
// - ep 83 START 195 -> 194, and the other repairs (STARTs and lists added on END-only manual rows: eps 80, 87, 90, 94,
//   95, 97, 98, 99, 116, 120), as the verdict.
// HELD, not in this map (the curation's list, and what the verdict raises that the curation does not land):
// - ep 96's stored END 225 against 227 on both lineages;
// - ep 111's START 262 on one page;
// - ep 82's flag (A47 -> END 193; the second read finds it weak);
// - the verdict's other flags: ep 93's END (219 -> 218), ep 121's START (286 -> 287), ep 84's ch 197, the canon rows
//   with no anchor (eps 39, 115, 123), the caption track's calibration;
// - asks 1-13, 17, 18 (keeps) and ask 15: records at the batch's close (lib/rulings/applied/rm81-w1.ts), not here.
// What this map cannot do: the anchor writer fills no stored NULL START or sentence (lib/anchor-research-write.ts, its
// header: "a stored NULL START or END cannot be filled through this writer as a change"), and every repaired row but
// ep 83 holds END only. Their STARTs and sentences are stated as changes against the "null" the verdict read, so the
// dry run shows each refusal; nothing works around it.
// 2026-12-20 (RM101): `few_pages` retired with A10's and A47's five pages; the rows this package wrote as few_pages
// were moved to partially_adapted by 20261220100000, and the word here follows them. Applied; never run again (P34).
import { readFileSync } from 'node:fs';
import type { NewAnnotation, ResearchChange } from '../../lib/anchor-research-write';
import type { AnnotationCorrection } from '../../lib/annotation-research-write';
import type { EpisodeChapterExtent, ReadFromEntry, StoredEpisodeChapterRow } from '../../lib/episode-chapters';
import { siteOf } from '../../lib/read-from';

export const S = 'hunter-x-hunter-2011';
export const VERDICT = 'scripts/ingest/research/rm81/out/hunter-x-hunter-2011.json';
const CALL = 'RM81 wave 1 (my calls of 2026-12-20)';

type VSource = { url: string; quote?: string; shows?: string; lineage?: string };
type VRuling = { ask: number; value_after: unknown; reason_after: string; sources: VSource[] };
type VRepair = { episode: number; field: string; old: string | null; new: string; why: string; sources: (VSource | string)[] };
export const V: { rulings: VRuling[]; repairs: VRepair[] } = JSON.parse(readFileSync(VERDICT, 'utf8'));
export const ask = (n: number): VRuling => V.rulings.find((r) => r.ask === n)!;
export const repair = (episode: number, field: string): VRepair => V.repairs.find((r) => r.episode === episode && r.field === field)!;
/** an ask's value_after: the verdict writes it as JSON in a string */
const after = (n: number): Record<string, unknown> => { const v = ask(n).value_after; return typeof v === 'string' ? JSON.parse(v) : (v as Record<string, unknown>); };
const words = (s: string) => s.replace(/\|/g, '/');

/** ep 110's span as the curation words it (262's share as pages, not "to p.19") */
export const EP110_SPAN = '261 (p.1-8, 10-18), 262 (p.1-19)';
/** the repaired rows besides ep 136 (its own plan), in the verdict's order */
export const REPAIRED = [83, 99, 110, 116, 120, 80, 87, 90, 94, 95, 97, 98];

const change = (episode: number, field: 'start_chapter' | 'chapters_adapted', note: string): ResearchChange => {
  const r = repair(episode, field);
  const value = episode === 110 && field === 'chapters_adapted' ? EP110_SPAN : r.new;
  // a verdict's old for an empty field is its word for NULL; the writer holds old: null to IS NULL (since a6d875f0)
  const stored = r.old === null || r.old === 'null' || r.old === '' ? null : r.old;
  return { series_id: S, episode, field, old: stored, new: value, why: words(`${CALL} (${note}): ${r.why}`) };
};
export const CHANGES: ResearchChange[] = REPAIRED.flatMap((ep) => [
  change(ep, 'start_chapter', ep === 83 ? 'ep 83 START, the curation' : 'a repair, as the verdict'),
  ...(V.repairs.some((r) => r.episode === ep && r.field === 'chapters_adapted') ? [change(ep, 'chapters_adapted', ep === 110 ? 'ep 110, the span as the curation words it' : 'a repair, as the verdict')] : []),
]);

/** ep 136 (my call 2): one plan, its note on its own row */
export const EP136_CHANGES: ResearchChange[] = [change(136, 'start_chapter', 'call 2'), change(136, 'chapters_adapted', 'call 2')];
export const EP136_NOTE = `${CALL}, call 2: ep 136 opens on a narration from ch 318 (about 01:30-02:23 on the caption track, under five pages, so A10 skips it), then goes back to 315 and 316 and closes on 318 p.12-19; START 315, END 318, rearranged {315-316} (A41)`;
const r136 = repair(136, 'annotation');
export const EP136_ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 136, kind: 'rearranged', chapters: '315-316', note: words(`${CALL}, call 2: ${r136.new.replace(/^rearranged \{315-316\}:\s*/, '')}; the episode's cold open is a narration from ch 318`), why: 'call 2: START 315 sits behind ep 135\'s END 318; the reorder is ruled with it, in one package (A41)' },
];

export const ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 87, kind: 'graft', chapters: String(after(16).chapters), note: words(`${CALL} (ask 16): ${ask(16).reason_after}`), why: 'ask 16: a moved scene is a graft (A12; the labels registry: graft is "Moved scene"); the stored partial {197} is retired by A45' },
];

export const CORRECTIONS: AnnotationCorrection[] = [
  { series_id: S, episode: 80, kind: 'graft', untrue: "ch 204 'Gyro's Story' grafted forward into ep 80", chapters: String(after(14).chapters), words: words(`ch 204 'Gyro's Story', pp. 1-8, grafted forward into ep 80 (${CALL}, ask 14: Hunterpedia's Episode 80 field; pp. 9-15 are ep 87's)`), why: 'ask 14: the page range, as the verdict', restsOn: [] },
];

// the lists: rows read from the sentence (a bare number or a range is whole; a share is its extent, the pages in its
// note), and the sources the verdict gives that episode's list
const row = (episode: number, seq: number, chapter: number, extent: EpisodeChapterExtent, note: string | null): StoredEpisodeChapterRow =>
  ({ series_id: S, episode, watch_position: null, seq, work: null, volume: null, chapter, extent, story_weight: null, pages_from: null, pages_to: null, reshown: false, first_episode: null, note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: VERDICT });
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
export const sourceOf = (s: VSource | string, episode: number, chapter: number | null = null): ReadFromEntry => {
  const url = typeof s === 'string' ? s : s.url;
  const known = typeof s === 'object' ? s : allSources().find((o) => o.url === url);
  const kin = known ?? allSources().find((o) => hostOf(o.url) === hostOf(url));
  const m = siteOf(url);
  const kind = (m?.site.kind ?? 'another_site') as ReadFromEntry['kind'];
  const page = /Chapter(?:_|%20| )(\d+)/.exec(url);
  const tells: ReadFromEntry['tells'] = kind === 'subtitle_track' ? 'episode' : kind === 'scan_reader' || page ? 'chapters' : 'mapping';
  const shows = known?.shows ?? `cited by the verdict for ep ${episode}'s list`;
  const live = /\.fandom\.com\/wiki\//.test(url) ? '; the address is the page as the verdict cites it, read through the wiki\'s api.php (the second read: its live page was not fetched)' : '';
  return { chapter: chapter ?? (page ? Number(page[1]) : null), tells, kind, site: m?.site.id ?? null, url, archived: m?.archived ?? false, read_on: '2026-12-19', lineage: `${kin?.lineage ?? 'as the verdict cites it'}; shows: ${shows}${live}`, verdict: VERDICT, written_by: 'manual' };
};

/** the extent of a share where it is not `partially_adapted`: five pages or fewer at the episode's edge (few_pages until 2026-12-20; partially_adapted since), a
 * moved scene (moved_scene: the grafts of asks 14 and 16) */
const SHARES: Record<number, Record<number, EpisodeChapterExtent>> = {
  80: { 204: 'moved_scene' }, 87: { 197: 'moved_scene' }, 94: { 218: 'partially_adapted' }, 116: { 273: 'partially_adapted' }, 120: { 281: 'partially_adapted', 283: 'partially_adapted' },
};
export const LISTS: { episode: number; sentence: string; rows: StoredEpisodeChapterRow[]; read_from: ReadFromEntry[] }[] = [...REPAIRED, 136]
  .filter((ep) => V.repairs.some((r) => r.episode === ep && r.field === 'chapters_adapted'))
  .map((ep) => {
    const r = repair(ep, 'chapters_adapted');
    const sentence = ep === 110 ? EP110_SPAN : r.new;
    const rows = rowsOf(ep, sentence, SHARES[ep] ?? {});
    const chapters = new Set(rows.map((x) => x.chapter));
    // a "Chapter N" page names its chapter only where N is one of the list's rows
    return { episode: ep, sentence, rows, read_from: r.sources.map((s) => { const e = sourceOf(s, ep); return e.chapter != null && !chapters.has(e.chapter) ? { ...e, chapter: null } : e; }) };
  });

/** the A45 retirement this package rests on (lib/rulings/retired-annotations.ts, the same commit) */
export const RETIRED = [{ episode: 87, kind: 'partial' as const }];
