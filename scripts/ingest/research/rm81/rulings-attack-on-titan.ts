// RM81 wave 1, Attack on Titan: the curated maps (P10), as research/rm81/CURATION.md ▸ "Attack on Titan" rules them
// (my calls of 2026-12-20, docs/FINDINGS.md ▸ Eleventh pass) over the verdicts out/attack-on-titan-a.json and -b.json and
// the verifiers' reports verify/attack-on-titan-a.md and -b.md. Where the curation and a verdict disagree, the curation
// wins; apply-attack-on-titan.ts plans every entry below through the lib's writers, one dry run, one hash.
// WHAT LANDS HERE:
// - positions (lib/anchor-research-write.ts): asks 18, 25, 27, 13, 7 as the verdict (eps 37, 68, 74, 86, 80; ep 80 keeps
//   `124 (p.1, one source)`, my call 3); ask 30 with the repairs on eps 66 and 67 (ep 66 afg -> manual, P8); ep 75's
//   repairs as curated (START 115, the list with 115's cell scene and 117 p.1); ep 76 and ep 77 with chapter 118 split
//   again (the verifier refuted the verdict's split); ep 77 START stays 118 (my call 2), END 118, `rearranged {117}` as a
//   new annotation of the same plan (A41); ep 87's repair.
// - annotation corrections (lib/annotation-research-write.ts): asks 14 and 15, the rearranged notes on eps 80 and 87.
// - each changed sentence's chapter rows and their sources (lib/episode-chapters-write.ts, R32): the verdict's sources
//   for that episode through lib/read-from/from-verdict.ts#readFromOfVerdict (kind, tells from `shows`, site), every fan
//   scan's lineage rewritten as the curation asks (who uploaded it, the site, the day, how the chapter was matched),
//   and the verifier's own pages where the curated value rests on them (verdict column: the report).
// - the live maps, edited in place in the same commit: lib/rulings/reviewed-specials.ts loses 165790 (ask 35);
//   lib/rulings/related-works.ts: 20811's note (ask 38), 110640's reason (ask 43), 18397's note (ask 44), and the same
//   stale words on the-prince-of-tennis x 20942 (the dry run reads that the database holds houkago-no-ouji-sama).
// WORDS OF MINE, NOT A VERDICT'S (put to the session): ep 66's "104 (to the Armored Titan rising again)" is written
// "104 (up to ...)", since lib/coverage.ts#spanReadings reads "to ..." as the whole chapter and "up to" as an opening
// share (verify/attack-on-titan-a.md, ep 66); the shares of 118 open "its opening:" and "the rest:" (the curation's
// "118's opening" and "the rest of 118") so the walk reads 118 finished after ep 77 and not after ep 76.
// HELD, NOT IN THIS MAP:
// - ask 2 (ep 89) and ask 28 (eps 61-63): the rows already hold the values; records only, at the batch's close.
// - asks 29, 31, 32, 33 (START seeds, retired) and ask 30's map entry, and every keep's reason (asks 5 and 21's
//   sentences among them: "from p.2" becomes "from p.3"; ep 75's "over-names 117" struck): records at the close, in
//   lib/rulings/applied/rm81-w1.ts, not here.
// - the verdict's flagged `rearranged` on eps 69, 74 and 76 and the graft on ep 49 (no ruling names them); ep 38's
//   missing anchor; the volume table's v1 "2-4"; the stored notes of eps 76, 80 and 81, which keep their words (each
//   changed position gains the one clause NOTE below).
// - the verdict's START 117 on ep 77 (my call 2 keeps 118) and its ep 75 list (refuted as incomplete).
// 2026-12-20 (RM101): `few_pages` retired with A10's and A47's five pages; the rows this package wrote as few_pages
// were moved to partially_adapted by 20261220100000, and the word here follows them. Applied; never run again (P34).
import { readFileSync } from 'node:fs';
import type { NewAnnotation, ResearchChange } from '../../lib/anchor-research-write';
import type { AnnotationCorrection } from '../../lib/annotation-research-write';
import type { ReadFromEntry, StoredEpisodeChapterRow } from '../../lib/episode-chapters';
import { readFromOfVerdict, type Unplaced } from '../../lib/read-from/from-verdict';

export const S = 'attack-on-titan';
const DIR = 'scripts/ingest/research/rm81';
export const VA = `${DIR}/out/attack-on-titan-a.json`;
export const VB = `${DIR}/out/attack-on-titan-b.json`;
export const VERIFY_A = `${DIR}/verify/attack-on-titan-a.md`;
export const CURATION = `${DIR}/CURATION.md`;
const CALL = 'RM81 wave 1 (my calls of 2026-12-20, research/rm81/CURATION.md)';

/** appended once to every changed position's note after ' | ' (anchor-research-write's `note`) */
export const NOTE = `${CALL}: re-read; END, START and sentence as curated`;

export const CHANGES: ResearchChange[] = [
  // ask 18: ep 37. START and the sentence fill a stored NULL, which the writer refuses (its header: "a stored NULL
  // START or END cannot be filled through this writer as a change"); kept, so the refusal shows in the dry run
  { series_id: S, episode: 37, field: 'end_chapter', old: '50', new: '51', why: `${CALL}, ask 18: ch 51 is in ep 37 up to Erwin's smile (fandom, programming-cafe, the track); only its closing scene is ep 38's (A4)` },
  { series_id: S, episode: 37, field: 'start_chapter', old: null, new: '50', why: `${CALL}, ask 18: the episode opens on ch 50` },
  { series_id: S, episode: 37, field: 'chapters_adapted', old: null, new: "50, 51 (from the return over the Wall to Hange's Ragako report and Erwin's smile)", why: `${CALL}, ask 18` },
  // ask 30 with the repairs on eps 66 and 67: one package; ep 66 lands whole at the manual tier (P8)
  { series_id: S, episode: 66, field: 'chapters_adapted', old: '102-104', new: '102-103, 104 (up to the Armored Titan rising again)', why: `${CALL}, ask 30's repair: ep 66 stops at Reiner rising as the Armored Titan; ep 67 opens on ch 104's last pages ("up to": an opening share, verify/attack-on-titan-a.md)` },
  { series_id: S, episode: 67, field: 'start_chapter', old: '105', new: '104', why: `${CALL}, ask 30: a leading partial of ch 104, about 8 story pages (A10)` },
  { series_id: S, episode: 67, field: 'chapters_adapted', old: '105', new: "104 (from Eren's punch to the risen Armored Titan to the chapter's end: Reiner pulls the Jaw Titan away, Eren and Mikasa leave, Gabi takes up a rifle), 105", why: `${CALL}, ask 30's repair` },
  // ask 25: ep 68
  { series_id: S, episode: 68, field: 'end_chapter', old: '106', new: '107', why: `${CALL}, ask 25: ch 107's present-day scenes are ep 68's (A4)` },
  { series_id: S, episode: 68, field: 'chapters_adapted', old: '106', new: "106, 107 (its present-day scenes: Nicolo and the Braus family at Sasha's grave, Yelena's serums and her detention, Zeke taken to the Titan forest)", why: `${CALL}, ask 25` },
  // ask 27: ep 74
  { series_id: S, episode: 74, field: 'end_chapter', old: '114', new: '115', why: `${CALL}, ask 27: ch 115's memory block, more than 5 pages, is ep 74's (A4)` },
  { series_id: S, episode: 74, field: 'chapters_adapted', old: '114', new: "114, 115 (Zeke's dying memories: Ksaver's royal-blood workaround, inheriting the Beast Titan, learning of Eren and meeting him in Marley; told before ch 114's closing explosion)", why: `${CALL}, ask 27` },
  // ep 75 (repairs, as curated): both fill a stored NULL, refused as ep 37's are
  { series_id: S, episode: 75, field: 'start_chapter', old: null, new: '115', why: `${CALL}: ep 75 opens on ch 115's present-day scenes after ep 74's END 115` },
  { series_id: S, episode: 75, field: 'chapters_adapted', old: null, new: '115 (present-day scenes, and the closing cell scene: Eren appears to Gabi), 116, 117 (p.1)', why: `${CALL}: the verifier's ep 75 list (117 p.1 on the track and the scan; 115's cell scene on the wiki)` },
  // ep 76 (ask 3), 118 split again: its opening only
  { series_id: S, episode: 76, field: 'chapters_adapted', old: '115 (paths flashback), 117-118', new: "115 (its late scenes, relocated: Hange finds Levi; Zeke steps out healed and tells of the Paths), 117 (to Reiner running Eren through with the spike), 118 (its opening: Onyankopon frees the Survey Corps, their debate, to the silence after Armin's suggestion)", why: `${CALL}, ask 3: ep 76 holds 118's opening only (the verifier refuted "its prison scenes")` },
  // ep 77 (ask 4): START stays 118 (my call 2), END 118, the list in screen order
  { series_id: S, episode: 77, field: 'end_chapter', old: '119', new: '118', why: `${CALL}, ask 4: ch 119's two pages are a trailing scrap ep 78 starts on (A47)` },
  { series_id: S, episode: 77, field: 'chapters_adapted', old: '117 (tail sliver), 118, 119 (part)', new: "118 (the rest: they agree to save Eren, the cells opened, Mikasa's scarf), 117 (from Reiner pinning Eren to Zeke's arrival, about seven pages), 119 (pp.1-2)", why: `${CALL}, ask 4 and my call 2: the episode opens on 118 with substance and finishes it; 117's close follows; 119 pp.1-2 (the verifier's p.2)` },
  // ask 7: ep 80, 124 kept as a one-source partial (my call 3)
  { series_id: S, episode: 80, field: 'end_chapter', old: '124', new: '123', why: `${CALL}, ask 7: ep 80 ends on ch 123's last scene; 124's p.1 stays in the list (A47's existence clause)` },
  { series_id: S, episode: 80, field: 'chapters_adapted', old: '121 (end), 122, 123 (second half), 124 (opening)', new: "121 (end), 122, 123 (its closing present-day scenes: Mikasa and Armin in Shiganshina's ruins, Eren's declaration to all Subjects of Ymir), 124 (p.1, one source)", why: `${CALL}, ask 7 and my call 3` },
  // ask 13: ep 86
  { series_id: S, episode: 86, field: 'end_chapter', old: '130', new: '129', why: `${CALL}, ask 13: ch 130's pp.1-4 are a post-credits scrap ep 87 starts on (A47)` },
  { series_id: S, episode: 86, field: 'chapters_adapted', old: '129, 130 (first part)', new: '129, 130 (pp.1-4, the post-credits scene: Hange and Annie on the ship)', why: `${CALL}, ask 13` },
  // ep 87 (repair, with ask 15)
  { series_id: S, episode: 87, field: 'chapters_adapted', old: '123 (first half, relocated flashback), 130 (remainder)', new: '123 (its Marley flashback, relocated), 130 (from p.5)', why: `${CALL}, asks 13 and 15's repair: ch 123's flashback is most of the chapter; ch 130 from p.5` },
];

/** A41: ep 77 lists 117 below its START 118; the reorder is ruled in the same plan */
export const ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 77, kind: 'rearranged', chapters: '117', note: `${CALL}: ep 77 opens on the rest of ch 118 and then shows ch 117's close (Reiner pins Eren, the torn jaw, Zeke's arrival), about seven pages, below its START 118 (my call 2)`, why: 'chapter 117 sits below START 118 on ep 77: a rearrangement, not a skip (A41)' },
];

/** asks 14 and 15: the stored rearranged rows (origin research) corrected, never upserted over */
export const CORRECTIONS: AnnotationCorrection[] = [
  { series_id: S, episode: 80, kind: 'rearranged', untrue: "adapts 123's second half; first half deferred to ep 87's cold open", chapters: '123 (its closing present-day scenes only)', words: `${CALL}, ask 14: ep 80 adapts only ch 123's present-day close (the ruins, Eren's declaration); its Marley flashback, most of the chapter, is ep 87's cold open`, why: `${CALL}, ask 14: not a half (the scan has the present day back by image 36 of 46)`, restsOn: [] },
  { series_id: S, episode: 87, kind: 'rearranged', untrue: "finale opens with ch 123's relocated first half before finishing 130", chapters: '123 (its Marley flashback) + 130 (from p.5)', words: `${CALL}, ask 15: ep 87 cold-opens on ch 123's Marley flashback, the part ep 80 skipped, then adapts ch 130 from p.5`, why: `${CALL}, ask 15: ch 130's pp.1-4 are ep 86's post-credits scene`, restsOn: [] },
];

// ---------------------------------------------------------------------------------------------------------------
// The sources (R32)

type VerdictSource = { url: string; quote?: string; shows: string; lineage: string };
type Verdict = { rulings: { ask: number; sources: VerdictSource[] }[]; repairs: { episode: number; field: string; sources: VerdictSource[] }[] };
const verdictA = (): Verdict => JSON.parse(readFileSync(VA, 'utf8')) as Verdict;

/** each scan the verdict read, by its address: the chapter and how it was matched (verify/attack-on-titan-a.md: chs 104
 * and 123 by their events, 117 by its title page on story p.2, the rest by their printed title pages) */
export const SCANS: Readonly<Record<string, { chapter: number; matched: string }>> = {
  'https://weebcentral.com/chapters/01J76XYYRQ1Q63HWDE4R64390B': { chapter: 104, matched: "by its events against the wiki's chapter page (no title page opened)" },
  'https://weebcentral.com/chapters/01J76XYZWPJ64SB22EY2ZQ50MJ': { chapter: 115, matched: 'by its printed title page' },
  'https://weebcentral.com/chapters/01J76XYZWPVNMTTYVP9YST06VJ': { chapter: 117, matched: 'by its title page, on story p.2' },
  'https://weebcentral.com/chapters/01J76XYZ4428GQKCW56Q3M6YW9': { chapter: 119, matched: 'by its printed title page' },
  'https://weebcentral.com/chapters/01J76XZ1AYGVC7C9HVD2V8SADE': { chapter: 123, matched: "by its events against the wiki's chapter page (no title page opened)" },
  'https://weebcentral.com/chapters/01J76XZ1QTRTDHD3JJRH1EHCSN': { chapter: 130, matched: 'by its printed title page ("Episode 130: The Dawn of Humanity")' },
  'https://hot.planeptune.us/manga/Shingeki-No-Kyojin/0117-001.png': { chapter: 117, matched: 'by its title page, on story p.2 (0117-002: "Episode 117: Judgment")' },
  'https://hot.planeptune.us/manga/Shingeki-No-Kyojin/0117-039.png': { chapter: 117, matched: 'by its title page, on story p.2 (0117-002: "Episode 117: Judgment")' },
  'https://hot.planeptune.us/manga/Shingeki-No-Kyojin/0119-006.png': { chapter: 119, matched: 'by its printed title page' },
};
/** the curation's lineage for a fan scan: who uploaded it, the site, the day, how the chapter was matched */
export const scanLineage = (url: string): string => {
  const s = SCANS[url];
  return `fan scan: the Kodansha USA English digital edition as uploaded (badged official; the vol 34 colophon credits the rip to danke-Empire, batch26/SCAN-CALIBRATION.md §A), weebcentral.com, read 2026-12-19; chapter ${s.chapter} matched ${s.matched}`;
};

const WIKI = 'https://attackontitan.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=';
const WIKI_LINEAGE = 'attackontitan.fandom.com (Attack on Titan Wiki editors), its MediaWiki API (wikitext), read 2026-12-19 by the verifier';
/** the verifier's own pages, where a curated value rests on what the verdict did not read (verify/attack-on-titan-a.md) */
export const VERIFIER_SOURCES: Readonly<Record<number, VerdictSource[]>> = {
  75: [
    { url: `${WIKI}Above%20and%20Below%20%28Episode%29`, shows: "Ep 75 holds ch 115's closing cell scene: \"In a prison cell, Gabi Braun is surprised when Eren Jaeger appears\".", lineage: WIKI_LINEAGE },
    { url: 'https://hot.planeptune.us/manga/Shingeki-No-Kyojin/0117-001.png', shows: 'Ch 117\'s p.1 ("...It\'s begun. The Titans... have started to move.") is ep 75\'s last beat (the track at 20:58-21:01).', lineage: '' },
  ],
  77: [
    { url: 'https://hot.planeptune.us/manga/Shingeki-No-Kyojin/0117-039.png', shows: "Ch 117's close in ep 77 runs from the pin (0117-039) to Zeke's arrival (0117-045): at least seven pages.", lineage: '' },
    { url: 'https://hot.planeptune.us/manga/Shingeki-No-Kyojin/0119-006.png', shows: 'Ch 119\'s story p.2 ("The last person in the world who should have that power... is you, Eren.") is in ep 77 (the track at 21:48-21:51): its share is pp.1-2.', lineage: '' },
  ],
  80: [
    { url: `${WIKI}Thaw%20%28Chapter%29`, shows: 'Ch 124\'s page names its anime episodes "From You, 2,000 Years Ago … Thaw": the one lineage for 124 p.1 in ep 80 (a wordless page, unsettled by eye).', lineage: WIKI_LINEAGE },
  ],
};

/** which of the verdict's rulings and repairs speak of each episode's list */
export const SOURCES_OF: Readonly<Record<number, { asks: number[]; repairs: boolean }>> = {
  37: { asks: [18], repairs: false },
  66: { asks: [], repairs: true },
  67: { asks: [30], repairs: true },
  68: { asks: [25], repairs: false },
  74: { asks: [27], repairs: false },
  75: { asks: [21], repairs: true },
  76: { asks: [3], repairs: false },
  77: { asks: [4], repairs: false },
  80: { asks: [7, 14], repairs: false },
  86: { asks: [13], repairs: false },
  87: { asks: [15], repairs: true },
};

/** an episode's sources as read-from entries: the verdict's (then the verifier's), each scan's lineage as the curation
 * asks and its chapter set; what readFromOfVerdict could not place is returned, never dropped silently */
export function sourcesOf(episode: number): { entries: ReadFromEntry[]; unplaced: Unplaced[] } {
  const v = verdictA(), want = SOURCES_OF[episode];
  const fix = (s: VerdictSource): VerdictSource => (SCANS[s.url] ? { ...s, lineage: scanLineage(s.url) } : s);
  const fromVerdict = [
    ...v.rulings.filter((r) => want.asks.includes(r.ask)).flatMap((r) => r.sources),
    ...(want.repairs ? v.repairs.filter((r) => r.episode === episode).flatMap((r) => r.sources) : []),
  ].map(fix);
  const a = readFromOfVerdict(fromVerdict, { writtenBy: 'manual', verdict: VA });
  const b = readFromOfVerdict((VERIFIER_SOURCES[episode] ?? []).map(fix), { writtenBy: 'manual', verdict: VERIFY_A });
  const seen = new Set(a.entries.map((e) => `${e.url}\t${e.kind}`));
  const entries = [...a.entries, ...b.entries.filter((e) => !seen.has(`${e.url}\t${e.kind}`))].map((e) => (e.url && SCANS[e.url] ? { ...e, chapter: SCANS[e.url].chapter } : e));
  return { entries, unplaced: [...a.unplaced, ...b.unplaced.map((u) => ({ ...u, index: -u.index }))] };
}

// ---------------------------------------------------------------------------------------------------------------
// The chapter rows: one a segment of the ruled sentence, in its order; the extent as lib/coverage.ts#spanReadings
// reads the segment (whole, a share, a relocated scene); a page count resting on the scan says so

const SCAN_ONLY = 'pages: fan scan only (medium)';
type Extent = StoredEpisodeChapterRow['extent'];
const row = (episode: number, seq: number, chapter: number, extent: Extent, note: string | null, verdict = VA, pages: [number | null, number | null] = [null, null]): StoredEpisodeChapterRow =>
  ({ series_id: S, episode, watch_position: null, seq, work: null, volume: null, chapter, extent, story_weight: null, pages_from: pages[0], pages_to: pages[1], reshown: false, first_episode: null, note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict });

export const ROWS: Readonly<Record<number, StoredEpisodeChapterRow[]>> = {
  37: [row(37, 1, 50, 'whole', null), row(37, 2, 51, 'partially_adapted', "from the return over the Wall to Hange's Ragako report and Erwin's smile; its closing scene (the new Squad Levi at the hideout) is ep 38's")],
  66: [row(66, 1, 102, 'whole', null), row(66, 2, 103, 'whole', null), row(66, 3, 104, 'partially_adapted', `up to the Armored Titan rising again (image 35 of 43); the last pages open ep 67; ${SCAN_ONLY}`)],
  67: [row(67, 1, 104, 'partially_adapted', `from Eren's punch to the chapter's end, about 8 story pages (images 36-42); ${SCAN_ONLY}`), row(67, 2, 105, 'whole', null)],
  68: [row(68, 1, 106, 'whole', null), row(68, 2, 107, 'partially_adapted', "its present-day scenes (Sasha's grave, Yelena's serums and her detention, Zeke taken to the Titan forest); its cell talk and flashback open ep 69")],
  74: [row(74, 1, 114, 'whole', null), row(74, 2, 115, 'partially_adapted', "Zeke's dying memories, told before ch 114's closing explosion; its present-day scenes are ep 75's")],
  75: [row(75, 1, 115, 'partially_adapted', 'present-day scenes, and the closing cell scene: Eren appears to Gabi'), row(75, 2, 116, 'whole', null), row(75, 3, 117, 'partially_adapted', `p.1 (the track; the scan); ${SCAN_ONLY}`, VERIFY_A, [1, 1])],
  76: [
    row(76, 1, 115, 'moved_scene', 'its late scenes, relocated: Hange finds Levi; Zeke steps out healed and tells of the Paths'),
    row(76, 2, 117, 'partially_adapted', 'to Reiner running Eren through with the spike; its close is ep 77\'s'),
    row(76, 3, 118, 'partially_adapted', "its opening: Onyankopon frees the Survey Corps, their debate, to the silence after Armin's suggestion", CURATION),
  ],
  77: [
    row(77, 1, 118, 'partially_adapted', "the rest: they agree to save Eren, the cells opened, Mikasa's scarf; finishes the chapter", CURATION),
    row(77, 2, 117, 'partially_adapted', `from Reiner pinning Eren to Zeke's arrival, about seven pages; ${SCAN_ONLY}`, CURATION),
    row(77, 3, 119, 'partially_adapted', `pp.1-2 (the verifier's p.2); ${SCAN_ONLY}`, VERIFY_A, [1, 2]),
  ],
  80: [
    row(80, 1, 121, 'partially_adapted', 'its end'),
    row(80, 2, 122, 'whole', null),
    row(80, 3, 123, 'partially_adapted', "its closing present-day scenes: Mikasa and Armin in Shiganshina's ruins, Eren's declaration; its Marley flashback is ep 87's"),
    row(80, 4, 124, 'partially_adapted', 'p.1, one source (the wiki\'s chapter page); a wordless page, unsettled by eye', CURATION, [1, 1]),
  ],
  86: [row(86, 1, 129, 'whole', null), row(86, 2, 130, 'partially_adapted', `pp.1-4, the post-credits scene: Hange and Annie on the ship; ${SCAN_ONLY}`, VA, [1, 4])],
  87: [row(87, 1, 123, 'moved_scene', 'its Marley flashback, relocated: the part ep 80 skipped'), row(87, 2, 130, 'partially_adapted', `from p.5; ${SCAN_ONLY}`, VA, [5, null])],
};

/** the curated map edits of this series the dry run reads (lib/rulings/; written by the heal's sync-related-works) */
export const MAP_EDITS = {
  reviewedRemoved: [`${S}:165790`],
  relatedNotes: [
    { series_id: S, anilist_id: 20811, ask: 38 },
    { series_id: S, anilist_id: 110640, ask: 43 },
    { series_id: S, anilist_id: 18397, ask: 44 },
    { series_id: 'the-prince-of-tennis', anilist_id: 20942, ask: 38, needsSeries: 'houkago-no-ouji-sama' },
  ],
} as const;
