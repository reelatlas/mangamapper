// RETIRED_ANNOTATIONS — annotation rows retired BY RULING (rule A45, the
// first post-wave-1 /add-rule, 2026-08-26). An annotation is a first-class
// fact (A43); when research proves a stored fact wrong, the fact does not
// die by a hand delete — research-origin rows had NO delete path at all
// (batch 17's script-level ANNOTATION_DELETIONS were one-shots that a re-run
// apply could undo; the T26 healer only reconciles ruling-origin rows). A
// retirement is a typed record: (series, episodes, kind) + the reason and
// the evidence. One mechanism (P2): the writer gate (upsertAnnotation
// refuses a retired key — no apply can re-insert it), the healer
// (assert-overrides removes a standing retired row, any origin) and the
// census (a standing retired row, or a retired key that is ALSO a standing
// T26 ruling, is a ruling_violation). Reason + cite required.
import type { AnnotationKind } from '../annotations';
import type { RulingEntry } from './types';

export type RetiredAnnotation = { episodes: number[]; kind: AnnotationKind };

export const ENTRIES: RulingEntry<RetiredAnnotation>[] = [
  {
    seriesId: 'dragon-ball-super',
    ruleId: 'A45',
    value: { episodes: [78], kind: 'rearranged' },
    reason:
      "The batch-18 rearranged{28} fact ('the manga announces the tournament in ch 28, same position; only the detailed rules are deferred to ch 30') is true but the KIND is wrong on a parallel telling (I40): rearranged means one work re-orders the other's material, and neither telling adapts the other — the same node staged differently is divergence{28-29}, which the wave-5c verdict writes in its place (and the correspondence rows aligned{28} + divergent{28-29} carry the position). Retired at the wave-5 apply (Sean 2026-08-28).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/dragon-ball-super-w5c.json', 'scripts/ingest/research/batch20/WAVE5-RECOVERY.md'],
  },
  {
    seriesId: 'shugo-chara',
    ruleId: 'A45',
    value: { episodes: [74], kind: 'rearranged' },
    reason:
      "The batch-17 'rearranged {28-28 after 29}' fact (stored on old row 76, re-keyed to 74 by the N11 resort 2026-08-27) was a NUMBERING artefact, not an anime reorder: AFL had transposed its 75/76, so White Day (ch 28) appeared to follow Utau's visit (ch 29). In true numbering 74 = White Day = ch 28 precedes 75 = ch 29 — the stored anchors are monotone (74 → 28, 75 → 29, 76 → 30). The verifier (batch 20 wave 3) named it; retired at the deep (P23).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch20/out/airdates/shugo-chara.json', 'scripts/ingest/research/batch20/verify/shugo-chara.md', 'docs/changelog.md §12.82'],
  },
  {
    seriesId: 'shugo-chara',
    ruleId: 'A45',
    value: { episodes: [91, 92], kind: 'divergence' },
    reason: "Batch 20 wave 4 (verified R24, Sean ruled 2026-08-28): rows 91/92 leave the anime-original block's divergence {none} fact — 91 carries ch 34's Rhythm-hatch pages as a transplanted beat (graft {34}), 92 (titled Beat Jumper) opens with Rhythm already born (loose_parallel {34}); the block's fact is re-stated on 82-90 + 93-96 with the corrected wording ('inside the ch 32 split').",
    ruledBy: 'Sean', ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/shugo-chara.json', 'scripts/ingest/research/batch20/verify/shugo-chara-w4.md'],
  },
  {
    seriesId: 'shugo-chara',
    ruleId: 'A45',
    value: { episodes: [92], kind: 'graft' },
    reason: "Batch 20 wave 4 (verified R24, Sean ruled 2026-08-28): the batch-17 graft {34} sat on the episode TITLED Beat Jumper (old row 93, re-keyed to 92 by the resort); the debut is ep 91 (Pony Canyon / Bandai 第91話; the fandom's Rhythm page) — the graft moves to 91, ep 92 becomes loose_parallel {34}. Ep 98's graft {34} stays.",
    ruledBy: 'Sean', ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/shugo-chara.json', 'scripts/ingest/research/batch20/verify/shugo-chara-w4.md'],
  },
  {
    seriesId: 'claymore',
    ruleId: 'A45',
    value: { episodes: [21, 22, 23], kind: 'loose_parallel' },
    reason:
      "The batch-3 loose_parallel {ch 57-59} ('loosely parallels the Northern Campaign … anime outran the ongoing manga') was refuted twice: batch 18 (verified) found eps 21/22/23 are close 1:1 adaptations of Scenes 57/58/59 (stored as divergence{57}/{58}/{59}), and batch 19 anchored them 21→57, 22→58, 23→59 with the frontier at ep 23. The rows were research-origin with no delete path — the witness for A45.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch19/out/claymore.json', 'scripts/ingest/research/batch19/verify/claymore.md', 'scripts/ingest/lib/rulings/applied/batch-3.ts'],
  },
  {
    seriesId: 'a-certain-scientific-railgun',
    ruleId: 'A45',
    value: { episodes: [25], kind: 'partial' },
    reason:
      "partial {~18 setup} (batch 12) was refuted three ways in batch 19 wave 1: the S#1 episode page says only the ch-41 library scene is adapted; ch 18's Adapted To is Railgun S ep 2 (our 26); the ja Railgun wiki maps 妹達編 to S #2+. Replaced by graft{41}. Deleted at apply (P24); retired here so no re-apply can re-insert it.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch19/out/a-certain-scientific-railgun.json', 'scripts/ingest/research/batch19/verify/a-certain-scientific-railgun.md'],
  },
  {
    seriesId: 'a-certain-scientific-railgun',
    ruleId: 'A45',
    value: { episodes: [49], kind: 'partial' },
    reason:
      'partial {40-42} (batch 12) contradicted the stored abridged{40-42} on the same row and the chapter pages (ch 40 → S ep 17 rat scene only; ch 42 → the T Drama CD only); abridged is the correct fact. Deleted at apply (P24); retired here.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch19/verify/a-certain-scientific-railgun.md'],
  },
  // ---- batch 19 wave 2 (2026-08-27; verified R24; Sean ruled)
  {
    seriesId: 'kinnikuman',
    ruleId: 'A45',
    value: { episodes: [32, 46], kind: 'rearranged' },
    reason:
      "The batch-17 'eps 32,46 rearranged {96-118}: the 21st Chojin Olympics is reordered — Warsman debuts ep 32A vs manga ch 107' was refuted on two independent sources: kinnikuman.fandom's Warsman page (ch 94 USSR contestant; 96 the pachinko bracket; 97 the Screw Driver kill on Teapackman; 107 only the first MENTION of his computer) and ja-WP ウォーズマン (初登場 = ch 94; 第8巻 p.23 = ch 96, p.177 = ch 107), plus dアニメストア's per-episode synopses. The block runs in publication order, EXPANDED (26 chapters over 21 episodes) — replaced by abridged{95-120} with the verified checkpoints (minus the disputed 35=101) on the same rows.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch19/out/kinnikuman.json', 'scripts/ingest/research/batch19/verify/b5a-conan-eyeshield-kinnikuman.md'],
  },
  {
    seriesId: 'eyeshield-21',
    ruleId: 'A45',
    value: { episodes: [59, 62], kind: 'rearranged' },
    reason:
      "The batch-17 'eps 59,62 rearranged {120-121}: High Wave (ch 120) not revealed until ep 62' was refuted by Bandai Channel's official synopses: ep 59 unveils the High Wave (『ハイ・ウェーブ』 with 大平・大西 joining 筧) and takes its title from ch 121; ep 62 unveils the ULTIMATE 'POSEIDON' formation = ch 124 我の名はポセイドン (18 seconds left). en-WP's fan summary called the Poseidon Formation 'High Wave' (the four-linebacker variant — eyeshield21.fandom High_Wave) — the conflation the stored fact rested on. The Kyoshin game runs strictly forward: abridged{116-126} on 58-63.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch19/out/eyeshield-21.json', 'scripts/ingest/research/batch19/verify/b5a-conan-eyeshield-kinnikuman.md', 'https://www.b-ch.com/titles/8777/059', 'https://www.b-ch.com/titles/8777/062'],
  },
  {
    seriesId: 'tokyo-mew-mew',
    ruleId: 'A45',
    value: { episodes: [25, 26, 27], kind: 'partial' },
    reason:
      "The batch-17 zone fact 'eps 25,26,27 partial {13-16}: volume 4's internal ch 14 / 15 / 16 split could not be pinned' is SUPERSEDED — the split is pinned by chapter TITLES (en-WP's ChapterList: 14 'Kiss and Tell', 15 'Tokyo Tower Tales', 16 'Young Love'; tokyomewmew.fandom's vol-4 'Chapters included') laid against the volume's four-beat summary → per-episode anchors 25 → 14, 26 → 15, 27 → 16 (rearranged, the A41 settled reorder). A zone annotation next to exact anchors would assert the split is unknown.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch19/out/tokyo-mew-mew.json', 'scripts/ingest/research/batch19/verify/b5b-x-seiya-mewmew.md'],
  },
  // ---- the T26 adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): three side_source keys RE-KINDED to chain_source (I41) — the fact (the work) stands, the KIND was wrong
  {
    seriesId: 'trigun',
    ruleId: 'A45',
    value: { episodes: [18], kind: 'side_source' },
    reason:
      "Trigun Maximum is ON the reading chain (source-chains.ts, 2026-09-04) — the record is chain_source, and it already stood beside this leftover: the batch-19 ruling entry kept re-asserting side_source every heal pass while side_source_on_chain could not see it (null work label). Re-kinded at the sitting; the side_source key is retired so no apply re-inserts it.",
    ruledBy: 'Sean', ruledOn: '2026-09-05',
    cite: ['scripts/ingest/research/batch22/T26-SITTING.md', 'scripts/ingest/research/batch20/WAVE16-RECOVERY.md'],
  },
  {
    seriesId: 'gto-great-teacher-onizuka',
    ruleId: 'A45',
    value: { episodes: [25, 26], kind: 'side_source' },
    reason:
      "Shonan Junai Gumi! is Fujisawa's own prequel manga — a chain work (I41), ruled onto the chain at the sitting (G3); the batch-19 side_source{SJG} becomes chain_source{Shonan Junai Gumi: ch 239-242}. Same fact, the kind corrected.",
    ruledBy: 'Sean', ruledOn: '2026-09-05',
    cite: ['scripts/ingest/research/batch22/T26-SITTING.md', 'scripts/ingest/research/batch19/verify/gto.md'],
  },
  {
    seriesId: 'cobra-the-animation',
    ruleId: 'A45',
    value: { episodes: [13], kind: 'side_source' },
    reason:
      "COBRA Galaxy Knights is Terasawa's own later Cobra serial — a chain work (I41), ruled onto the chain at the sitting (G3); the batch-20 research side_source (a research-origin row with no other delete path) is replaced by the ruling-tier chain_source on eps 10-13 (the block the verdict itself flagged).",
    ruledBy: 'Sean', ruledOn: '2026-09-05',
    cite: ['scripts/ingest/research/batch22/T26-SITTING.md', 'scripts/ingest/research/batch20/out/cobra-the-animation.json'],
  },
  // ---- batch 22 wave 3 — the hole wave (verified R24, verify/w3-*.md; Sean ruled 2026-09-05): a wave-2 record retired by the wave that found its premise
  {
    seriesId: 'beelzebub',
    ruleId: 'A45',
    value: { episodes: [51], kind: 'rearranged' },
    reason:
      "Wave 2 (2026-09-05) wrote rearranged{114-115} on ep 51 because the display walk refused the START repair (115 → 114) without a ruled reorder against ep 47's END 115. Wave 3's verifier read ch 115's pages: the material eps 46 / 47 carry is the Koma-origin FLASHBACK (pp 8-19) relocated forward — a graft — and ch 115's OPENING (pp 1-5, the present frame) is post-ch-114 and only ep 51 can carry it; so the record's wording ('ch 115's opening pages aired in eps 46/47') is backwards, and once 46 / 47 are repaired to their real ENDs (101 / 105 + graft{115}) the run 46 → 101 … 51 → 115 is monotonic and the rearranged has no premise. The reorder is real but lives on 46 / 47 as graft. Retired so no apply re-inserts it.",
    ruledBy: 'Sean', ruledOn: '2026-09-05',
    cite: ['scripts/ingest/research/batch22/verify/w3-beelzebub.md', 'scripts/ingest/research/batch22/WAVE3-RECOVERY.md'],
  },
  // ---- batch 26 wave 1's follow-ups (Sean ruled 2026-12-16, calls 47 and 55; research/batch26/rulings-w1-followups.ts):
  // a kind the applied sentences leave with no premise
  {
    seriesId: 'attack-on-titan',
    ruleId: 'A45',
    value: { episodes: [89], kind: 'graft' },
    reason:
      "The graft {139 + vol-34 extended-ending pages} read the volume's added pages as material from beyond ch 139. Batch 26's verdict finds they are ch 139's own pages, added inside ch 139 in its volume printing (vol 34's contents are 135-139 with no unnumbered extra), and ep 89 adapts 139 complete in that form: nothing is grafted, so no chapters words can stand. Retired so no apply re-inserts it.",
    ruledBy: 'Sean', ruledOn: '2026-12-16',
    cite: ['scripts/ingest/research/batch26/out/attack-on-titan.json', 'scripts/ingest/research/batch26/dry/stale-notes-w1.txt', 'docs/FINDINGS.md (tenth pass, call 47)'],
  },
  {
    seriesId: 'kamisama-kiss',
    ruleId: 'A45',
    value: { episodes: [13], kind: 'rearranged' },
    reason:
      "Ep 13 carried the season-wide rearranged {1-30} of batch 11 ('S1 out of manga order'). Batch 26's verdict finds its chapter material is a part of ch 30 (the festival's guests and Nanami's kagura dance; START 1 → 30), ch 1 being ep 1's and ch 26's planning ep 12's, and nothing read says ep 13 itself is out of order. Retired on ep 13; the season's fact stays on eps 1-12.",
    ruledBy: 'Sean', ruledOn: '2026-12-16',
    cite: ['scripts/ingest/research/batch26/out/kamisama-kiss.json', 'scripts/ingest/research/batch26/dry/stale-notes-w1.txt', 'docs/FINDINGS.md (tenth pass, calls 47 and 55)'],
  },  {
    seriesId: 'ranking-of-kings',
    ruleId: 'A45',
    value: { episodes: [18], kind: 'rearranged' },
    reason:
      "Ep 18 carried batch 15's rearranged {110-117 + ~131-138}, set on eps 18 and 19 together. Batch 26's verdict, read twice, finds ep 18 adapts 111 to 120 in the manga's order (the fight, Despa's fall, then Hilling's party, as the chapters run); the memories batch 15 placed here are ep 19's (114 pp.9-13, 129 p.14, 130 p.12). Retired on ep 18; ep 19's row is corrected to {114, 129-130}.",
    ruledBy: 'Sean', ruledOn: '2026-12-17',
    cite: ['scripts/ingest/research/batch26/out/ranking-of-kings.json', 'scripts/ingest/research/batch26/verify/w6-scan-6.md', 'scripts/ingest/research/batch26/verify/w6-scan-7.md', 'docs/FINDINGS.md (tenth pass, call 65)'],
  },
  {
    seriesId: 'jujutsu-kaisen',
    ruleId: 'A45',
    value: { episodes: [30], kind: 'graft' },
    reason:
      "Ep 30 carried batch 8's graft {64, 79-80}. RM81 wave 1 finds ch 64 adapted whole, out of order (season 1 stopped at 63 and season 2 opened on 65), before the mainline resumes at 79 p. 8: a reorder, not a moved scene, and 79-80 are the row's own span. Stored, the graft made the walk read ep 30 as finishing neither 64 nor 79. The fandom's episode and chapter pages and programming-cafe's table, read 2026-12-19; it is replaced by rearranged {64} (history/rm81-apply-jujutsu-kaisen.ts).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/jujutsu-kaisen.json', 'scripts/ingest/research/rm81/verify/jujutsu-kaisen.md', 'scripts/ingest/research/rm81/CURATION.md', 'docs/FINDINGS.md (eleventh pass, 2026-12-20)'],
  },
  {
    seriesId: 'hunter-x-hunter-2011',
    ruleId: 'A45',
    value: { episodes: [87], kind: 'partial' },
    reason:
      "Ep 87 carried batch 8's partial {197}. RM81 wave 1 finds ch 197 pp. 12-13 (the Queen's 250 meatballs a day and her son stirring) first and only adapted as ep 87's opener, ep 84 adapting pp. 1-11 and 14-15: a moved scene, which A12 rules a graft (the labels registry calls graft a moved scene), not a partial. Hunterpedia's ep 84 and 87 fields and Chapter 197, matched to the Netflix ja captions of ep 87, read 2026-12-19; it is replaced by graft {197 (p.12-13)} (history/rm81-apply-hunter-x-hunter-2011.ts).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/hunter-x-hunter-2011.json', 'scripts/ingest/research/rm81/verify/hunter-x-hunter-2011.md', 'scripts/ingest/research/rm81/CURATION.md', 'docs/FINDINGS.md (eleventh pass, 2026-12-20)'],
  },
  // ---- RM81 wave 2 (2026-12-20; verified R24; Sean ruled)
  {
    seriesId: 'naruto',
    ruleId: 'A45',
    value: { episodes: [52, 55], kind: 'partial' },
    reason:
      "Eps 52 and 55 carried batch 8's zone-level partial {89-93} ('training-month eps ~1 ch each with anime-original padding; position maps loosely'), set on eps 52-55 together. RM81 wave 2 finds the four map exactly, one chapter each (Narutopedia's fields 90; 91; 91, 92; 93, the Hulu Japanese tracks, the fan scan of ch 91), and take positions: ep 52 adapts ch 90 whole and ep 55 ch 93 whole, so no chapter of either is split. Retired on eps 52 and 55; the row on eps 53 and 54 is corrected to {91}, the one chapter split between them (history/rm81-apply-w2-naruto.ts).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/naruto-a.json', 'scripts/ingest/research/rm81/verify/naruto-a.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'naruto',
    ruleId: 'A45',
    value: { episodes: [97], kind: 'graft' },
    reason:
      "Ep 97 carried batch 10's graft with no chapters ('all-filler hot-spring ep between chs 171 and 172'). RM81 wave 2 finds it anime-original end to end (ja-WP sets its title in bold, its mark for an anime-original story; Narutopedia's page has no chapters field; the Hulu Japanese track is the Akagi gang's story throughout). A graft is a moved scene from the source, and this one names none, so it records nothing; nothing is put in its place (my call 4 of 2026-12-20).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/naruto-a.json', 'scripts/ingest/research/rm81/verify/naruto-a.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'naruto',
    ruleId: 'A45',
    value: { episodes: [134], kind: 'partial' },
    reason:
      "Ep 134 carried batch 9's partial {231-238} ('ep 134 ends mid-235; ep 135 re-opens in 235 → 238'), set on eps 134 and 135 together. RM81 wave 2 finds the split does not exist: ep 134 ends on ch 234's last beat (the Akatsuki member at the Valley) and ep 135 opens on ch 235's first (Naruto waking on Kakashi's back); Narutopedia's ep 134 field was corrected on 2026-12-04 to 232, 233, 234 (the Hulu Japanese tracks, the fan scan of ch 232). Ep 134 takes the position 232-234; the row on ep 135 is corrected to {238}, the chapter split with ep 220 (history/rm81-apply-w2-naruto.ts).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/naruto-b.json', 'scripts/ingest/research/rm81/verify/naruto-b.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  // ---- RM81 wave 2, My Hero Academia (my calls of 2026-12-20; history/rm81-rulings-w2-my-hero-academia.ts, the same commit)
  {
    seriesId: 'my-hero-academia',
    ruleId: 'A45',
    value: { episodes: [32], kind: 'graft' },
    reason:
      "Ep 32 'Everyone's Internships' carried batch 8's empty graft ('anime-original between ch 57 and 58 — not a manga anchor'). RM81 wave 2 finds it adapts no manga page (ja-WP's アニメオリジナル note, en-WP's 'Anime-original episode', the fandom's empty adapted-from field, and the eps 32-33 caption tracks: ep 33 opens on ch 58's first scene). A graft names a scene moved from the source, and there is none; retired with nothing in its place (my call 4: a note stays only where it says what 'filler' cannot).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-a.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-a.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'A45',
    value: { episodes: [58], kind: 'graft' },
    reason:
      "Ep 58 'Save the World with Love!' carried batch 12's empty graft ('Two Heroes tie-in; adapts nothing'). RM81 wave 2 finds it wholly anime-original (the fandom's adapted-from field names the film, ja-WP's 本作の宣伝も兼ねたオリジナルアニメ, en-WP's 'anime-exclusive story', programming-cafe's empty cell, its caption track): a graft names a scene moved from the source, and there is none. Replaced by divergence ('a tie-in for the film Two Heroes; adapts nothing'), the shape ep 104 holds (my call 4).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-a.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-a.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'A45',
    value: { episodes: [60, 62], kind: 'rearranged' },
    reason:
      "Eps 60 and 62 carried batch 12's rearranged {113-122} ('ch 115 aired out of order'). RM81 wave 2 finds ch 115 alone split (pp.15-17 in ep 60, pp.1-14 opening ep 62 after ep 61 reached ch 121), and once ep 62's START is 121 (A12: a far-earlier opener never sets START) no anchor jumps: ep 59 ends on 113, ep 60 runs 113-117, ep 61 117-121, ep 62 121-122. Ep 62's moved lead is graft {115 (p.1-14)}, the ep 126 shape; the verdict's rearranged {115} is not taken (the curation).",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-a.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-a.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'A45',
    value: { episodes: [101, 102, 103, 104, 105, 106, 107], kind: 'rearranged' },
    reason:
      "Eps 101-112 carried batch 11's blanket rearranged {241-252 aired before 218-240}. RM81 wave 2 finds season 5 aired 241-255 (eps 101-107) before 220-240 (eps 108-112) (the fandom's and programming-cafe's per-episode rows, en-WP's footnote). The anchors that jump are eps 108-112's, each below the running maximum 255 (A25, lib/rearrangement.ts) and pairwise at 107 to 108 (A41), so the fact stands on 108-112 as rearranged {220-240, aired after 241-255} and is retired on 101-107, whose anchors run in order.",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-b.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-b.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'A45',
    value: { episodes: [113], kind: 'rearranged' },
    reason:
      "Ep 113 carried an arc-level rearranged {Endeavor Agency / MVA arcs} (mangashed, wheredoestheanimeleaveoff). RM81 wave 2: its START 256 follows ep 112's END 240 upward and the highest END before it (255, ep 107), so no reorder check raises it; its one moved scene is graft {246 (p.4-8)}, and the season's swap is told on eps 108-112.",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-b.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-b.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'A45',
    value: { episodes: [160], kind: 'abridged' },
    reason:
      "Ep 160 carried batch 14's abridged {396-398 (recap) + 399-400}, kept by the 2026-09-04 rekind for 399-400 ('condensed adaptation'). RM81 wave 2: the first ten minutes repeat ep 159's 396-398 lines word for word (the recap {396-398} stands), and from 10:09 the Netflix captions walk ch 399 and ch 400 beat by beat in the fandom summaries' order; the fandom's own differences say the battle 'is extended in the anime'. Nothing is condensed, so the abridged fact retires; the position's note keeps its title warning.",
    ruledBy: 'Sean', ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-c.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-c.md', 'scripts/ingest/research/rm81/CURATION-W2.md'],
  },
];
const key = (seriesId: string, episode: number, kind: string) => `${seriesId}#${episode}#${kind}`;

/** the derived lookup: every retired (series, episode, kind) key */
export const RETIRED_ANNOTATIONS: Set<string> = new Set(ENTRIES.flatMap((e) => e.value.episodes.map((ep) => key(e.seriesId, ep, e.value.kind))));

/** A45: is this annotation retired by ruling? */
export const isAnnotationRetired = (seriesId: string, episode: number, kind: string): boolean => RETIRED_ANNOTATIONS.has(key(seriesId, episode, kind));

/** the retired keys grouped per series for the healer */
export const retiredBySeries = (): Map<string, { episode: number; kind: AnnotationKind }[]> => {
  const out = new Map<string, { episode: number; kind: AnnotationKind }[]>();
  for (const e of ENTRIES) for (const ep of e.value.episodes) { if (!out.has(e.seriesId)) out.set(e.seriesId, []); out.get(e.seriesId)!.push({ episode: ep, kind: e.value.kind }); }
  return out;
};
