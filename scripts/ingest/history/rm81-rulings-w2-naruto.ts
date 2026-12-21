// RM81 wave 2, Naruto: one package for both halves (CURATION-W2.md ▸ Naruto (a) and Naruto (b), curated together, read
// again under RM101's edges, its section "Read again under RM101"). The research: out/naruto-a.json (eps 37-100) and
// out/naruto-b.json (eps 107-135); the second reads: verify/naruto-a.md and verify/naruto-b.md. Every `old` is the
// database's of 2026-12-20 (stored.ts). Each list names the verdict file its sources come from (W2List.verdict).
// WHAT LANDS, item by item:
// - ep 87: END 151 -> 152, the list `151, 152` (ch 152 whole: its last story page airs; the verdict's "p.1-18" refuted).
// - ep 67: START 113 (a stored NULL filled), the list `113, 114` (ch 114 whole: the verdict's "p.1-18" refuted).
// - ep 94: START 165 STAYS (call 5); the list with 165's share as p.14-19 (the last tier of p.14 is first shown here).
// - ep 57: START 95, the list in chapter order {95 (p.6-12), 96 (its opening)}; no rearranged (the verdict's repair on
//   ep 57 is not taken).
// - ep 62: END 105 -> 104, START 103, `103, 104`. Ep 80: END 138 -> 139, START 138, `138, 139`, ch 139's row naming
//   Narutopedia's ep 83 field (139 there too, unsized, one lineage).
// - ep 37: START 64, `64, 65 (p.1-14 …)` with the top of p.15 named. Ep 47: START 79 (the closing share of 79, RM101 rule
//   1; the verdict said 80), the folios cited. Ep 100: START 179, its share cited by folio (158 on), not image number.
// - ep 38: a FIRST POSITION, START 65 (RM101 rule 1; the verdict said 66), END 67; its stored partial {65-67} corrected
//   to {65, 67} (ask 24).
// - eps 52-55: FIRST POSITIONS 90, 91, 91-92 (START 91 by rule 1; the verdict said 92), 93; partial {89-93} corrected to
//   {91} on eps 53 and 54 (ask 23), retired on eps 52 and 55 (A45, lib/rulings/retired-annotations.ts).
// - ep 98: the list `172, 173 (its opening …), 174 (p.1-7 …)`; its hand-set continue 175 released to the walk at 174
//   AFTER the package and its heal (continuesAfter: the walk reads 174 only once this list lands; ask 7).
// - ep 97: graft {} retired (A45), nothing in its place (call 4).
// - ep 114: START 189 stays (call 5), the curated list character for character.
// - ep 107: the curated list, 173's share worded "the rest:" so the walk reads it as the rows do (ask 6's finding: ep 107
//   holds 173's later scenes), 184 a moved scene (pulled forward, ch 184's trivia); START 173 -> 172 by RM101 rule 1
//   (172 p.11-12 is first shown here, in story order). Its rearranged annotation's chapters corrected (ask 31).
// - ep 117: the curated list. Eps 134/135: ep 134 a FIRST POSITION 232-234, its partial {231-238} retired (A45); ep 135
//   START 235 (a stored NULL filled), its list, partial {231-238} corrected to {238} (ask 32).
// - ADDED BY THE SESSION (2026-12-20): the untrue words in two notes, which w2-package.ts can now correct on a position
//   the plan also changes: ep 80's "(Hiruzen's funeral is 138)" (the funeral is ch 139, ask 13) and ep 94's "majority of
//   165 here" (165 p.1-13 are ep 93's, the second read).
// NOT LANDED HERE:
// - eps 92-93, ep 74 (queued for wave 3), ep 99 (a watch), the Gelel note, the films and the records (asks 3, 5, 8, 11,
//   12, 18, 22, 25-30, 33, 35-45, kept or retired seeds: written at the batch's close).
// - volumes: never typed (the boundary table's at a new END, else the stored one).
// - the verdicts' "walk" continues (the healer derives them, C2, C6).
import type { AnnotationCorrection } from '../lib/annotation-research-write';
import type { FirstPosition, NoteCorrection } from '../lib/anchor-research-write';
import type { Mark, Verdict, W2List, W2Package } from '../research/rm81/w2-package';
import { makeRows, position, readVerdict, sourcesOf } from '../research/rm81/w2-package';

export const S = 'naruto';
const VA = readVerdict('scripts/ingest/research/rm81/out/naruto-a.json');
const VB = readVerdict('scripts/ingest/research/rm81/out/naruto-b.json');
const rowsA = makeRows(S, VA.path), rowsB = makeRows(S, VB.path);
const CALL = 'RM81 wave 2 (my rulings of 2026-12-20; the edges by RM101)';

// ───────────────────────────── the sentences ─────────────────────────────
const EP37 = "64, 65 (p.1-14 and the top of p.15: the Third Hokage's address on the exam's true purpose, to Hayate's arrival and his request before the exam)";
const EP38 = '65 (closing pages, p.15-19: Hayate announces the preliminaries; Kabuto withdraws), 66, 67 (its opening: Kakashi\'s warning, the match\'s start, Yoroi draining Sasuke\'s chakra)';
const EP47 = "79 (closing pages, p.16-19 from folio 138: Neji shows Hinata her chakra points were sealed from the start, and his ultimatum), 80, 81 (p.1-8, to folio 170: Lee stops Naruto, Hinata is rushed to the medics, Naruto's oath on her blood)";
const EP52 = '90';
const EP53 = "91 (all but its closing scene: Jiraiya takes Naruto on, removes the seal and ends the day's training)";
const EP54 = "91 (closing scene: Dosu's attack on Gaara), 92";
const EP55 = '93';
const EP57 = "95 (p.6-12: the Kazekage's orders to Baki's team in Sunagakure), 96 (its opening: Gamabunta, from Naruto on his head to the hospital)";
const EP62 = '103, 104';
const EP67 = '113, 114';
const EP80 = '138, 139';
const EP87 = '151, 152';
const EP94 = "165 (closing pages, p.14-19: Jiraiya's plea that Tsunade treat his condition, his orders to Naruto, the snakes and Gamakichi summoned), 166, 167";
const EP98 = "172, 173 (its opening: Tsunade's examination of Lee and her verdict that he give up being a ninja), 174 (p.1-7: Naruto's lunch with Iruka)";
const EP100 = "179 (its Lee scenes, folio 158 on: Lee's memories of meeting Guy, and Guy's visit), 180";
const EP107 = "172 (p.11-12), 173 (the rest: Team 10's lunch, Sasuke's brooding, the Sound Four sent out), 174, 175, 184 (a part: Tsunade and Lee's surgery scene)";
const EP114 = "189 (p.14-19), 190, 191 (opening: Jirōbō's death and Chōji's collapse)";
const EP117 = "196, 197, 198 (opening: Kidōmaru's last words and Neji's collapse)";
const EP134 = '232, 233, 234';
const EP135 = "235, 236 (a part: Shikamaru's visit and Naruto's apology to Sakura), 237, 238 (a part: its opening at Orochimaru's base and its closing Akatsuki meeting)";

// ───────────────────────────── the row marks ─────────────────────────────
const CLOSES: Mark = { closes: true };
const MARKS: Readonly<Record<number, Readonly<Record<number, Mark>>>> = {
  38: { 65: CLOSES },
  47: { 79: CLOSES },
  54: { 91: CLOSES },
  80: { 139: { note: "Narutopedia's ep 83 page also lists ch 139 (Jiraiya recalling his time under the Third), unsized and one lineage; END 139 is ep 80's" } },
  94: { 165: CLOSES },
  // 173: ep 98 aired its opening, ep 107 its later scenes (out/naruto-a.json ask 6's finding); 184: the surgery talk,
  // "moved to episode 107" (ch 184's trivia, the stored note), a later scene pulled forward
  107: { 173: CLOSES, 184: { extent: 'moved_scene' } },
};

const list = (v: Verdict, episode: number, sentence: string, from: { asks?: number[]; repairs?: number[] }): W2List => ({
  episode, sentence, marks: MARKS[episode], rows: (v === VA ? rowsA : rowsB)(episode, sentence, MARKS[episode]), sources: sourcesOf(v, from), ...(v === VB ? { verdict: VB.path } : {}),
});

// ───────────────────────────── the first positions ─────────────────────────────
const first = (episode: number, sentence: string, start: string, end: string, why: string): FirstPosition => ({ series_id: S, episode, sentence, start, end, why: `${CALL}: ${why}` });
const FIRSTS: FirstPosition[] = [
  first(38, EP38, '65', '67', "ask 24 and its repair: ep 38 opens on ch 65's closing pages, first shown here (RM101 rule 1: START 65, not the verdict's 66), and ends in ch 67 on Yoroi draining Sasuke's chakra"),
  first(52, EP52, '90', '90', "ask 23: ep 52 adapts ch 90 (its opening re-shows ch 89's last beat, not a row)"),
  first(53, EP53, '91', '91', "ask 23: ep 53 adapts ch 91 to Jiraiya ending the day's training; its closing scene is ep 54's"),
  first(54, EP54, '91', '92', "ask 23: ep 54 opens on ch 91's closing Dosu-Gaara scene, first shown here (RM101 rule 1: START 91, not the verdict's 92), and adapts ch 92"),
  first(55, EP55, '93', '93', 'ask 23: ep 55 adapts ch 93 with original scenes around it'),
  first(134, EP134, '232', '234', "ask 32's repair: ep 134 opens on ch 232's first story page (folio 108) and ends on ch 234's last beat; no chapter is split with ep 135"),
];

// ───────────────────────────── the annotations ─────────────────────────────
const fix = (episode: number, kind: AnnotationCorrection['kind'], untrue: string, chapters: string, words: string, why: string): AnnotationCorrection =>
  ({ series_id: S, episode, kind, untrue, chapters, words: `${CALL}: ${words}`, why: `${CALL}: ${why}`, restsOn: [] });
const TRAINING = 'training-month eps ~1 ch each with anime-original padding; position maps loosely';
const CORRECTIONS: AnnotationCorrection[] = [
  fix(38, 'partial', 'sources disagree on endpoint (66 vs 67) — not anchored', '65, 67', "ch 65 is split with ep 37 (its p.1-14 there, p.15-19 here) and ch 67 with ep 39 (it stops on Yoroi draining Sasuke's chakra; ep 39 finishes it)", 'ask 24: the endpoint is 67 and the episode is anchored'),
  fix(53, 'partial', TRAINING, '91', "ch 91 is split between ep 53 (to Jiraiya ending the day's training) and ep 54 (its closing scene, Dosu's attack on Gaara)", 'ask 23: eps 52-55 adapt one chapter each; only ch 91 is split'),
  fix(54, 'partial', TRAINING, '91', "ch 91 is split between ep 53 (to Jiraiya ending the day's training) and ep 54 (its closing scene, Dosu's attack on Gaara)", 'ask 23: eps 52-55 adapt one chapter each; only ch 91 is split'),
  fix(107, 'rearranged', 'hospital-rooftop fight adapts pre-108 chapters + ch 184 graft', "172 (p.11-12), 173-175, 184 (a part: Tsunade and Lee's surgery scene)", "the hospital-rooftop episode rewinds behind ep 100's END 180 to ch 172's last lunch pages, the rest of 173, 174 and 175, with ch 184's surgery scene pulled forward", "ask 31: ch 172's pp.11-12 open the episode's lunch, and only ch 184's surgery talk is here (its Sound Four half is ep 111's)"),
  fix(135, 'partial', 'ep 134 ends mid-235; ep 135 re-opens in 235 → 238', '238', "ch 238 is split between ep 135 (Sasuke at Orochimaru's base, the Akatsuki meeting) and ep 220 (the Konoha farewell and Naruto's departure); ep 134 ends on ch 234's last beat", 'ask 32: no chapter is split between eps 134 and 135; ch 238 is'),
];

const NOTES: NoteCorrection[] = [
  { series_id: S, episode: 80, field: 'note', untrue: "(Hiruzen's funeral is 138)", words: "(the Third Hokage's funeral is ch 139; RM81 wave 2, ask 13: Narutopedia's chapter page and the Hulu Japanese track)", why: `${CALL}, ask 13: the funeral is ch 139, which is why ep 80 ends on 139`, restsOn: ['chapter'] },
  { series_id: S, episode: 94, field: 'note', untrue: 'majority of 165 here', words: "ch 165's closing pages here, from p.14's last tier; p.1-13 are ep 93's (RM81 wave 2, ask 4 and its second read)", why: `${CALL}, ask 4: the note's share of 165 no longer stands`, restsOn: ['start_chapter'] },
];

export const PACKAGE: W2Package = {
  series: S, name: 'naruto', verdict: VA.path,
  note: "RM81 wave 2 (2026-12-20): the list from Narutopedia's episode field, the Hulu Japanese track and the fan scan's pages (out/naruto-a.json, out/naruto-b.json); START and END read from its rows (A10, A47 as ruled 2026-12-20)",
  noteCorrections: NOTES,
  changes: [
    ...position(S, 37, `${CALL}, ask 16: ep 37 adapts ch 64 and ch 65 to p.14 and the top of p.15 (its opening poem re-shows ep 36's close, not a row)`, { start: [null, '64'], sentence: [null, EP37] }),
    ...position(S, 47, `${CALL}, ask 17: ep 47 opens on ch 79's closing pages (p.16-19, first shown here: START 79 by RM101 rule 1) and ends on Naruto's oath, ch 81 p.8`, { start: [null, '79'], sentence: [null, EP47] }),
    ...position(S, 57, `${CALL}, ask 19: ch 95's p.6-12 first air in ep 57, in chapter order before ch 96's opening (START 95; no rearranged)`, { start: [null, '95'], sentence: [null, EP57] }),
    ...position(S, 62, `${CALL}, ask 20: ep 62 ends on Genma's "Winner, Naruto Uzumaki", ch 104; ch 105's cheering opens ep 63`, { end: ['105', '104'], start: [null, '103'], sentence: [null, EP62] }),
    ...position(S, 67, `${CALL}, ask 21: ep 67 adapts ch 113 and ch 114 whole ("Commence operation!!!" is ch 114's last story page and airs here)`, { start: [null, '113'], sentence: [null, EP67] }),
    ...position(S, 80, `${CALL}, ask 13: the Third's funeral is ch 139, so ep 80 ends on 139`, { end: ['138', '139'], start: [null, '138'], sentence: [null, EP80] }),
    ...position(S, 87, `${CALL}, ask 2: ep 87 airs ch 152 to its last story page (folio 165); ch 153 opens ep 88`, { end: ['151', '152'], sentence: ['151', EP87] }),
    ...position(S, 94, `${CALL}, ask 4: ep 94's first new lines are ch 165 p.14's last tier, so START 165 stands (call 5)`, { sentence: ['165, 166, 167', EP94] }),
    ...position(S, 98, `${CALL}, ask 6: ep 98 holds ch 172, the opening of 173 (Lee's diagnosis) and 174's p.1-7 (Iruka's lunch); the rest is ep 107's`, { sentence: ['172, 173, 174', EP98] }),
    ...position(S, 100, `${CALL}, ask 14: ep 100 adapts ch 179's Lee scenes (folio 158 on) and ch 180; 179's Sound Four pages are ep 109's`, { start: [null, '179'], sentence: [null, EP100] }),
    ...position(S, 107, `${CALL}, ask 31 and its repair: ep 107 opens its lunch on ch 172's pp.11-12, first shown here in story order (START 172 by RM101 rule 1), and pulls ch 184's surgery scene forward`, { start: ['173', '172'], sentence: ['173-175, 184', EP107] }),
    ...position(S, 114, `${CALL}, asks 34 and 26: ep 114's share of ch 189 starts on p.14 (the second read), so START 189 stands; ch 191 is only begun`, { sentence: ['189-191', EP114] }),
    ...position(S, 117, `${CALL}, ask 27's repair: ch 198 is only begun in ep 117; its rest opens ep 118`, { sentence: ['196-198', EP117] }),
    ...position(S, 135, `${CALL}, asks 15 and 32: ep 135 opens on ch 235's first beat; ch 238 is split with ep 220`, { start: [null, '235'], sentence: [null, EP135] }),
  ],
  firsts: FIRSTS,
  corrections: CORRECTIONS,
  lists: [
    list(VA, 37, EP37, { asks: [16] }),
    list(VA, 38, EP38, { asks: [24], repairs: [38] }),
    list(VA, 47, EP47, { asks: [17] }),
    list(VA, 52, EP52, { repairs: [52] }),
    list(VA, 53, EP53, { repairs: [53] }),
    list(VA, 54, EP54, { repairs: [54] }),
    list(VA, 55, EP55, { repairs: [55] }),
    list(VA, 57, EP57, { asks: [19] }),
    list(VA, 62, EP62, { asks: [20] }),
    list(VA, 67, EP67, { asks: [21] }),
    list(VA, 80, EP80, { asks: [13] }),
    list(VA, 87, EP87, { asks: [2] }),
    list(VA, 94, EP94, { asks: [4] }),
    list(VA, 98, EP98, { asks: [6] }),
    list(VA, 100, EP100, { asks: [14] }),
    list(VB, 107, EP107, { asks: [31], repairs: [107] }),
    list(VB, 114, EP114, { asks: [34, 26], repairs: [114] }),
    list(VB, 117, EP117, { asks: [27], repairs: [117] }),
    list(VB, 134, EP134, { asks: [32], repairs: [134] }),
    list(VB, 135, EP135, { asks: [32, 15], repairs: [135] }),
  ],
  continuesAfter: [
    { action: 'release', series_id: S, episode: 98, was: 175, ruled: 174, why: `${CALL}, ask 7: with ep 98's list, ch 174 stays open after it (only p.1-7 aired), so the walk gives 174 and the hand-set 175 is released to the healer` },
    // the session's, on the census after the apply (continue_offwalk_curated 8 -> 9): ep 100's list now holds 179 in part and 180, so
    // ep 108's hand-set 181, whose note says "Ch 178-180 previously adapted in ep 100", no longer stands; ch 178 is first adapted in ep 109
    { action: 'release', series_id: S, episode: 108, was: 181, ruled: 178, why: `${CALL}: ep 100 adapts ch 179's Lee scenes and ch 180 (ask 14), never 178, which ep 109 adapts first; after ep 108 (END 177) the book opens at 178, the walk's own value, so the hand-set 181 is released to the healer` },
  ],
  retired: [{ episode: 52, kind: 'partial' }, { episode: 55, kind: 'partial' }, { episode: 97, kind: 'graft' }, { episode: 134, kind: 'partial' }],
};
