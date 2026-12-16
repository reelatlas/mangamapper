// Batch 26 wave 1, the follow-ups (RM89): my rulings of 2026-12-16 (call 47 in docs/FINDINGS.md, tenth pass), each to
// a DRY RUN I read before anything is written. My standing word with them: my early rulings rest on older logic and
// data, and where a rule of the ledger says clearly how a thing is put, the rule decides.
//   A. ajin-demi-human: the A43 graft's chapters '22-24 + later-manga material' become '22-23 + later-manga material'
//      (ch 24 is ep 14's: out/ajin-demi-human.json, flags_for_sean; batch 15's R12 already reads ep 13 as 22, 22.5 and
//      ch 23's opening beat).
//   B. blood-blockade-battlefront ep 12 is NOT in this map (round 2 of the blind read, 2026-12-16): A6 deletes a junk
//      anchor "with the honest terminal recorded on the last canon/mixed episode", and the series' season 1 is eps 1-10
//      canon with no anchor on ep 10 (the series loose), so a bare deletion leaves season 1 with no position. That goes
//      back to me; nothing is planned for B.
//   C. the stored notes the sentences applied today contradict (dry/stale-notes-w1.txt, 16 items; dry/stale-notes-
//      saint-seiya.txt, 3): each brought level with the sentence that now stands on its position. Beside them, folded in
//      unless I object (round 2): golden-kamuy 25's note and black-lagoon 8's rearranged annotation.
// Each clause says only what its verdict, its stored sentence or my ruling it names states (an appended clause stays).
// The curated map (P10), one entry an item, with the words it corrects (`untrue`, held to the stored row) and the words
// it adds. Every note keeps its words: an anchor's note or continue_note gains a clause after ' | '
// (lib/anchor-research-write.ts#planNoteAppends); an annotation keeps its kind and note and gains a clause, its chapters
// set to the sentence's (lib/annotation-research-write.ts); a kind that must not stand is A45's retirement, whose entry
// moves into lib/rulings/retired-annotations.ts only on my ruling of the dry run (the healer would remove the row at
// once). An item the verdict, the stale-notes file and the standing sentence do not settle is FOR_SEAN, with its options.
import type { AnnotationKind } from '../../lib/annotations';
import type { NoteField, RestsOn } from '../../lib/anchor-research-write';

export const FOLLOWUPS_RULED = '2026-12-16';
/** the clause every appended note opens with */
export const B26 = 'batch 26 follow-up (2026-12-16, Sean ruled, call 47)';
const W1 = 'dry/stale-notes-w1.txt', SSN = 'dry/stale-notes-saint-seiya.txt';

type Base = {
  /** 'A', 'B', or the stale-notes file's item ('w1 #3', 'ss #2') */
  item: string;
  series: string;
  episode: number;
  /** the verdict file and field the words rest on */
  source: string;
  why: string;
};
/** an anchor's note or continue_note gains `words` after ' | ' */
export type NoteItem = Base & { kind: 'note'; field: NoteField; untrue: string; words: string; restsOn: readonly RestsOn[] };
/** an annotation keeps its kind; its chapters become `chapters`, its note gains `words` */
export type AnnotationItem = Base & { kind: 'annotation'; annotation: AnnotationKind; untrue: string; chapters: string | null; words: string };
/** the kind no longer stands: A45's retirement */
export type RetireItem = Base & { kind: 'retire'; annotation: AnnotationKind };
/** A6's deletion of an anchor A1 forbids */
export type DeleteItem = Base & { kind: 'delete'; rule: 'A1' };
/** not settled: the two options and what each would say */
export type ForSean = Base & { kind: 'for_sean'; field: string; options: [string, string] };
export type FollowupItem = NoteItem | AnnotationItem | RetireItem | DeleteItem | ForSean;

const AOT = 'out/attack-on-titan.json', BL = 'out/black-lagoon.json', GK = 'out/golden-kamuy.json', KK = 'out/kamisama-kiss.json', ROK = 'out/ranking-of-kings.json', SS = 'out/saint-seiya-knights-of-the-zodiac.json';
const SSID = 'saint-seiya-knights-of-the-zodiac';

export const FOLLOWUPS: FollowupItem[] = [
  // ---- A
  { item: 'A', kind: 'annotation', series: 'ajin-demi-human', episode: 13, annotation: 'graft', untrue: '22-24', chapters: '22-23 + later-manga material', words: `${B26}: 22-24 → 22-23: ch 24 is ep 14's; ep 13 has 22, 22.5 and ch 23's opening beat (batch 15's R12)`, source: 'out/ajin-demi-human.json flags_for_sean[0]', why: "AllYourAnime's S2 ep-1 article walks ch 24 against ep 14, and its ep-13 article gives ep 13 only 22, 22.5 and a bit of 23" },
  { item: 'A', kind: 'for_sean', series: 'ajin-demi-human', episode: 12, field: "episode_annotations graft, chapters '22 (opening beat)'", source: 'out/ajin-demi-human.json flags_for_sean[0], flags_for_sean[1]', why: "the ruling names eps 12 and 13, but ep 12's graft is no longer the batch-12 words: batch 15 narrowed it to '22 (opening beat)', and its note says 'The village-arc 22-24 compression belongs to ep 13'", options: [
    `keep the chapters '22 (opening beat)' and append to the note: "${B26}: the compression ep 13 holds is 22-23; ch 24 is ep 14's"`,
    "set the chapters to '22-23 + later-manga material' as the ruling's words read (widens ep 12's narrowed graft back over ep 13's chapters)",
  ] },
  // ---- C, stale-notes-w1.txt
  { item: 'w1 #1', kind: 'note', restsOn: ['chapters_adapted'], field: 'note', series: 'attack-on-titan', episode: 89, untrue: 'chs 135-139 AND the vol-34 extended-ending pages', words: `${B26}: the vol-34 extended-ending pages are ch 139's own pages, added inside ch 139 in its volume printing, not a piece beside chs 135-139; ep 89 adapts 139 complete in that form`, source: `${AOT} lists[89].finding`, why: `${W1} #1` },
  { item: 'w1 #2', kind: 'retire', series: 'attack-on-titan', episode: 89, annotation: 'graft', source: `${AOT} lists[89].finding`, why: `${W1} #2: a graft is material from elsewhere woven in; the finding: "not a separate piece: they are chapter 139's own pages", and ep 89 adapts 139 complete, so nothing is grafted and no chapters words can stand` },
  { item: 'w1 #3', kind: 'note', restsOn: ['chapters_adapted', 'chapter'], field: 'note', series: 'black-lagoon', episode: 9, untrue: 'as-stored', words: `${B26}: 'as-stored' no longer holds: batch 26 replaced the sentence and END 4 → 3 (ch 3 up to Roberta's knife; of ch 4 only Balalaika's mobilization scene, pulled forward)`, source: `${BL} lists[9].finding, lists[9].repairs[0]`, why: `${W1} #3` },
  { item: 'w1 #4', kind: 'annotation', series: 'black-lagoon', episode: 9, annotation: 'rearranged', untrue: '2-4', chapters: '3-4', words: `${B26}: chapters 2-4 → 3-4: ch 2 is ep 8's; ep 9 has ch 3 up to Roberta's knife and ch 4's Balalaika mobilization scene, pulled forward`, source: `${BL} lists[9].finding`, why: `${W1} #4; the kind stands: ch 4's scene is placed before the chase ends` },
  { item: 'w1 #5', kind: 'note', restsOn: ['chapters_adapted'], field: 'note', series: 'black-lagoon', episode: 10, untrue: 'Rasta Blasta Parts 2-3 re-covered', words: `${B26}: ep 10 does not re-cover Parts 2-3: it has only the shares ep 9 leaves, ch 3's last beats and ch 4 from the crash into the container; ch 4's Balalaika mobilization scene aired in ep 9`, source: `${BL} lists[10].finding`, why: `${W1} #5` },
  { item: 'w1 #6', kind: 'annotation', series: 'black-lagoon', episode: 10, annotation: 'rearranged', untrue: '2-4', chapters: '3-4', words: `${B26}: chapters 2-4 → 3-4: ch 2 is ep 8's; ep 10 has ch 3's last beats and ch 4 from the crash into the container`, source: `${BL} lists[10].finding`, why: `${W1} #6; the kind stands on the stored note's own fact (the vol-1 arc aired after the Nazi and Calm Down arcs), which the finding does not touch` },
  { item: 'w1 #7', kind: 'note', restsOn: ['chapters_adapted'], field: 'note', series: 'golden-kamuy', episode: 12, untrue: 'S1 = vols 1-7 chs 1-62', words: `${B26}: ep 12 is not bounded by ch 62: after the credits it has ch 70's graveyard ambush`, source: `${GK} lists[12].finding`, why: `${W1} #7` },
  { item: 'w1 #8', kind: 'annotation', series: 'golden-kamuy', episode: 12, annotation: 'graft', untrue: '55-62 (+partial 56)', chapters: '55, 60-62 + 59 (closing scene), 70 (graveyard ambush)', words: `${B26}: chapters 55-62 (+partial 56) → the sentence's: no page puts a page of ch 56 in ep 12; the scenes stitched in are ch 59's closing scene (Ogata hands Hijikata the skin) and ch 70's graveyard ambush`, source: `${GK} lists[12].finding, flags_for_sean[0]`, why: `${W1} #8; the verdict's flag: "the note's chapters want rewording to the new sentence"` },
  { item: 'w1 #9', kind: 'note', restsOn: ['chapters_adapted', 'chapter'], field: 'note', series: 'golden-kamuy', episode: 24, untrue: 'continue 140', words: `${B26}: 'continue 140' no longer holds: ep 24 ends at sea inside ch 139, and ch 139's arrival at Karafuto opens ep 25`, source: `${GK} lists[24].finding`, why: `${W1} #9` },
  { item: 'w1 #10', kind: 'note', restsOn: ['chapters_adapted', 'chapter', 'continue_chapter'], field: 'continue_note', series: 'golden-kamuy', episode: 24, untrue: 'ep 25 opens at ch 140', words: `${B26}: ep 25 opens on ch 139's closing arrival at Karafuto, not at ch 140, though ep 25's own stored row still starts at 140 (the verdict flags it; no repair); the continue 139 stands`, source: `${GK} lists[24].finding`, why: `${W1} #10; the curated continue (139, open) agrees with the sentence and is not touched` },
  { item: 'w1 #11', kind: 'note', restsOn: ['chapters_adapted'], field: 'note', series: 'kamisama-kiss', episode: 10, untrue: 'grafts past-arc material', words: `${B26}: the 'Tomoe Becomes a Familiar' half grafts no past-arc material: its new-familiar story is the volume-thirteen omake 'Land God Mikage is worried about...?', and its opening (the cursed Tomoe, the forgetting spell) is placed in no chapter`, source: `${KK} lists[10].finding`, why: `${W1} #11` },
  { item: 'w1 #12', kind: 'annotation', series: 'kamisama-kiss', episode: 10, annotation: 'rearranged', untrue: 'The flashback half still grafts ~96-101 past-arc material', chapters: '25, 50', words: `${B26}: the flashback half grafts no part of chs 96-101 (printed after the episode aired): its new-familiar story is the volume-thirteen omake 'Land God Mikage is worried about...?', and its opening (the cursed Tomoe, the forgetting spell) is placed in no chapter`, source: `${KK} lists[10].finding, flags_for_sean[1]`, why: `${W1} #12; the chapters 25, 50 and the kind stand (ch 50's group date pulled forward)` },
  { item: 'w1 #13', kind: 'for_sean', series: 'kamisama-kiss', episode: 13, field: "episode_annotations rearranged, chapters '1-30'", source: `${KK} lists[13].finding`, why: `${W1} #13: '1-30' is no longer ep 13's (a part of ch 30 only, START 1 → 30), and nothing read says whether ep 13 itself is out of order; the row is one of the season-wide '1-30' fact on eps 1-13 (batch 11)`, options: [
    `the same kind, chapters '30', the note gaining: "${B26}: ep 13's chapter material is ch 30's festival (a part); ch 1 is ep 1's and ch 26's festival planning ep 12's"`,
    "the kind no longer stands on ep 13 (A45's retirement of ep 13's rearranged); the season's fact stays on eps 1-12",
  ] },
  { item: 'w1 #14', kind: 'annotation', series: 'ranking-of-kings', episode: 1, annotation: 'graft', untrue: '8-9 (partial)', chapters: '8, 11 (scenes pulled forward)', words: `${B26}: chapters 8-9 → 8 and 11: the Bebin-Kage exchange is from chs 8 and 11, and no page places ch 9 here; 'Domas 3-4 cut' is Domas's strand of chs 3 and 4, the chapters adapted in part`, source: `${ROK} lists[1].finding, flags_for_sean[0]`, why: `${W1} #14; the kind stands (the scenes are pulled forward)` },
  { item: 'w1 #15', kind: 'annotation', series: 'ranking-of-kings', episode: 2, annotation: 'rearranged', untrue: 'deathbed/succession flashback linearized', chapters: '8, 11-13', words: `${B26}: chapters 8-13 → 8, 11-13: of ch 8 ep 2 has only Kage's pledge, its deathbed, will and demon being ep 3's, and no page places ch 9 here`, source: `${ROK} lists[2].finding, lists[2].repairs[1]`, why: `${W1} #15; the kind stands: ep 2's chs 11-13 come before ep 3's ch 8 deathbed and chs 9-10 (ep 3's stored sentence '8 (part: the will and the demon), 9-10, 13 (tail), 14-17')` },
  { item: 'w1 #16', kind: 'note', restsOn: ['chapters_adapted'], field: 'note', series: 'ranking-of-kings', episode: 3, untrue: 'Opens by finishing the linearized deathbed/succession block', words: `${B26}: ep 3 also has ch 8's will and demon, the deathbed's own scenes (its sentence gained '8 (part: the will and the demon)')`, source: `${ROK} lists[2].finding, lists[2].repairs[1]`, why: `${W1} #16` },
  // ---- beside the 19 (round 2), folded in unless I object
  { item: 'r2 #10', kind: 'note', restsOn: [], field: 'note', series: 'golden-kamuy', episode: 25, untrue: 'continue 140', words: `${B26}: ep 24's continue is 139, not 140: ep 24 ends at sea inside ch 139, and ch 139's arrival at Karafuto opens this episode`, source: `${GK} lists[24].finding`, why: "the same contradiction as w1 #9 (stale-notes-w1.txt's 'Outside the twelve positions'); the words speak of ep 24's values, which an append on ep 25 does not hold" },
  { item: 'r2 #12', kind: 'annotation', series: 'black-lagoon', episode: 8, annotation: 'rearranged', untrue: '2-4', chapters: '2', words: `${B26}: chapters 2-4 → 2: ep 8's sentence is ch 2, chs 3 and 4 being eps 9 and 10's`, source: "the stored sentences: ep 8 '2'; ep 9 '3 (up to Roberta's knife in the car's trunk), 4 (Balalaika's mobilization scene, pulled forward)'; ep 10 '3 (rest: Dutch fires, Roberta on the roof, the dead end), 4 (the rest, from the crash into the container)'; the verdict says nothing of ep 8", why: "w1 #4 and #6 tell eps 9 and 10 'ch 2 is ep 8's'; the kind stands on the note's own fact (the vol-1 arc moved after the Nazi and Calm Down arcs). Ep 8's sentence '2' carries batch 10-12's 'as-stored' mark (black-lagoon 8's note)" },
  // ---- C, stale-notes-saint-seiya.txt
  { item: 'ss #1', kind: 'note', restsOn: ['chapters_adapted', 'chapter'], field: 'note', series: SSID, episode: 43, untrue: 'is exactly the stored ch 29 title 金牛宮の戦闘', words: `${B26}: 金牛宮の戦闘 is not the stored ch 29's title: it is Wikipedia's "ch 30", the one phantom chapter of V6 (Sean, 2026-08-25), episode 43's own title; the Taurus duel sits in the chapter N22 numbers 29`, source: `V6 and N22 (docs/rulings.md ▸ saint-seiya-knights-of-the-zodiac); ${SS} flags_for_sean[2]`, why: `${SSN} #1 and its 'Also'; V6: the stored space held ONE phantom chapter, "ch 30" 金牛宮の戦闘, which is anime episode 43's title` },
  { item: 'ss #2', kind: 'annotation', series: SSID, episode: 43, annotation: 'abridged', untrue: 'The stored numbering follows Wikipedia', chapters: '29', words: `${B26}: the stored numbering no longer follows Wikipedia: by N22 (Sean, 2026-08-25) every chapter from 30 up is one lower, Wikipedia's "ch 30" 金牛宮の戦闘, episode 43's own title, being V6's one phantom chapter`, source: 'V6 and N22 (docs/rulings.md ▸ saint-seiya-knights-of-the-zodiac)', why: `${SSN} #2; the chapters 29 and the kind stand` },
  { item: 'ss #3', kind: 'annotation', series: SSID, episode: 47, annotation: 'divergence', untrue: 'the ice-coffin scene of ch 32', chapters: '31', words: `${B26}: "ch 32" is Wikipedia's number; by N22 (Sean, 2026-08-25) it is one lower, the stored 31`, source: "N22 (docs/rulings.md ▸ saint-seiya-knights-of-the-zodiac; its ep-47 entry: divergence 32 → 31)", why: `${SSN} #3; the chapters 31 and the kind stand` },
];
