// STANDING ANNOTATIONS — the ruled override annotations (rule T26, T4.3
// 2026-08-26). Every row here USED to be typed 'anime-only-canon'; under the
// three-standing model the row is canon or filler relative to the source and
// the exception is an annotation:
//   adopted     — ruled canon though outside the source; basis REQUIRED
//   side_source — adapts a work other than the series' source (named in note)
//   retconned   — later dropped from canon
//   divergence  — the A-7 studio-ending class: filler + asterisk, on Sean's
//                 review list (T4-GLOSSARY §7), never a quiet demotion
// Asserted over standing rows by assert-overrides.ts through upsertAnnotation
// (idempotent); the asterisk_unreviewed census class is the review queue.
// `basis` marked PROVISIONAL is inferred from the existing reason and is
// open for Sean at batch 18 (T4-GLOSSARY §7).
import type { AdoptedBasis, AnnotationKind } from '../annotations';
import type { RulingEntry } from './types';

export type StandingAnnotation = {
  episodes: number[];
  kind: AnnotationKind;
  basis?: AdoptedBasis;
  chapters?: string;
  note: string;
};

const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** a standing ruling's key, as a writer reads it (series, and each value's kind and episodes) */
export type StandingKey = { seriesId: string; value: readonly { episodes: readonly number[]; kind: string }[] };
/** true when a standing T26 ruling holds the key (series, episode, kind): the heal asserts that entry on every run, so the
 * fact changes in the entry, never through a writer. One test for every writer that meets the map (the research writer's
 * new annotations, research-corrections.ts's retirements); `entries` is the map below unless a test hands another */
export const standingAnnotationHolds = (seriesId: string, episode: number, kind: string, entries: readonly StandingKey[] = ENTRIES): boolean =>
  entries.some((e) => e.seriesId === seriesId && e.value.some((v) => v.kind === kind && v.episodes.includes(episode)));

export const ENTRIES: RulingEntry<StandingAnnotation[]>[] = [
  {
    seriesId: 'black-clover',
    ruleId: 'T26',
    value: [
      {
        episodes: [130, 132, 133, ...span(136, 141), ...span(150, 157)],
        kind: 'adopted',
        basis: 'author',
        note: 'Tabata-supervised side stories adapting zero manga chapters (blackclover.fandom + animefillerguide + animefillerlist; research batch 8); canon by the author\'s supervision, no chapter mapping by design — position holds at ch 228 until ep 158.',
      },
    ],
    reason: 'T4.0 D-10: the author-supervised class is canon + adopted{author}, never a fourth type. Basis AUTHOR is explicit in the batch-8 ruling.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['docs/restructure/T4-GLOSSARY.md §3', 'scripts/ingest/lib/rulings/episode-types.ts black-clover'],
  },
  {
    seriesId: 'boruto-naruto-next-generations',
    ruleId: 'T26',
    value: [
      {
        episodes: span(221, 281),
        kind: 'adopted',
        basis: 'community',
        note: 'Four anime-canon arcs between the Kawaki arc end (ep 220 → ch 55) and Code\'s Assault (287-293 = chs 56-67): Chunin Re-Exam, Kirigakure war, Kawaki Academy, Labyrinth (narutopedia + animefillerguide + cbr; research batch 11). BASIS RULED community (Sean, batch 18): the community and the manga-era story treat this stretch as having happened — a DIFFERENT basis from a staff credit. Kodachi\'s blanket supervision (eps 1-216) was REJECTED as an author basis for 2-105 / 120-209 because it also covers undisputed filler; this block is post-tenure and stands on consensus, not on that credit.',
      },
      {
        episodes: span(282, 286),
        kind: 'side_source',
        chapters: 'Sasuke Retsuden: the licensed novel (ja-WP arc footnote ノベライズ『サスケ烈伝』を原作としてアニメ化)',
        note: 'Adapts the licensed novel Sasuke Retsuden (ja-WP arc footnote ノベライズ『サスケ烈伝』を原作としてアニメ化; narutopedia arc page) — FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): a licence is not adoption); no chapter mapping.',
      },
      {
        episodes: [...span(128, 136)],
        kind: 'adopted',
        basis: 'author',
        note: 'Time Slip: Kishimoto supplied the story himself for Naruto\'s 20th anniversary (ja-WP 岸本がアイデアを提供; narutopedia arc page; Kishimoto\'s own Sept-2019 comment via コミックナタリー / シネマトゥデイ). AFL-definitive types these filler — the adoption does not depend on the fan label.',
      },
      {
        episodes: [8, 9],
        kind: 'adopted',
        basis: 'author',
        note: 'Kodachi\'s own account: episodes 8 and 9 were one episode expanded into two "from Mr Kishimoto and I" (2017 post; en-WP repeats it). Single-source translation → medium.',
      },
      {
        episodes: [67, 68, 69],
        kind: 'adopted',
        basis: 'author',
        note: 'Chocho arc: based on Kishimoto\'s idea, with him providing dialogue (narutopedia; ja-WP 原作者である岸本斉史が原案を務めた) — the same credit type as Time Slip; repaired from stored filler for consistency.',
      },
      // batch 22 wave 1 (verified w1-boruto.md, Sean ruled 2026-09-05): the per-episode novel map lands HERE (ruling-tier rows — an apply write would be reverted by this healer). Label 'Naruto Shinden' (I41 convention; off the chain — novels never join it).
      {
        episodes: [93],
        kind: 'side_source',
        chapters: 'Naruto Shinden: Parent and Child Day (『NARUTO -ナルト- ナルト新伝 親子の日』, Mirei Miyamoto, ill. Kishimoto; JUMP j-BOOKS 2018-05-02) — prologue + chapter 1 「父と娘、木ノ葉を駆ける」',
        note: 'Adapts the licensed novel 親子の日 (Parent and Child Day) in order — ja-WP arc footnote (ノベライズ…を原作として), Narutopedia\'s novel page + its Novel Adaptation Differences page, TV Tokyo\'s synopses; FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): a licence is not adoption); no chapter mapping (a prose work).',
      },
      {
        episodes: [94],
        kind: 'side_source',
        chapters: 'Naruto Shinden: Parent and Child Day — chapter 3 「父と娘、ひとりの食卓」 (the novel\'s chapter 2 and all four interludes are unadapted — see abridged)',
        note: 'Adapts the licensed novel 親子の日 (Parent and Child Day) in order — see ep 93; FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md)).',
      },
      {
        episodes: [95],
        kind: 'side_source',
        chapters: 'Naruto Shinden: Parent and Child Day — chapter 4 「父と娘、冷めた炎と滾る火」 + the coda relocated from chapter 1\'s close (Naruto gifts Boruto the kunai set); the novel\'s Epilogue is unadapted',
        note: 'Adapts the licensed novel 親子の日 (Parent and Child Day) in order — see ep 93; FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md)).',
      },
      {
        episodes: [...span(106, 111)],
        kind: 'side_source',
        chapters: 'Steam Ninja Scrolls: the licensed novel 湯煙忍法帖 (ja-WP arc footnote)',
        note: 'Steam Ninja Scrolls: adapts the licensed novel 湯煙忍法帖 (ja-WP arc footnote) — FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): a licence is not adoption); no chapter mapping.',
      },
      // T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): G4 — the ep-18 omake is a manga chapter Kishimoto WROTE AND DREW (『ナルトが火影になった日』, the 2015 movie book) — the specific act T26's author basis requires; unnumbered, so position-less (A44), never a chain work.
      {
        episodes: [18],
        kind: 'adopted',
        basis: 'author',
        chapters: 'The Day Naruto Became Hokage: Kishimoto\'s special extra chapter (『NARUTO -ナルト- 秘伝・在の書 オフィシャルムービーBOOK』, 2015-08-07)',
        note: 'adopted{author} — Masashi Kishimoto wrote and drew the omake the first half of ep 18 adapts (the movie book\'s own contents; AFG names it). A chapter by the source\'s own hand is adoption by the basis test (T26: a specific act per work); the row stays mixed (an original second half), position-less (A44 — no number). Ruled with the T26 adoption sitting, 2026-09-05.',
      },
      {
        episodes: [51, 52, 60],
        kind: 'divergence',
        note: 'Anime-original episodes (Urashiki; Sarada vs Araya) interleaved into the Versus Momoshiki arc that otherwise adapts chs 1-10 (verdict A).',
      },
    ],
    reason: 'Batch 18 (2026-08-26), verified R24, SEAN RULED: adoption follows a specific act by the source\'s author, never a blanket staff credit; licensed novels are side_source (Shippuden precedent); 221-281 community on a stated basis distinct from the rejected credit.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch18/verify/boruto.md', 'scripts/ingest/research/batch18/out/boruto-naruto-next-generations-A.json', 'scripts/ingest/research/batch18/out/boruto-naruto-next-generations-B.json', 'docs/restructure/T4-GLOSSARY.md §3'],
  },
  {
    seriesId: 'rurouni-kenshin-2023',
    ruleId: 'T26',
    value: [{ episodes: [34], kind: 'adopted', basis: 'author', note: 'Watsuki\'s own exhibition storyboard, adapted with zero chapters — canon-grade by the author\'s hand (batch-17 verdict).' }],
    reason: 'T4.0 D-10: kenshin-2023 34 (Watsuki\'s own storyboard) → canon + adopted{author}.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['docs/restructure/T4-GLOSSARY.md §3'],
  },
  {
    seriesId: 'beastars',
    ruleId: 'T26',
    value: [{ episodes: [44], kind: 'adopted', basis: 'studio', note: 'Adapts no chapter (chs 169-171 are the cut Kyuu chapters, 172-176 land in ep 47); Sean ruled canon 2026-08-24 on positive evidence. BASIS RULED studio (batch 18 wave 3): Orange\'s own bridge, carried forward by eps 45-48 (manhunt; Gosha/Haru → ep 45\'s ch-189 graft; the deferred kiss → the ep-48 finale). Author fails three staff lists — Itagaki holds a bare 原作 credit, told the staff 「本当に自由にやってください」 and calls the anime 「また別の『BEASTARS』」 (Animate Times 2021-01-06); incorporation is time-barred (the manga ended 2020-10-08); community fails structurally (the source has an ending and eps 47-48 adapt it).' }],
    reason: 'Batch 18 wave 3 (2026-08-26), Sean ruled: beastars 44 canon + adopted{studio} — the provisional marker lifts.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['docs/restructure/T4-GLOSSARY.md §3', 'scripts/ingest/lib/rulings/episode-types.ts beastars'],
  },
  {
    seriesId: 'naruto-shippuden',
    ruleId: 'T26',
    value: [{ episodes: [452, 453, 454, 456, 457], kind: 'side_source', chapters: 'Itachi Shinden: the licensed novel (Takashi Yano, ill. Kishimoto)', note: 'Adapts the Itachi Shinden NOVEL (Takashi Yano), zero manga pages — Narutopedia + AFG + Wikipedia S20. FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md)): a licence is not adoption — Yano wrote it, Kishimoto illustrated; no adoption act on record. The series\' own source stays the manga, so no chapter mapping.' }],
    reason: 'T4.0 D-10: Shippuden 452-457 adapt a licensed novel → side_source naming the work; ep 455 stays mixed (disputed ch-678 frame). RE-RULED 2026-09-05 (the T26 adoption sitting): the standing is FILLER — a licence is not adoption; the T6 pin carries the type, this record carries the work.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['docs/restructure/T4-GLOSSARY.md §3', 'scripts/ingest/lib/rulings/episode-types.ts naruto-shippuden'],
  },
  {
    seriesId: 'world-trigger',
    ruleId: 'T26',
    value: [
      { episodes: span(49, 63), kind: 'retconned', note: 'The Fugitive Arc — anime-original, RETCONNED by Season 2, which resumes from the manga as if it never happened.' },
      { episodes: [48], kind: 'side_story', note: 'Self-contained anime-original interlude inside the B-Rank Wars arc (no chapter fields on fandom for 48-63; ep 47 closes on ch 103, ep 64 opens on ch 104); NOT part of the Fugitive Arc retcon (four sources bound it at 49-63). Batch 18 wave 2: filler confirmed, no adoption; side_story replaces divergence — it alters no manga event.' },
    ],
    reason: 'T4.0 D-10 names world-trigger 49-63 as the retconned class; 48 is the A-7 review item.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['docs/restructure/T4-GLOSSARY.md §3'],
  },
  {
    seriesId: 'fullmetal-alchemist',
    ruleId: 'T26',
    value: [
      { episodes: [11, 12], kind: 'side_source', chapters: "The Land of Sand: the licensed light novel (砂礫の大地, 前編 / 後編)", note: "FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): a licence is not adoption — Inoue wrote it, Arakawa illustrated). Adapts the light novel 'Fullmetal Alchemist: The Land of Sand' (鋼の錬金術師1 砂礫の大地), story by Makoto Inoue from Arakawa's original work, illustrations by Arakawa, Square Enix, published 2003-02-28 — a different licensed work in the same franchise, not the manga. en.wikipedia's light-novel list, citing Square Enix's own novel page, states the novel 'was used as the source material for episodes 11, 12 and part of 37'. Episode titles 砂礫の大地・前編 / ・後編 are the novel's title. No manga chapter is involved, so these rows take no chapter anchor." },
      // ---- batch 22 wave 2 (verified R24, verify/w2-fma.md; Sean ruled 2026-09-05): the ep-37 records REPAIRED (the stored side_story named EP 13's extras — a transposition that entered at the batch-18 APPLY, 8f94d90, when the verdict's COMPARISON clause was transcribed as the row's fact); ep 13's records NEW; both rows mixed by T6 pin
      { episodes: [37], kind: 'side_source', chapters: "The Land of Sand: 'The Phantom of Warehouse 13' — the bonus short printed after the epilogue of the first FMA light novel 『鋼の錬金術師 砂礫の大地』 (Makoto Inoue, illustrated by Arakawa; Square Enix, February 2003) = segment 3 'The Mystery of Warehouse 13' 第十三倉庫の怪", note: "The stored record was right about the work and the segment; this refines the label (the piece is the NOVEL's bonus short, listed in its contents after 'Prologue / 1 Golden Hair / 2 Silver Eyes / 3 Crimson Water / Epilogue' as 'Bonus: The Phantom of Warehouse 13') and drops the sentence that mis-stated ep 13's basis. NO STANDING, NO ADOPTION (T26, the sitting of 2026-09-05): Inoue wrote it and Arakawa only illustrated the volume; there is no act by the source's author taking this story into the manga line, and an illustrator's name on a cover is exactly the blanket credit T26 rejects. weight: NONE toward canon — this segment counts as NON-SOURCE in the standing, and together with the anime-original Archer/Sheska thread inside the same segment (see the divergence record) it is the half of the episode that makes the row MIXED rather than canon. INDEPENDENT CONFIRMATION THAT THE NOVEL IS THE SEGMENT'S SOURCE: en-WP's light-novel article, citing Square Enix's own hagaren novel page, states 'The first novel of the series, Fullmetal Alchemist: The Land of Sand, was used as the source material for episodes 11, 12 and part of 37 of the first Fullmetal Alchemist anime adaptation'; fma.fandom's Episode 37 notes say the Warehouse 13 part 'is adapted from a mini-story in the first FMA Light Novel'. Same work as the stored eps 11/12 side_source record — the catalog is consistent across the three rows." },
      { episodes: [37], kind: 'side_story', chapters: "FMA bonus chapters: 'Roy Mustang's Observation Diary' (ロイ・マスタング観察日記, unnumbered prose gaiden in tankōbon vol 6's back matter, 2003-10-22, between ch 25 and ch 26) = segment 1 'The Flame Alchemist' 焔の錬金術師; 'The Second Lieutenant Goes to Battle!' (戦う 少尉さん, unnumbered gaiden in tankōbon vol 7's back matter, 9 pp, 2004-03-22, between ch 29 and ch 30) = segment 2 'The Bachelor Lieutenant' 戦う少尉さん", note: "REPLACES the stored label, which named ep 13's two extras by mistake (see repairs). SEGMENT 1 = the Observation Diary: Havoc is ordered by the military's internal-affairs section to conduct that year's efficiency evaluation of his own commanding officer and enlists Breda, Falman and Fuery to keep a secret log of Mustang's working day; the log's jokes (the paperwork left to the last minute, the office cleaned for inspection, the failed attempts to befriend Hawkeye's dog) and its punchline (Havoc docked half a month's pay for neglecting his own job while Mustang is commended) are the segment. The licensor names the piece outright: Bandai Channel 第37話 — 軍内務課からマスタング大佐の監査命令をうけるハボック少尉。彼はブレダ、ファルマン、フュリーとともに「ロイ・マスタング観察日記」を極秘につけはじめる。 SEGMENT 2 = the vol-7 gaiden, beat for beat: Havoc dumped for putting work first, Mustang ordering Armstrong to find him a woman, the Armstrong Manor, Philip Gargantos Armstrong's speech on the family's 180 years, Mrs. Armstrong's height, Catherine's beauty and the shared Armstrong eyelashes, the piano she likes to lift with her bare hands, Havoc asking her out and being turned down because she only wants a man as strong as her brother. ja-WP's segment title is the gaiden's own title 「戦う少尉さん」; the gaiden's own trivia says 'The events of this chapter would be adapted into parts of Episode 37'. weight: SIGNIFICANT — because the two extras ARE the plot of the episode's first two segments and together take roughly 13 of ~23 minutes (fandom: segment 1 is 'the shortest and serves as a cold open', segment 2 'takes up half of the remaining runtime'); neither is adapted anywhere else in the 51-episode run. THE OBSERVATION DIARY'S VOLUME PLACEMENT IS SINGLE-SOURCE (fma.fandom's chapter page and its Volume 6 'Chapters Included' list); en-WP's volume list and MangaDex both omit it because it is prose, not a drawn chapter — the FACT that ep 37 segment 1 adapts it has two sources (fandom + the licensor's title-naming synopsis), the vol-6 placement has one, and that is stated rather than smoothed over." },
      { episodes: [37], kind: 'divergence', note: "THE ANIME-ORIGINAL SERIAL THREAD INSIDE SEGMENT 3 — the record that makes this row's non-source half more than a novel short. Interleaved with the haunted-warehouse comedy, ep 37 runs the 2003 series' own plot: Lt. Colonel Frank Archer hires Sheska on a provisional basis to reconstruct the destroyed files on Basque Grand, Marcoh and Tucker and the Laboratory 5 / Central Prison incidents; Sheska accepts so she can hunt for a lead on Hughes' death; Archer reads her completed report and orders it destroyed over her objections; Archer tells Bradley he believes there is a conspiracy inside the military, receives approval to put down the Reole uprising with Kimblee and Tucker under his command, and learns Scar has gone to ground; Mustang then asks the Führer to be sent with Archer and Armstrong to Reole. This CANNOT come from the novel: Frank Archer is 'an antagonist exclusive to the Fullmetal Alchemist 2003 anime series' (fma.fandom), first seen in a cameo in ep 25 and introduced properly in ep 29, and The Land of Sand was published in February 2003, fifteen months before this episode aired. It is also the setup for eps 38-41 (Reole, Kimblee, Tucker), i.e. story-carrying rather than framing. Also recorded: Mustang burning a secret message from Armstrong, and the Winry-at-the-window beat at the Hughes house — both 2003-original continuity. Combined with the novel short, the non-source share of this episode is ~45% and self-contained, which is the T28 basis for MIXED." },
      { episodes: [13], kind: 'side_story', chapters: "FMA bonus chapters: 'The Military Festival' (軍部の祭り, unnumbered gaiden in tankōbon vol 3's back matter, 11 pp, 2002-09-21, between ch 12 and ch 13) — the Mustang vs. Edward exhibition match; 'Dog of the Military?' (軍の犬?, unnumbered gaiden in tankōbon vol 4's back matter, 11 pp, 2003-01-22, between ch 16 and ch 17) — Fuery's stray puppy, Al's hidden cat, Hawkeye adopting Black Hayate; 'The Ambitious Alchemist' (four-panel omake — vol 3 per fma.fandom's Volume 3 list, 'Part 2' in vol 4; which carries the miniskirt line is unverified) — a sliver", note: "A NEW record: the stored row carried no annotation at all, so nothing said WHAT ep 13 adapts — and the ep-37 record's claim that ep 13 rests on 'the same basis' as ep 37 is wrong twice over (different extras, and ep 37 also carries a novel segment ep 13 has none of). fma.fandom's Episode 13 notes: 'This episode is adapted from the material of the manga bonus chapters Dog of the Military? and The Military Festival'; both gaiden pages say the same from the other direction ('The events of this Bonus Chapter would be adapted into parts of Episode 13: Fullmetal vs. Flame'), and SlashFilm's 2024-12-15 piece on the episode independently reports the same pair plus the omake ('to expand the runtime, the episode incorporates two other bonus chapters: Dog of the Military… and a non-canonical four-panel omake titled The Ambitious Alchemist'), with the fandom's Volume 4 page listing 'The Ambitious Alchemist: Part 2' among that volume's omake. WHAT IS IN THE EPISODE, PIECE BY PIECE. From 'The Military Festival': the argument over who would win, Ed being in East City for his annual State Alchemist assessment, Hughes brokering the parade grounds, Bradley approving the match, the crowd, Ed's coat decoy, the destroyed ignition glove and Mustang's second glove up the other sleeve, the Führer ordering everyone to clean up the wrecked grounds. CORRECTION (wave 3, read off the episode): the gaiden's CODA IS NOT IN THE EPISODE — Hughes skipping the cleanup to drink coffee ('a soldier should know when to retreat') and Armstrong finding him are cut, and Armstrong does not appear in ep 13 at all; the anime's 18:02-18:15.5 cleanup ends on Hawkeye's line and the transmutation. See the `abridged` record. From 'Dog of the Military?': Fuery's rain-soaked puppy, Breda's terror of dogs, Havoc's stir-fry joke, the Elrics refusing because they travel, Al hiding a cat in his armour and running off crying, Mustang's 'faithful servants' line, Hawkeye taking the dog and firing a ring of shots around it for wetting the floor (the anime even reproduces the chapter's own art error — seven holes for six shots). From the omake: Mustang's declaration that as Führer he would put every female officer in a miniskirt. weight: SIGNIFICANT for the two gaiden — they are 11 pages each (MangaDex's page counts, against 32-52 pages for a numbered chapter) and they carry the episode's title fight and its running B-plot, MEASURED in batch 22 wave 3 with two timestamped subtitle files (the estimate held): the two gaiden occupy 10m47s of the episode's 20m20s of story time = 53.0%, and the omake a further 43s = 3.5%, against 8m50s = 43.4% of 2003-original material. TIMED SEGMENT TABLE (instrument: the two timestamped subtitle files; boundaries at the mid-point of the silent gap between the last cue of one scene and the first cue of the next). NON-STORY 212.5s: narration 01:12.5-01:33.2 (20.7s), OP 01:33.2-03:15.0 (101.8s), ED 22:23-23:37 (74s), next-episode preview 23:37-end (~16s). STORY TIME 1220.5s = 20m20s. SOURCE (Arakawa extras) 690.3s = 56.6%: [G, the two gaiden, 647.3s = 53.0%] 00:51-01:12.5 Al lags behind with a cat / Breda's scream (21.5s, Dog); 03:15-05:00 the office dog scene, Fuery/Falman/Breda/Havoc's stir-fry joke (105.0s, Dog); 05:00-05:47 the corridor row, Al runs off crying (47.0s, Dog); 10:32.1-10:40 Al still hiding the cat (7.9s, Dog); 10:40-11:13 the assessment is to be held here / Ed proposes the match (33.0s, Festival); 11:13-12:00.2 the unit debates who would win, the cat named as the stake (47.2s, Festival+Dog); 12:00.2-13:07 Mustang's 'faithful servants' dog speech, Bradley's go-ahead, Hughes offering the parade grounds (66.8s, Dog+Festival); 13:50-15:13 the festival, Hughes MC'ing, Elicia, the corner introductions, the crowd's short jokes, the pre-match banter (83.0s, Festival); 15:26-18:02 the duel — the Sun Tzu idioms, the ignition-cloth explanation, the coat decoy, the destroyed glove, the second glove, Bradley calling it (156.0s, Festival); 18:02-18:15.5 the cleanup order and the repair (13.5s, Festival); 19:49-20:28.4 Hawkeye adopts the puppy, Black Hayate, the ring of shots (39.4s, Dog); 21:10-21:37 Ed leaves the cat at a doorstep (27.0s, Dog closure). [K, the 4-koma omake] 13:07-13:50 Mustang's Führer ambition into the miniskirt declaration (43.0s = 3.5%; the punchline itself ~18s). 2003-ORIGINAL 530.2s = 43.4%: 00:00-00:51 the cold open, Ed dreading the Liore lecture (51.0s); 05:47-07:43.4 Mustang's office — the Reole debrief, Mugear/Xenotime, Aquroya/Psiren, 'settle down', and Ed's question about Marcoh (116.4s); 07:43.4-08:45.5 Grand and Bradley arrive, Eastern Command becomes the temporary Central HQ, the Führer's secretary Juliet Douglas, the silver watches (62.1s); 08:45.5-10:18.9 Hughes' promotion to Lt. Colonel and head of Investigations, Grand branding Marcoh a deserter (93.4s); 10:18.9-10:32.1 the archive search, the records erased (13.2s); 15:13-15:26 Ed's terms — Marcoh's file and the cat (13.0s); 18:15.5-19:49 'why did you hold back?', the Ishbal flashback, Marcoh 'was the sanest of us', 'you should meet him' (93.5s); 20:28.4-21:10 the Hughes/Mustang bar scene, Reole in civil war under Hakuro, Mustang deciding to keep it from Ed (41.6s); 21:37-22:23 'this is no inspection', five State Alchemists killed in Central, Scar's kill and 'East City' (46.0s).; weight: SLIVER for the four-panel omake — a single gag scene, no story weight, noted so it stays visible. None of the three is adapted in any other episode of the run. DIRECTION IS CLEAN: vol 3 shipped 2002-09-21 and vol 4 2003-01-22, both a year or more before this episode aired on 2003-12-27 (the GTO/souleater trap does not apply)." },
      { episodes: [13], kind: 'divergence', note: "THE 2003-ORIGINAL HALF OF EP 13 — the record the row lacked, and the basis for the mixed typing. (a) THE PREMISE IS REPLACED. In the gaiden the exhibition match happens because a barracks argument about who is stronger gets out of hand; in the anime Ed proposes it as a WAGER — if he wins, Mustang tells him about the travelling alchemist doctor — a thread that exists only because eps 11-12 adapted the novel's Xenotime story (Belsio's tip). The licensor's own synopsis of the episode is that thread, not the duel: 国家錬金術師としての調査報告のために、軍・東方司令部を訪れたエドとアル。エドはゼノタイムで聞いたドクター・マルコーの噂を、マスタング大佐に尋ねてみるが軽くかわされてしまう。そこでエドは一計を案じ… (b) THE OUTCOME IS REPLACED. The gaiden ends 'with a huge, final blast, Edward is soundly defeated'; the anime ends in a DRAW because Mustang freezes on an Ishbal flashback, which is then the hook for Mustang's tip and for eps 14-15. (c) ADDED ORIGINAL PLOT, none of it in any extra: the Reole debrief; Brigadier General Grand arriving with the Führer's entourage to make Eastern Command a temporary HQ; the Führer's secretary Juliet Douglas (Sloth) whom Ed eyes with suspicion — the 2003 series planting its own endgame; Grand branding Marcoh a deserter and traitor; Hughes' promotion to Lt. Colonel and head of Investigations; Ed's failed search of the archives; and the closing Hughes/Mustang bar scene (Reole is still in strife under Hakuro, Mustang decides to keep it from Ed, Scar is confirmed to be moving on East City). MEASURED in batch 22 wave 3 with two timestamped subtitle files: 8m50s of the episode's 20m20s of story time = 43.4%, in nine blocks (00:00-00:51 the cold-open Liore grumble; 05:47-07:43 the debrief and the Marcoh question; 07:43-08:45 Grand, Bradley and Douglas; 08:45-10:19 Hughes' promotion and Grand on the deserter; 10:19-10:32 the archives; 15:13-15:26 Ed's terms; 18:15-19:49 Ishbal and the Marcoh tip; 20:28-21:10 the bar scene; 21:37-22:23 the alchemist killings and Scar). 'Roughly half' was the wave-2 estimate; the measured figure is 43.4% of story time (37% of the 23m53s slot). It is the material eps 14-15 run on. Under T28's faithfulness clause (a) and (b) alone would be divergence on a canon row; it is (c) — a story-carrying original share — that makes the row mixed." },
      // batch 22 wave 3 — the hole wave (verified R24, verify/w3-*.md; Sean ruled 2026-09-05): the vol-3 gaiden's coda (Hughes' coffee, Armstrong) is CUT — absent from all 398 JA + 353 EN subtitle cues
      { episodes: [13], kind: 'abridged', chapters: "FMA bonus chapter: 'The Military Festival' (軍部の祭り, unnumbered gaiden, tankōbon vol 3 back matter) — its closing pages", note: "The gaiden's CODA IS CUT. In 'The Military Festival', after Bradley orders every soldier present to help repair the wrecked parade grounds, Havoc notices Hughes is missing; Major Alex Louis Armstrong finds Maes in the break room drinking coffee, and Hughes answers with his own idiom — 'a soldier should know when to retreat.' That is the chapter's punchline and its last beat. It is NOT in ep 13: the episode's cleanup runs 18:02.0-18:15.5 (13.5s) and ends on Hawkeye's line that the two of them have been ordered to fix it and on the transmutation itself, then cuts straight to Ed asking why Mustang held back. Armstrong has no line and no appearance anywhere in the episode — he is absent from all 398 Japanese cues, from all 353 English cues, and from fma.fandom's full synopsis. The stored side_story note credits the coda to the episode; it does not belong there (see the repair). weight: n/a — this is an OMISSION of source material, recorded so the census can see that the vol-3 gaiden is adapted in substance but not in full; it does not change the standing (T28's faithfulness clause: cuts and omissions of the source's own events are annotations, never a type). The other adaptation-side alterations (the wager premise, the draw) are already carried by the stored `divergence` record." },
      { episodes: [8], kind: 'rearranged', chapters: "24", note: "Chapter 24 (vol 6, Mustang recruiting the Elrics / Ed receiving the name 'Fullmetal') is pulled forward out of serialized order and used as this episode's closing scene, 16 chapters ahead of its published position. FMA 2003 does this repeatedly in eps 1-9 because eps 3-9 are a restructured backstory block." },
      { episodes: [21], kind: 'graft', note: "Screenwriter Sho Aikawa is on record (FMA Wiki episode notes) as having expanded the manga's Laboratory 5 story by grafting Scar, Greed and Kimbley into it 'in order to engage viewers and set up future plotlines'. The Chapter 12-13 material is intact underneath; the grafted threads are what later carry the original half." },
      { episodes: [40, 41], kind: 'divergence', chapters: "30", note: "Chapter 30's Martel-dies-inside-Al scene is relocated into an anime-original context: in the manga it happens in the Devil's Nest tunnels immediately after Greed's capture and triggers Al recovering his memory of the Truth; in the 2003 anime it happens at a military outpost outside Reole, weeks later in story time, with Kimbley reinstated and Reole about to be destroyed, and Al does not see the Truth. Same beat, different continuity around it." },
      { episodes: [42, 43, 44, 45, 46, 47, 48, 49, 50, 51], kind: 'divergence', note: "Bones' original finale (Dante, the Gate, Munich) — no manga standing, FILLER as a type — but author-authorised as the 2003 series' own ending: Arakawa 「アニメ化の際、『マンガと違う独自の結末を』と注文した」 and compares it to the ending she has held since serialization began (Asahi Shimbun 2005-07-25); she attended meetings to advise but did not write for the series (Yahoo Books via en-WP); Aikawa's 2026-02-08 account of her NG list and Square Enix's presence at every script meeting. Guardrails and blessing, not adoption — the kinnikuman rule. Watch it as the 2003 line's own story; Brotherhood re-adapts the manga." },
      { episodes: [31, 35, 36, 38, 39], kind: 'divergence', note: "Anime-original connective tissue between manga-adapting rows (no chapter fields on fma.fandom) — filler, not the finale class." },
    ],
    reason: "Batch 18 (2026-08-26), verified R24, Sean ruled: provenance of FMA 2003's split lives here — novel rows as side_source, the finale as a cited divergence (never adopted{author}), connective filler noted so the UI can tell the two filler reasons apart. RE-RULED 2026-09-05 (batch 22 wave 2 (verified R24, verify/w2-fma.md; Sean ruled 2026-09-05)): 13 / 37 MIXED — ep 37's extras are the Observation Diary (vol 6) + The Second Lieutenant Goes to Battle! (vol 7), ep 13's are The Military Festival (vol 3) + Dog of the Military? (vol 4) + the Ambitious Alchemist omake; the novel segment confers no standing (T26).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/fullmetal-alchemist.json", "scripts/ingest/research/batch18/verify/fullmetal-alchemist.md", "https://web.archive.org/web/20050728025135/http://www.asahi.com/culture/theater/TKY200507250335.html"],
  },
  {
    seriesId: 'dragon-ball-super',
    ruleId: 'T26',
    value: [
      { episodes: [79, 80, 81], kind: 'divergence', chapters: "28-30", note: "Substitution, not omission — on CANON rows since the T30 re-pass (the anime's own telling, timeline B): the manga runs the Zeno Expo node as a twelve-God battle royal (ch 28-29) where the anime plays three one-on-one matches vs Universe 9, and the manga's plot depends on the Expo happening — ch 30 opens with the Grand Minister announcing that the Zenos, having enjoyed the Zeno Expo, will proceed with the Tournament of Power, and carries the erasure stipulation, the mortal-level rankings and the ruleset eps 97-131 run on." },
      { episodes: [91], kind: 'partial', chapters: "31", note: "A statement of WHERE the counterpart lies, not a standing: the counterpart pages for this episode are ch 31's closing beat (Buu's two-month hibernation — Mr. Satan finds Buu asleep and phones Bulma), and the rest is the anime's telling of the gathering ch 31 is titled for ('The Super Warriors Gather!'). The row is canon (B/C) under T30 — the hibernation causes eps 92-95 in both tellings." },
      { episodes: [94, 95], kind: 'divergence', chapters: "32", note: "Same node, different telling — on CANON rows since the T30 re-pass: the manga has no Universe 9/4 sabotage plot; ch 32 carries the 24-hour revival, the Capsule-Corp assembly, Frieza's image-training power-up (the anime's True Golden Frieza, the form of eps 108/124/125) and lists the fight the anime dramatises ('Goku vs. Frieza (Final Form) (off-screen)')." },
    ],
    reason: "Batch 18 (2026-08-26, verified R24) wrote these as manga-relative facts on filler/mixed rows; RE-NOTED under T30 at the wave-5 apply (Sean 2026-08-28): dragon-ball-super is a parallel telling (I40), the rows are canon, and the notes state correspondence. The 78 rearranged{28} item is RETIRED (A45, lib/rulings/retired-annotations.ts) — the same node staged differently is divergence{28-29}, written by the wave-5c apply.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-28',
    cite: ["scripts/ingest/research/batch20/out/dragon-ball-super-w5c.json", "scripts/ingest/research/batch20/out/dragon-ball-super-w5e.json", "scripts/ingest/research/batch18/out/dragon-ball-super.json", "scripts/ingest/research/batch20/WAVE5-RECOVERY.md"],
  },
  {
    seriesId: 'soul-eater',
    ruleId: 'T26',
    value: [
      { episodes: [39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51], kind: 'divergence', note: "Divergence point established: ep 38 is the last row that adapts chapters (ch 38-39, partial — already stored). From ep 39 the anime runs its own story to its own ending. en.wikipedia: 'After episode 38, the anime deviated from the manga it was based on which lead to an anime original ending not found in the source material.' ja.wikipedia: 「第36話までは原作の展開を踏襲していたが、原作への追いつきに伴い第37話以降はアニメオリジナルストーリーとして独自の物語で完結した」. The two disagree by two rows (37, 38) because ep 38 still carries the Black☆Star-vs-Kid duel from ch 39; the finer fandom chapter-side index resolves it in favour of 'ep 38 last, ep 39 first diverged'. CONTINUE-READ CONSEQUENCE: the manga's Clown arc (ch 41-44) was never adapted in any form, so the correct post-series reading position for Soul Eater is CHAPTER 40, not a chapter derived from eps 39-51." },
      { episodes: [39], kind: 'partial', chapters: "40", note: "Only the opening scene of ch 40 (Eruka orders Crona back to Medusa) survives into the episode; the chapter's substance and outcome do not. Do not treat this row as covering ch 40." },
      { episodes: [40], kind: 'graft', chapters: "44-45", note: "ch 45's Medusa-arrival/deal scene lifted out of order into an otherwise original episode, with ch 41-43 skipped entirely (ch 44's tail — Medusa's Brew deal — is also lifted; fandom ch 44 differences + en-WP vol 11). An out-of-sequence graft, not a reading position — the row must not advance continue-read past ch 40." },
      { episodes: [42, 46, 47], kind: 'loose_parallel', chapters: "45-60", note: "Reworks recognisable beats of the manga's Operation Capture Baba Yaga Castle arc (ch 45-60) — the assault on Baba Yaga Castle in the Amazon (ch 46-48) and the Black☆Star vs Mifune duel (ch 49, 56-57) — with different causes, participants and outcomes, and without adapting the chapters (ch 46/47/48 are marked 'anime correspondent: None'). In the manga Black☆Star kills Mifune; in the anime he spares him and Mifune joins the DWMA. The wiki's stray 'ch 49 → Episode 47' infobox value has no supporting prose and was not treated as an adaptation claim." },
      { episodes: [43], kind: 'loose_parallel', chapters: "41-43", note: "Uses the manga's Clown concept (ch 41-43, 'The Clown') but nothing of its story: in the manga Maka fights a madness-born clown in a demonic factory, in the anime Kid fights two mechanical Clowns guarding the last magic tool in the town of Sarcophagus. souleater.fandom's Chapter 41 page: 'Although a version of The Clown would appear in the Soul Eater anime, this chapter's story is original to the manga.'" },
      { episodes: [45], kind: 'loose_parallel', note: "Relocates two manga elements into an original scene: Maka's anti-magic Genie Hunter (Majin-gari, used against Arachne late in the manga's Baba Yaga arc) and Medusa's death (dealt by Crona far later in the manga). Here Maka's Genie Hunter kills Medusa — an outcome the manga never has." },
    ],
    reason: "Batch 18 (2026-08-26), verified R24, Sean ruled: Bones' ending is the A-7 class (no Ohkubo credit) — filler + divergence; the two grafted rows are mixed.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/soul-eater.json", "scripts/ingest/research/batch18/verify/soul-eater.md"],
  },
  {
    seriesId: 'outlaw-star',
    ruleId: 'T26',
    value: [
      { episodes: [1, 2], kind: 'divergence', chapters: "vol 1 (ch 1-4)", note: "Same opening events, different execution: the manga's ch 1 antagonist (Wraith, revived as a cyborg, with the Liberty Bell gang) is replaced by Death Rob; Hilda's manga arc keeps her on Sentinel III to her death while the anime sends her to space at the end of ep 2. ja.wikipedia: the anime and manga differ in characterisation and in how the XGP-15A2 is obtained, and Ito said during serialization that the two versions would greatly change the developments along the way while landing on the same final scene (Animage 1997-06, pp.17-18). Recorded as the sibling manga's overlap with the anime (the series is ruled a studio original, SOURCE_TYPE_OVERRIDES); A40/G3: no chapter mapping is meaningful here." },
    ],
    reason: "Batch 18 (2026-08-26), verified R24, Sean ruled the series original (co-primary media-mix); the manga overlap survives as trivia, never as an anchor.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/outlaw-star.json", "scripts/ingest/research/batch18/verify/outlaw-star.md", "https://www.sunrise-world.net/titles/pickup_094.php"],
  },
  {
    seriesId: 'a-certain-scientific-railgun',
    ruleId: 'T26',
    value: [
      { episodes: [20, 21, 22, 23, 24], kind: 'adopted', basis: "author", note: "Poltergeist arc. BASIS = INCORPORATION (Sean's batch-18 class ruling): the source's author wrote the arc's events into the source line — Railgun manga ch 31 names Haruue Erii and ch 32 shows the photo on Mikoto's phone 'taken in episode 20' (chapter body, not cover); Kamachi's Souyaku v7 ch2 has Therestina in prison (the S1 ep-24 outcome); the 2022 Railgun novel has Saten regretting she let Haruue / Edasaki / Janie / Febrie go. HIGH. ja-WP's '2クール目は原作者・鎌池和馬の監修下' sentence is UNCITED — corroboration only, never the basis." },
      { episodes: [17, 18, 19], kind: 'adopted', basis: "author", note: "Poltergeist arc: Haruue's existence and transfer presupposed by manga ch 31/32 and the 2022 novel — incorporation basis, MEDIUM (the ep-20 event anchors the class; these rows carry its setup)." },
      { episodes: [15, 16], kind: 'adopted', basis: "author", note: "Big Spider arc: Kamachi's Item LN v1 ch2 winks at the arc's twist ('You thought Big Spider was led by a guy called Kurozuma? ...'), presupposing the arc happened. Incorporation basis, MEDIUM-LOW — one oblique line." },
      { episodes: [42, 43, 44, 45, 46, 47, 48], kind: 'adopted', basis: "author", note: "Silent Party arc: the 2022 Railgun novel (Kamachi's own prose) has Saten say 'I'd even take Janie or Febrie's help right now! Oh, I never should have let them go!' — presupposing the arc's ENDING (Haruue moved, Febrie and Janie left with Nunotaba). MEDIUM: a single referback, readable as a fourth-wall joke; the Silent Party fandom page makes no canon claim. Souyaku v7's Therestina supports Poltergeist only. Sean's fallback if rejected: 42-45/48 filler, 46-47 filler + graft." },
      { episodes: [13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 41, 42, 43, 44, 45, 46, 47, 48], kind: 'divergence', note: "Anime-original arcs (Big Spider / Poltergeist in S1's second cour; Silent Party in S): director-confirmed original material that departs from the manga's timeline — Kongou is present months before her manga debut (ch 40); Kiyama's revived Child Errors never reappear in the manga. Ruled canon + adopted{author} by INCORPORATION (batch 18 wave 2), except 13 (filler, outside every arc) and 41 (mixed)." },
      { episodes: [41], kind: 'graft', chapters: "39 special, 40 (rat scene), vol-5 omake", note: "zone-acknowledged — anchor-hostile: a gag special and a single scene do not advance the reading position. Refines the stored graft {39.5, 40}: confirmed and extended. The episode carries (a) material from the vol-7 special chapter after ch 39, 'The Iron Bridge is a Sign of Love' (its chapter page lists Adapted To = Railgun S eps 16 AND 17), (b) ch 40's rat-buying scene ('slightly altered' per the ch-40 page), and (c) a volume-5 omake 4-koma staged as the Kuroko/Frenda argument over whose Level 5 acquaintance is better. Graft, not anchor." },
      { episodes: [46], kind: 'graft', chapters: "43 (Item pool scene only)", note: "Stored graft {43} re-verified from both sides: ep 46 (S #22 'STUDY') borrows only the Item swimming-pool scene from manga ch 43 'Negotiation' (ch 43 page: Adapted To = Railgun S ep 22, 'Item pool scene only, though slightly altered'). Ch 43 is properly adapted at ep 49; no anchor here." },
      { episodes: [47], kind: 'graft', chapters: "44 (Aoki scene only)", note: "Stored graft {44} re-verified from both sides: ep 47 (S #23 'Silent Party') borrows a single scene from manga ch 44 'Opening' (ch 44 page: Adapted To = Railgun S ep 23, 'Aoki scene only'). Ch 44 is properly adapted at ep 50; no anchor here." },
    ],
    reason: "Batch 18 wave 2 (2026-08-26), verified R24, SEAN RULED THE CLASS: incorporating an arc's EVENTS/OUTCOMES into the source line adopts (T26 author basis); importing names/designs does not (Twin Star). Gradient recorded per block. The ep-20 cover-art 'graft' proposed by the verdict is DROPPED (artwork is not source material). 41 mixed under T28 (adapts a whole special chapter).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/a-certain-scientific-railgun.json", "scripts/ingest/research/batch18/verify/a-certain-scientific-railgun.md", "https://toarumajutsunoindex.fandom.com/wiki/Toaru_Kagaku_no_Railgun_Manga_Chapter_032", "https://www.baka-tsuki.org/project/index.php?title=Toaru_Majutsu_no_Index:Railgun_Chapter2"],
  },
  {
    seriesId: 'sailor-moon',
    ruleId: 'T26',
    value: [
      { episodes: [167], kind: 'rearranged', chapters: "38, 44", note: "ANCHORED 2026-08-27 (Sean, pages not numbers; A8/A44 amended 2026-09-04): first-time Dream-arc pages deferred behind ep 166's Act 49 — 167 → 44 [38]; the position is truthfully behind, the reorder is this note. Deferred manga content, first-time on screen. The tail of Act 38 (high-school entry; Chibiusa packing for the 30th century, her departure aborted by the new threat; the Outers taking in infant Hotaru) and the opening of Act 44 (the Outers' household, Hotaru's abnormal growth and her vision of the Moon devoured by darkness, her power-up of Uranus/Neptune/Pluto) land here because SuperS dropped the Outer Guardians wholesale. sailormoon.fandom's episode page states 'This episode is based on part of Act 38'; the Super-form and Sailor-Crystal bullets in the same section are Act 44 material." },
      { episodes: [168], kind: 'rearranged', chapters: "44, 48-49", note: "ANCHORED 2026-08-27 (see 167): 168 → 49 [44], the block exits back to Act 49's outcome. Act 44's core (Sailor Saturn's spirit re-awakens Hotaru, returns her past-life memories and ages her; Super Sailor Saturn's debut; the ten guardians uniting) plus the Act 48-49 Eternal beat (the nine pour their power into Sailor Moon; Eternal Moon Article, Eternal Tiare, Eternal Sailor Moon and Starlight Honeymoon Therapy Kiss all debut). sailormoon.fandom: 'Half of this episode is based on Act 44 of the manga'. ja.wikipedia dates each Eternal item/form to 原作第4部 (Dream) and to the anime's 『スターズ』, confirming the relocation across the SuperS/Stars seam." },
      { episodes: [170, 171, 172], kind: 'loose_parallel', chapters: "45, 47", note: "Element-level carryover only — recorded so it is not mistaken for adaptation. The guardians sealed inside mirror shards and later freed (manga Acts 45 and 47, where Zirconia traps Saturn and Chibi Moon and Sailor Moon frees them), Saturn's Silence Wall and Silence Glaive Surprise (both debut in manga Act 45; ja.wikipedia dates both to 原作第4部 and 初代テレビアニメ『スターズ』), and Chibi Moon fading from existence because Mamoru is lost (an idea from the manga's Stars arc, where Chibiusa ceases to exist after Galaxia kills Mamoru) are re-used inside a scenario with no manga counterpart. No manga act is adapted in 169-172; these rows stay filler. (verifier: the Chibiusa-fades beat is the Cauldron endgame, ~Acts 57-59, not 50-51.)" },
    ],
    reason: "Batch 18 wave 2 (2026-08-26), verified R24, Sean ruled: 167-168 mixed — half of 168 is Act 44 (Saturn re-awakens Hotaru; the Eternal debut) and 167 carries Act 38's tail + Act 44's opening (never adapted in SuperS); 169-172 filler; no adoption (Takeuchi: 原作/原案 + GAME 監修 only, documented friction). No anchors — they would run position backwards from ep 166.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/sailor-moon.json", "scripts/ingest/research/batch18/verify/sailor-moon.md"],
  },
  {
    seriesId: 'claymore',
    ruleId: 'T26',
    value: [
      { episodes: [24], kind: 'partial', chapters: "60 (opening section)", note: "Scene 60 is split and never completed in place: its opening (Rigaldo's corpse, Clare's plea to Helen, Deneve taking Undine's sword) is here, its closing (Jean's sacrifice, Clare restored, Jean dead) is displaced to ep 26 in an invented setting, and its middle (Jean stopping Helen; the Northern Army closing in for the last stand) is dropped. T28: the opening section of Scene 60 before the studio ending takes over — filler + partial, not mixed (consensus block)." },
      { episodes: [26], kind: 'graft', chapters: "60 (Jean’s sacrifice, transplanted)", note: "Scene 60's Jean-sacrifice beat is grafted out of sequence into the anime-original volcano finale: Jean is impaled on Clare's mandibles and spends her life realigning Clare's yoki to pull her back from awakening, exactly as in ch 60, but two episodes later, in a location and with a trigger (Raki) that do not exist in the manga." },
      { episodes: [21], kind: 'divergence', chapters: "57", note: "Adapts Scene 57 section by section (five kills, Rigaldo's awakening); the Raki/Isley/Priscilla B-plot is the anime's own. Narrowed from the batch-15 loose_parallel {57-59} (verified R24). Frontier consequence (ep 23 → ch 59?) is a separate C/A ruling." },
      { episodes: [22], kind: 'divergence', chapters: "58", note: "Adapts Scene 58 (Miria pierced, Clare's charge, the arm); B-plot original. Narrowed from loose_parallel {57-59}." },
      { episodes: [23], kind: 'divergence', chapters: "59", note: "Adapts Scene 59 (Helen severs the arm, Clare's claw, Rigaldo shredded); Raki's entrance is the anime's own. Narrowed from loose_parallel {57-59}." },
    ],
    reason: "Batch 18 wave 2 (2026-08-26), verified R24, Sean ruled under T28: 24-26 stay FILLER (the community's 'completely non-canon' block holds; the two Scene-60 fragments are recorded as partial/graft, never as mixed); no adoption (Yagi 原作 only, NTV archived staff page). The 'Madhouse outran the manga' premise is false — 13 chapters were unadapted.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/claymore.json", "scripts/ingest/research/batch18/verify/claymore.md"],
  },
  {
    seriesId: 'gto-great-teacher-onizuka',
    ruleId: 'T26',
    value: [
      { episodes: [27], kind: 'side_story', chapters: "GTO (Great Toroko Oppai) Scenes 1-7 (vols 11-12)", note: "Adapts the GTO (ぐれえと・とろこ・おっぱい) / 'Great Toroko Oppai' side story - Scene 1 日本一のアイドル, Scene 2 マネージャーブギ, Scene 3 明日のための\"その1\", Scene 4 事務所がない!, Scene 5 ヘア出し一番搾り, Scene 6 あの娘のスキャンダル!, Scene 7 明日のために.. - with Onizuka taking manga manager Munakata's role. The Scenes are part of the source work (Kodansha's Comic Days serialization carries them; collected in GTO vols 11-12) but carry NO Lesson number." },
      { episodes: [27], kind: 'graft', note: "POSITION WARNING - do not anchor and do not advance the reader. In Kodansha reading order the Scenes sit AFTER Lesson 92 (Scenes 1-3) and AFTER Lesson 97 (Scenes 4-7), while eps 29-33 immediately afterwards go back and adapt Lessons 75-92. Ep 27 therefore grafts material from ahead of its own position, exactly like the stored ep-40 ch-107 graft." },
      // [25, 26] loose_parallel REMOVED batch 19 wave 1 (Sean 2026-08-26): SJG contains the race — see the side_source entry below
      { episodes: [34], kind: 'loose_parallel', note: "Reuses only the celebrity hidden-camera-prank twist from the Great Toroko Oppai scene that follows Lesson 97, recast onto Onizuka/Saejima/gold/yakuza; 'rehashed into something completely different whilst using a similar event'." },
      { episodes: [22], kind: 'divergence', note: "Substitutes an original two-episode Hakuba arc for manga Lesson 71 とっておきの場所; ep 21 carries Lesson 70, Lesson 71 itself is never adapted (chapter hole between the stored ep21->70 and ep35->72 anchors). (The fan blog's own CH 70-71 / EP 21-22 heading is a story-unit grouping, not an adaptation claim — Lesson 71 is unadapted.)" },
      { episodes: [24], kind: 'divergence', note: "Anime-first: the manga's own Uchiyamada mid-life/daughter chapter is Lesson 143 中年ペイシェンス (vol 18, 2000-12-15), serialized after this episode aired 2000-03-05. Not an adaptation in either direction on the evidence available." },
      { episodes: [28], kind: 'divergence', note: "Replaces the side story's Munakata press campaign with an original rigged beauty contest (MGPC) plus an MMR マガジンミステリー調査班 crossover; rival Hoshino Megumi is anime-only." },
    ],
    reason: "Batch 18 wave 2 (2026-08-26), verified R24, Sean ruled: ep 27 MIXED — it adapts the Toroko Oppai side story Fujisawa serialized INSIDE GTO (Comic Days feed: Scenes 1-3 between Lesson 92/93, 4-7 between 97/98) — the side story IS the source (T28: an omake that is the episode's plot counts), never side_source; no anchor (Scenes have no Lesson number). 25-26 filler + loose_parallel (a character loan from Shonan Junai Gumi, not an adaptation; re-open if SJG proves to contain an Eikichi-vs-Kadena race). 22/23/24/28/34/42-43 filler; no adoption (Fujisawa 原作 + a voice cameo).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/gto-great-teacher-onizuka.json", "scripts/ingest/research/batch18/verify/gto.md", "https://comic-days.com/atom/series/10834108156636906135"],
  },
  {
    seriesId: 'ajin-demi-human',
    ruleId: 'T26',
    value: [
      { episodes: [23, 24, 25, 26], kind: 'divergence', note: "The genuine studio ending: the SDF seizure, the VX missiles and the tunnel burial have no manga counterpart; the manga's own final wave (Iruma base, F-15, the Flood) is ch 58-85, serialised 2018-2021. No Sakurai credit beyond 原作 (Polygon Pictures page, ja-WP staff) → filler, the A-7 class." },
      { episodes: [14, 15, 16, 17, 19, 21, 22], kind: 'divergence', note: "Season-wide, systematic divergence inside otherwise adapted episodes. The single biggest change is a renaming rather than a replacement: ja.wikipedia's plot summary states that the second-wave ambush target is 'フォージ安全の甲斐と李' in the manga and '武蔵重工の橋口' in the anime, and Kai and Li are written off in a news report at ep 17 (原作 9巻41話). Other systematic changes, all sourced from ja.wikipedia's per-character 原作/アニメ版 tables: the hit list carries 15 numbered names killed in order instead of 11 unnumbered ones (5巻23話); Tosaki is removed from the list; Wakai's death (7巻29話) is moved forward to ep 14 and Kishi's (5巻24話) to ep 16; the Health Minister is killed at ep 20 where the manga's ryotei ambush leaves him alive; the Anti-Ajin Special Force is legalised and deployed at eps 20-22 where the manga withholds it until the final wave ; Tosaki's fiancee Ai never dies (manga 10巻45話); Sato acquires 10+ extra anime-original Ajin followers (第2期21話)." },
      { episodes: [15], kind: 'graft', chapters: "23 (Kazuo Sakurai)", note: "The airliner assassination re-uses manga material the anime had skipped: ja.wikipedia's 桜井和夫 entry notes that the method of smuggling the weapon aboard and the cabin conversation 'は、原作の第1ウェーブのグラント製薬への旅客機墜落テロの時と一部同じ描写がされている' — i.e. the manga's first-wave airliner attack on Grant Pharmaceutical (ch 19-20), which S1 ep 11 had replaced with a collapsing building (ja.wikipedia plot footnote, 第1期11話). AllYourAnime independently: 'aspects of his terrorist activity have been adapted from earlier chapters of the manga, specifically the plane terrorist attack that the show replaced with the bombing in the 1st season.'" },
      { episodes: [16, 17, 19], kind: 'rearranged', chapters: "28 before 27/27.5", note: "The anime adapts ch 28 (Kotobuki and Kaito in juvenile hall) BEFORE ch 27/27.5 (Shimomura's origin): ep 16 pulls ch 28's opening forward, ep 17 adapts ch 28's body, and only ep 19 doubles back for ch 27/27.5. AllYourAnime states it twice — 'the anime skips a couple flashback chapters for Shimomura' (ep 16 article) and 'this means the anime jumps over chapters 27 and 27.5. Instead we open with content from Chapter 28' (ep 17 article), then 'it does utilize a few chapters that were initially skipped over' (ep 19 article). Ordering matters for anchors: the covered set across eps 16-19 is 26, 28, 27, 27.5, not a monotone run." },
      { episodes: [19], kind: 'abridged', chapters: "27, 27.5", note: "Ch 27/27.5 are severely truncated. ja.wikipedia's 下村泉 アニメ版 note enumerates the cuts and changes: '彼女の過去のエピソードは大幅に省略・変更されている。変更点は戸崎と初めて会った時に亜人の存在を知らないこと、実父は彼女が15歳の時に事故死したこと。省略されたのはバイト先・家庭内・学校での出来事や自殺未遂、義父の強姦未遂など'. AllYourAnime lists the same omissions (the convenience-store job, the drained bank account, the cheating boyfriend, the graveyard scene replaced with an apartment visit)." },
      { episodes: [20, 24, 26], kind: 'loose_parallel', note: "Anime-original episodes that touch a source beat without adapting it. Ep 20: the Minister's meeting is 'a riff on the same meeting presented in the manga' (ch 29) with the outcome inverted — Sato attends and kills him, where in the manga he skips it out of boredom and the Minister lives. Ep 24: a compressed echo of the Kei/Nakano argument (ch 43) and a Tosaki/Kei reunion conversation 'similar... to one of the manga's latest chapters' (ch 48). Ep 26: the Shimomura-vs-Tanaka duel 'hearkening to the manga's big moment between the two during the Forge Security Arc' (ch 38-39), relocated to the finale. None of these carry source standing on their own." },
      { episodes: [21], kind: 'loose_parallel', chapters: "31, 31.5 (story position only)", note: "Story position only: the episode sits at ch 31/31.5's place in the run without adapting a scene (the 'Nakano needling' beat is manga content AllYourAnime never places here). T28 → filler + loose_parallel." },
      { episodes: [22], kind: 'partial', chapters: "32-42 (loose)", note: "Very loose reworking of the second wave: Hirasawa's death (ch 38), Suzumura/Manabe's deaths (ch 40), the tranquiliser / IBM-revival twist (ch 41-42) — plus a separable anime-original tail (VX theft, Hashiguchi, Sokabe). Mixed on the same standard as ep 17." },
      { episodes: [23], kind: 'loose_parallel', chapters: "43, 44 (echoes)", note: "Nagai's reaction and an Okuyama conversation echo ch 43/44 with different portrayals — contact points comparable to ep 20 → filler (T28); the studio ending starts here." },
    ],
    reason: "Batch 18 wave 2 (2026-08-26), verified R24 (14 ja-WP 巻話↔第2期N話 pairs verbatim; AllYourAnime independent), Sean ruled: the batch-12 season-level 'anime-original' premise was WRONG — 14-22 adapt manga ch 23-42; 14/15/16 canon, 17/19/22 mixed, 18/20/21/23-26 filler; only 23-26 are the studio ending; no adoption. C-family follow-ups (ep-13 continue 22→23; series continue 29, not ~43) are a narrow task.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/ajin-demi-human.json", "scripts/ingest/research/batch18/verify/ajin-demi-human.md", "https://ja.wikipedia.org/wiki/亜人_(漫画)"],
  },
  {
    seriesId: 'chrono-crusade',
    ruleId: 'T26',
    value: [
      { episodes: [22], kind: 'partial', chapters: "v7 (Satella / Fiore crystallisation)", note: "ANNOTATION-ONLY, never a position (same treatment as the stored ep-21 graft). Satella's confrontation with Fiore and the sisters' mutual impalement retells the manga's Eden-battle scene in which Satella instead crystallises herself together with Fiore — both survive there and are recovered in 1994. Manga side: vol 7 (Acts 43-48, Dec 2003); the act is 'Flower of Stone' (Act 47) by title, which I could NOT confirm independently, so no act number should be written into an anchor. The series' adaptation bound remains ch 30 (MangaUpdates). T28: one climactic scene retold inside the studio ending → filler + partial, not mixed. Never write an Act number (47 is unconfirmed)." },
    ],
    reason: "Batch 18 wave 2 (2026-08-26), verified R24, Sean ruled: 22-24 filler (the studio ending; Moriyama 原作 only; the manga's own ending printed a month before ep 24 aired); the Satella/Fiore scene is recorded as partial. total_chapters 59 is RIGHT (56 Acts + 2 extras + epilogue). Eps 15-16 → narrow re-look (likely filler).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/chrono-crusade.json", "scripts/ingest/research/batch18/verify/chrono-crusade.md"],
  },
  {
    seriesId: 'soul-eater',
    ruleId: 'T26',
    value: [
      { episodes: [37], kind: 'partial', chapters: "38 (slivers)", note: "Joe's arrival and an Eruka/Crona beat are ch-38 slivers inside an otherwise original episode (fandom: no corresponding chapters; ja-WP anime-original from 37; AFG chapters []). T28 → filler + partial; keeps the batch-17 loose_parallel." },
    ],
    reason: "Batch 18 (2026-08-26) T28 repairs, Sean ruled: 37, 39, 40 → filler — the ch-40 opening scene (39, partial) and the grafted ch-44/45 Medusa deal (40, graft) are fragments inside Bones' original ending; the ties stay as annotations.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/verify/soul-eater.md"],
  },
  {
    seriesId: 'dragon-ball-super',
    ruleId: 'T26',
    value: [
      { episodes: [94, 95], kind: 'partial', chapters: "32 (one restaged scene each)", note: "Ep 94 carries the Team U7 assembly at Capsule Corp, ep 95 Goku and Frieza's battered arrival (ch 32) — one restaged scene each inside anime-original two-parters. T28 → filler + partial (same shape as 91)." },
    ],
    reason: "SUPERSEDED ON STANDING, KEPT AS THE WHERE-fact (T30 re-pass 2026-08-28: 91/94/95 are CANON — the partial rows state where the counterpart pages lie, not a typing). Original ruling — batch 18 (2026-08-26) T28 repairs, Sean ruled: 91, 94, 95 → filler — original episodes with one restaged ch-31 / ch-32 scene each; 78 stays mixed (ch 28's assembly and announcement carry the episode).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/verify/dragon-ball-super.md"],
  },
  {
    seriesId: 'fullmetal-alchemist',
    ruleId: 'T26',
    value: [
      { episodes: [24], kind: 'partial', chapters: "15 (fragment)", note: "'Has some adapted content from Chapter 15' (fma.fandom) inside an otherwise Bones-original episode — T28 → filler + partial." },
      { episodes: [40, 41], kind: 'graft', chapters: "30 (Martel dies inside Al; Bradley's ouroboros)", note: "Chapter 30's Martel-dies-inside-Al beat — Bradley's eyepatch, the sword through the armour gap — is the closing scene of ep 40 and a recall in ep 41, inside Bones' Lior/Dante plotline. The last manga contact of the 2003 series; T28 → filler + graft (Claymore-26 shape), coverage stays on 8/21/29/30/32." },
    ],
    reason: "Batch 18 (2026-08-26) T28 repairs, Sean ruled with Cursor: 24, 40, 41 → filler; the ch-15 fragment and the ch-30 Martel beat are recorded as partial/graft so the UI can surface them without painting the rows mixed.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/verify/fullmetal-alchemist.md"],
  },
  {
    seriesId: 'one-piece',
    ruleId: 'T26',
    value: [
      { episodes: [453, 454, 455, 456], kind: 'side_story', chapters: "cover-page serial ch 543-560 (covers)", note: "The Straw Hat's Separation Serial — Oda's cover-page side story animated during Luffy's Impel Down → Marineford travel; each episode's plot is the serial, padded with anime-original antics. Canon per the wiki's Canon page; ja-WP does not bold them. POSITION-LESS (A44): the cover chapters run 5-11 ahead of the main line — never anchor." },
      { episodes: [213], kind: 'divergence', chapters: "313", note: "Same insertion already annotated divergence{313} on eps 214 and 216 (batch 17): Toei added three extra Davy Back games after the Groggy Ring 'to lengthen the storyline', the Roller Race replacing the manga's Combat round as the finale of the first three-coin set. This is a STRUCTURAL divergence marker, not adapted content — ep 213 carries no manga panel. The displaced beat is ch 313's: in the manga winning the Groggy Ring (ch 313) is what wins Chopper back, whereas the anime holds Chopper's return until the end of the invented Roller Race, i.e. the opening of ep 215." },
      { episodes: [215], kind: 'graft', chapters: "313 p.8-9", note: "Chapter 313's own Anime Episodes section credits ep 215 p.8-9 (Chopper returned to the crew); the rest is the added Roller Race / Dodgeball / Red-Light games. T28 → filler + graft." },
      { episodes: [499], kind: 'divergence', chapters: "585", note: "Continues the anime-original expansion of ch 585's 'and from day to day they kept getting stronger' montage that is already annotated divergence{585} on eps 497 and 498 — same ellipsis, same annotation kind kept for consistency. The episode itself carries no adapted panel (Naguri and his ship are anime-only); its closing beat, Bluejam ordering his crew to tell Sabo's father they have found him, is the set-up for the capture that ends ch 585 and is adapted in ep 500." },
      { episodes: [506], kind: 'graft', chapters: "593", note: "The one canon scene the wiki names — Robin on Tequila Wolf: the Revolutionaries ask her to come to Dragon, she answers that she has to reach her crew, and they hand her the newspaper. That is ch 593's opening (Bunny Joe, 'the Light of the Revolution', the crow delivering the paper), pre-played here and then animated in full in ep 510, whose infobox reads 'Chapter 591 p.17-19 and Chapter 593 p.2-11'. Every other strand of ep 506 (Zoro vs the Humandrills and Mihawk's arrival, Chopper brokering peace between the Torino natives and the birds, Nami, Usopp, Sanji, Franky, Brook receiving the paper) is anime-original. Chapter cited for the tie only — A1: no anchor on a filler row, and ch 593 is already anchored by ep 510." },
      { episodes: [775], kind: 'loose_parallel', chapters: "822", note: "The episode dramatises, at feature length and with invented complications, the single event the manga reports as already complete on the first page of ch 822 ('Chopper and the minks finish bandaging the wounds on Zunesha's front left leg'). No manga panel is adapted here — ch 822 is adapted by ep 776 — but the episode is not free-standing filler either: it occupies the off-panel interval between ch 821 and ch 822." },
      { episodes: [1084], kind: 'loose_parallel', chapters: "1056-1057", note: "Stages the Wano goodbyes that ch 1056 only refers to (Hiyori's line) and that ch 1057 skips over on the way to the Tokage Port departure. Two beats are consistent back-fills of later manga reveals rather than adaptations: Chopper handing Bepo the Sulong drug used in ch 1081, and Usopp buying the black cloth that becomes Momonosuke's Jolly Roger in ch 1057." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26), verified R24, Sean ruled: the cover-serial rows are mixed + side_story and position-less (A44); every filler row keeps its tie.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/one-piece.json", "scripts/ingest/research/batch18/verify/one-piece.md"],
  },
  {
    seriesId: 'akame-ga-kill',
    ruleId: 'T26',
    value: [
      { episodes: [20, 21], kind: 'rearranged', chapters: "41-43, 46, 51-53, 56", note: "ja.wikipedia's phrase for the whole post-ep-19 run is 原作エピソードを流用した — manga episodes REPURPOSED into an anime-original development. These two rows are where that shows: the anime skips the Wild Hunt arc almost entirely (ch 44, 45, 47, 48, 49, 50 are never adapted, and ch 39 and 41 only in fragments), pulls ch 46 and 51-53 forward, and drops Esdeath's ch 42-43 battle with Najenda and Susanoo — cut from ep 19 — into the middle of ep 21's execution rescue. Adapted chapters therefore run out of order and with gaps behind them. Ch 56 (Mine kills Budo with Pumpkin's all-out shot; Pumpkin shatters) is ep 21's climax with ONE outcome changed (coma → death) — and it was published after broadcast: the strongest shared-outline evidence. Position-less (A44)." },
      { episodes: [20, 21, 22, 23, 24], kind: 'divergence', chapters: "51-78", note: "The branch point. From ep 19 the anime runs a story the manga does not tell, and every major outcome in this block is contradicted by the source Takahiro went on to finish two years later: Lubbock dies in both (ch 52 — cut in half by Izou after strangling Syura; the manner differs), Mine dies in ep 21 (survives in the manga), Budo is killed by Mine's Pumpkin blast in both (ch 56); in the manga Mine falls into a coma (ch 57), in the anime she dies, Kurome dies in ep 22 (survives and starts over with Wave), Tatsumi dies in ep 23 (survives permanently transformed, and has a child with Mine). Note the outline overlap, which is evidence of a shared plan rather than of adaptation: the anime's ep 22, 23 and 24 titles (妹を斬る, 皇帝を斬る, アカメが斬る!) are exactly the kanji titles Takahiro later gave manga chapters 64/65, 74 and 78, covering the same three set-pieces with the opposite outcomes. Ep 22 (Kurome's death) is NOT in the director's account of Takahiro's outline — divergence, not retconned." },
      { episodes: [23, 24], kind: 'retconned', note: "The anime ending — Tatsumi dies fighting the Emperor's Teigu (23), the final battle is Akame vs Esdeath (24) — was TAKAHIRO'S OWN planned outline, supplied to the staff with him on site (director Kobayashi Tomoki, animeanime.jp 2015-01-20/21: 「タカヒロさんが考えていた物語の流れや結末を聞いていて…『タツミがシコウテイザーと戦って死ぬ』ことも最終決戦がアカメ対エスデスになるっていうのも決定していました」); the manga later CHANGED it (「アニメがあったから原作が変化した」). Standing is relative to the source as finished → filler + retconned (the world-trigger 49-63 shape), never canon + adopted." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26), verified R24, Sean ruled (with Cursor): 23-24 retconned author outline; 22 divergence; 20/21 mixed, position-less.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/akame-ga-kill.json", "scripts/ingest/research/batch18/verify/akame-ga-kill.md", "https://animeanime.jp/article/2015/01/20/21646.html", "https://animeanime.jp/article/2015/01/21/21664.html"],
  },
  {
    seriesId: 'black-clover',
    ruleId: 'T26',
    value: [
      { episodes: [55], kind: 'side_source', chapters: "Abareushi no Sho: story 1 'Boy's Challenge'", note: "Adapts 'Black Clover: Abareushi no Sho' (ブラッククローバー 暴牛の書, Viz: 'The Book of the Black Bulls'; fandom romanises it 'Bogyu no Sho' / 'Stubborn Bull Book'), the first Black Clover light novel: author Johnny Onda, illustrator Yuki Tabata, Shueisha Jump J-Books, released 4 August 2016, 256pp, ISBN 978-4-08-703400-4 — the same day as manga Volume 7, with a cover illustration that lines up with it. Ep 55 = story 1 'Boy's Challenge'; ep 56 = story 4 'Bulls'. English Wikipedia independently confirms the novel's existence, author, imprint and date ('Three novels written by Johnny Onda have been released under the Jump J-Books imprint. The first, Black Clover: Abareushi no Sho ... was released on August 4, 2016'). This is a DIFFERENT licensed work from the series' source manga, so side_source — not adopted{author} (Tabata illustrated; an illustrator's name is not an adoption act), and not the 130-157 Tabata-supervised class. FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): a licence is not adoption). (Bōgyū no Sho, 暴牛の書 — Jump J-Books 2016-08-04; the Itachi Shinden precedent.)" },
      { episodes: [56], kind: 'side_source', chapters: "Abareushi no Sho: story 4 'Bulls'", note: "Adapts 'Black Clover: Abareushi no Sho' (ブラッククローバー 暴牛の書, Viz: 'The Book of the Black Bulls'; fandom romanises it 'Bogyu no Sho' / 'Stubborn Bull Book'), the first Black Clover light novel: author Johnny Onda, illustrator Yuki Tabata, Shueisha Jump J-Books, released 4 August 2016, 256pp, ISBN 978-4-08-703400-4 — the same day as manga Volume 7, with a cover illustration that lines up with it. Ep 55 = story 1 'Boy's Challenge'; ep 56 = story 4 'Bulls'. English Wikipedia independently confirms the novel's existence, author, imprint and date ('Three novels written by Johnny Onda have been released under the Jump J-Books imprint. The first, Black Clover: Abareushi no Sho ... was released on August 4, 2016'). This is a DIFFERENT licensed work from the series' source manga, so side_source — not adopted{author} (Tabata illustrated; an illustrator's name is not an adoption act), and not the 130-157 Tabata-supervised class. FILLER + side_source (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md): a licence is not adoption). (Bōgyū no Sho, 暴牛の書 — Jump J-Books 2016-08-04; the Itachi Shinden precedent.)" },
      { episodes: [56], kind: 'partial', chapters: "81 p.14-17; 82 p.1-9 (restaged)", note: "Closes on ch 81 p.14-17 (Vanessa swallowed by the gate — the only inline ref crediting ep 56) plus a restage of ch 82 p.1-9 (the Fanzell-house conversation; inline refs credit eps 54/57). Inside held position (ep 54 END 82, ep 57 START 82) → annotation only, NO anchor." },
    ],
    reason: "RE-RULED 2026-09-05 (the T26 adoption sitting): 55-56 are FILLER + side_source — a licence is not adoption (the T6 pin carries the type). Batch 18 wave 3 (2026-08-26), verified R24, Sean ruled: novel episodes are side_source; the manga frame on 56 is a partial, never a mix (two licensed works are two standings).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/black-clover.json", "scripts/ingest/research/batch18/verify/black-clover.md"],
  },
  {
    seriesId: 'noragami',
    ruleId: 'T26',
    value: [
      { episodes: [11, 12], kind: 'divergence', note: "S1's Rabo finale is anime-original: the studio's arc to Adachitoka's brief 原作の未来を奪わない形で; Adachitoka supplied the character's 原案 only; Rabo entered the manga in 2021 as a prequel gaiden (character canon, not story adoption)." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + divergence; adoption rejected (character 原案 is not a story act).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/noragami.json"],
  },
  {
    seriesId: 'sgt-frog',
    ruleId: 'T26',
    value: [
      { episodes: [180, 357], kind: 'divergence', note: "ja-WP ● index: no 原作に沿った内容 segment on either row; 357 is the anime's originally-planned finale (studio ending)." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler; ja-WP's segment-grain ● index is the source of record.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/sgt-frog.json"],
  },
  {
    seriesId: 'vinland-saga',
    ruleId: 'T26',
    value: [
      { episodes: [5], kind: 'graft', chapters: "21.5 (vol-3 gaiden はたらくユルヴァちゃん)", note: "Carries the volume-3 gaiden 'Ylva at Work' (はたらくユルヴァちゃん, Hataraku Yuruva-chan), numbered chapter 21.5 between ch 21 and ch 22, 14 pages, first published in issue 2006-07 (25 May 2006) — Leif and the village boys return to Iceland with Thors' war chest and the news that Thorfinn is missing; then, in 1003 AD, Ylva works herself to exhaustion so Helga can rest, spears the whale in the bay, and finally breaks down crying when her mother takes the weaving stick from her hands. Transplanted forward roughly five volumes to sit against the ep-4/ep-6 position (ch 16-17); the chapter's own wiki page reverse-indexes |episode=[[Episode 5]]. This is a real chapter tie inside an otherwise anime-original episode, recorded per T28 as an annotation and NOT as position: ch 21.5 is far ahead of the ep-5 reading position and eps 11 ('A Gamble', ch 21-22) later adapt the surrounding chapters, so no anchor and no continue-read effect." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + graft (T28); eps 7-8 adapt ch 1-2 AFTER eps 1-6 adapt 2-17 — a deliberate rearrangement.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/vinland-saga.json"],
  },
  {
    seriesId: '86-eighty-six',
    ruleId: 'T26',
    value: [
      { episodes: [10], kind: 'side_story', chapters: "LN vol 10: The Banks of Lethe (ch 8), Fido, Varlet; manga vol-1 side story; vol 2 ch 2 opening", note: "Front half adapts 'The Banks of Lethe' (vol 10 ch 8) directly; the back half is an anime-arranged Fido-POV montage built on the 'Fido' and 'Varlet' stories + the manga-vol-1 side story (For Nameless Soldiers Have No Graves); the last ~30 s = vol 2 ch 2's opening. Asato Asato supplied the vol-10 content to the director ahead of time and supervised the script (BD booklet interview, fan TL hackmd.io/@felza127/86interview5). Same source, not mainline volume progression → side_story. ANN's 'anime original' reading recorded as dissent." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26), verified R24, Sean ruled: canon + side_story.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/86-eighty-six.json", "scripts/ingest/research/batch18/verify/86-eighty-six.md", "https://hackmd.io/@felza127/86interview5"],
  },
  {
    seriesId: 'demon-slayer-kimetsu-no-yaiba',
    ruleId: 'T26',
    value: [
      { episodes: [27], kind: 'loose_parallel', chapters: "53-54", note: "Reading-position tie only (T28: record the tie, do not let it colour the typing): the episode is placed inside manga ch 53 by the fandom's own Anime Notes, and its final scene - Fuku watching Inosuke headbutt the locomotive while Zenitsu scolds him - is an original-vantage restaging of the trio's arrival at the station, the beat the manga uses to open ch 54 (adapted in ep 26, pp. 1-4). No manga pages are adapted." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + loose_parallel. RM81 wave 1 (verified R24), Sean ruled 2026-12-20: kept; the note's '(adapted properly in ep 28)' corrected to ep 26's pp. 1-4 (fandom Episode 26's field '54 (p. 1-4)', Chapter 54's 'anime episode = 26, 28'; ep 28 starts at p. 5), the episode's own captions showing the tie is a 20-second restaging of those pages.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: ["scripts/ingest/research/batch18/out/demon-slayer-kimetsu-no-yaiba.json", 'scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba.json', 'scripts/ingest/research/rm81/verify/demon-slayer-kimetsu-no-yaiba.md'],
  },
  {
    seriesId: 'durarara',
    ruleId: 'T26',
    value: [
      { episodes: [25], kind: 'loose_parallel', note: "Records the tie without treating it as adaptation: the OVA gives Mairu Orihara, Kururi Orihara and Max Sandshelt (all three debut in LN volume 4 chapter 1, per their fandom character infoboxes) their first ANIME appearance ahead of x2 Shou ep 1, which is where vol 4 is actually adapted. Plot events are original; only the cast is pulled forward. The closing scene deliberately mirrors ep 1 (Mikado meeting a new arrival at the station)." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + loose_parallel (medium).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/durarara.json"],
  },
  {
    seriesId: 'fullmetal-alchemist-brotherhood',
    ruleId: 'T26',
    value: [
      { episodes: [1], kind: 'divergence', note: "An anime-original story: the hunt for Isaac McDougal, the Freezing Alchemist, a character of the 2009 anime (fma.fandom's Episode 1 page: 'an anime-original story'; its Episode 2 page: 'the first episode which is canon to the manga'). ja-WP (its revision of 2026-10-31): the series mostly follows the manga outside episodes 1 and 27, a recap; in the manga an 'Isaac unit' appears by name only, and whether it is the character's basis is unknown. Not adopted (T26): Isaac's design was drawn from Arakawa's rough illustration (the official guidebook, via ja-WP); she attended script meetings several times (Nintendo DREAM 2009, via ja-WP), and for the first episodes attended the meetings and checked the storyboards and the scripts (Irie, ANN 2017-11-30). That is a check of the series' opening as a whole, its canon episodes included, not of this episode's story: not from the source, so filler, with the author's check named here." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + divergence; adoption laid out, not proposed. RM81 wave 2 (my call 1 of 2026-12-20): stays filler, the note giving the author's check; my words: \"technically filler ... because it's not directly from source, it's called filler, but then we can give some context to ... where the oversight was.\" The note's wording as the second read corrected it (verify/fullmetal-alchemist-brotherhood.md, notes 1 to 5).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/fullmetal-alchemist-brotherhood.json", "scripts/ingest/research/rm81/out/fullmetal-alchemist-brotherhood.json"],
  },
  {
    seriesId: 'high-school-of-the-dead',
    ruleId: 'T26',
    value: [
      { episodes: [13], kind: 'abridged', note: "Format note, not a typing claim: the OVA OPENS with a fast recap montage of episodes 1-12 (Takashi voiceover, intercut with ecchi shots) before its original island story begins. Entry format = OVA (~16 min), bundled as a Blu-ray with the limited first-press edition of manga volume 7 (2011-04-26), never broadcast." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + abridged (recap opening).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/high-school-of-the-dead.json"],
  },
  {
    seriesId: 'naruto-shippuden',
    ruleId: 'T26',
    value: [
      { episodes: [28], kind: 'partial', chapters: "275-276 (seam fragments)", note: "T28 tie record, not a typing claim: inside the original clone-fight material the episode carries two genuine manga beats - Chiyo collapsing from Sasori's poison and refusing to return to Sunagakure (the closing page-beats of ch 275, per Narutopedia's chapter summary) and Naruto's declaration that he will finish Deidara if Kakashi's Mangekyo fails (the opening of ch 276). Both sit on the 275/276 seam that eps 27 and 29 already carry, so no anchor moves; the episode's own job is the anime-invented middle of the clone fights." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26): filler + partial (T28).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/naruto-shippuden.json"],
  },
  {
    seriesId: 'sword-art-online',
    ruleId: 'T26',
    value: [
      { episodes: [50], kind: 'adopted', basis: "author", note: "Ordinal Scale (2017-02-18 movie, AFL #50, AniList 21403): Kawahara Reki wrote story + screenplay (official site 脚本 川原礫・伊藤智彦; ja-WP 川原書き下ろしの完全オリジナル作) and two OS-continuity prose stories (Hopeful Chant, Dengeki 2017-03; Cordial Chords, BD 完全生産限定版 2017-09). Basis = AUTHORSHIP (a specific act), not incorporation: the film is 原作未収録 (ja-WP); the Unital Ring line proceeds from the post-OS world state (vol 21 ch 1 Augma). Structure: a movie numbered into the run — N7 + kind: movie component, separately." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26), verified R24, Sean ruled: canon + adopted{author}.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/sword-art-online.json", "scripts/ingest/research/batch18/verify/sword-art-online.md", "https://sao-movie.net/staffcast/"],
  },
  {
    seriesId: 'rurouni-kenshin-2023',
    ruleId: 'T26',
    value: [
      { episodes: [44], kind: 'divergence', note: "京都大火（中編）: adapts zero Acts (fandom chapter= blank; Acts 100/101 → Part One, 102 → Part Three — the shared titles are a trap, never anchor 44 to Act 101). The Aoshi-on-the-Rengoku duel and the Juppongatana street fights are the anime's own. Watsuki holds a season-wide 脚本監修 credit and the Rengoku block was 'expanded in consultation' (Real Sound 2024-11-09 — block-level, 相談); no per-episode act is documented (the 炸裂弾 redesign answers a question about ep 25), so no adoption — the Kodachi class. Ep 34's basis (the exhibition ネーム) is independent and stands." },
    ],
    reason: "Batch 18 wave 3 (2026-08-26), verifier REFUTED the per-episode author act, Sean ruled: filler + divergence, no series-level regime.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ["scripts/ingest/research/batch18/out/rurouni-kenshin-2023.json", "scripts/ingest/research/batch18/verify/rurouni-kenshin-2023.md", "https://realsound.jp/movie/2024/11/post-1829130.html"],
  },
  {
    seriesId: 'gto-great-teacher-onizuka',
    ruleId: 'T26',
    value: [
      { episodes: [25, 26], kind: 'chain_source', chapters: "Shonan Junai Gumi: ch 239-242 (the 'Last Signal' arc, tankōbon vol 27; SJG ch 234-242 by the volume)", note: "CHAIN WORK (T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md), I41): Shonan Junai Gumi! is Fujisawa's own prequel manga — a named, countable instrument telling the same continuous story (Onizuka's biker youth → GTO), so the rows are canon told out of order, not a foreign source. Adapts Shonan Junai Gumi! (Tohru Fujisawa, Weekly Shonen Magazine / Kodansha, 267 ch / 31 vols) — the 'Last Signal' arc, tankobon vol 27, SJG ch 234-242: ch 239 Kadena challenges Eikichi, 240-241 'Last Signal 1/2' the Route 134 race, 242 the crash flashback and the second race; the identical ¥30,000,000 for her brother. SJG chapter numbers are ANOTHER work's space — never a GTO Lesson, never an anchor (chain_source is position-less, A44; position holds at the last anchor). Kodansha's vol-27 blurb, GTO fandom SJG tankobon list, MangaDex chapter titles, ja-WP 嘉手納南風, en-WP." },
      { episodes: [25, 26], kind: 'divergence', note: "The SJG arc is recast wholesale for the GTO cast — Kadena replaces the manga nurse Moritaka, and ja-WP records the continuity contradiction it creates (in the anime she has never met Onizuka; in SJG she was his class teacher). Restages the arc's spine (ep 26 most closely); SJG's kanji tests / tattoo / Bay Bridge beats have no counterpart." },
    ],
    reason: "RE-KINDED 2026-09-05 (the T26 adoption sitting, G3): side_source → chain_source — SJG joins the reading chain (lib/rulings/source-chains.ts); the batch-19 side_source key is retired (A45). Batch 19 wave 1 (2026-08-26), verified R24 against five sources incl. Kodansha's own vol-27 product page, Sean ruled: 25-26 CANON + side_source — SJG DOES contain the Eikichi-vs-Kadena race as a nine-chapter story, so the batch-18 ruling's own reopen clause fires; carved out of the A-7 block. Both rows anchor-hostile (another work's chapter space). No GTO Lesson consumed; the ep 21 → 70 / continue 75 chain stands.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch19/out/gto-great-teacher-onizuka.json', 'scripts/ingest/research/batch19/verify/gto.md', 'https://kodansha.co.jp/comic/products/0000004454'],
  },
  {
    seriesId: 'trigun',
    ruleId: 'T26',
    value: [
      { episodes: [18], kind: 'chain_source', chapters: "Trigun Maximum: ch 1 'HERO REBORN', ch 2 'LINA' (TM vol 1)", note: "Adapts Trigun Maximum ch 1 'HERO REBORN' + ch 2 'LINA' (TM vol 1) — the SEQUEL manga's own numbering, NOT convertible to this entry's Trigun (ch 0-20) space; both wikis publish continuous overall numbers (21/22) that must never enter it. trigun.fandom Goodbye_for_Now + TM Chapter 1/2; trigunwiki HERO REBORN + GOODBYE FOR NOW." },
    ],
    reason: "RE-KINDED 2026-09-05 (the T26 adoption sitting, G5): the 09-04 chain ruling wrote a research-origin chain_source on ep 18 but left this ruling entry re-asserting side_source every heal pass — two records contradicting each other on the same chapters, invisible to side_source_on_chain because the work label was null. Now chain_source with the label; the side_source key is retired (A45). Batch 19 wave 1 (2026-08-26), verified R24, Sean ruled: ep 18 is anchor-hostile (A44, another chapter space) and carries the Trigun Maximum fact. Eps 19-20's Trigun Maximum ties are a batch-20 block look (the dates make ep 19 → TM 3-6 direct, ep 20 one-directional).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch19/out/trigun.json', 'scripts/ingest/research/batch19/verify/trigun.md'],
  },
  {
    seriesId: 'dragon-ball-super',
    ruleId: 'T26',
    value: [
      { episodes: [18, 19, 20, 21, 23, 24, 25, 26, 27], kind: 'side_source', chapters: "Resurrection 'F': the 2015 film 『ドラゴンボールZ 復活の「F」』 (原作・脚本 鳥山明)", note: "Adapts the theatrical film 『ドラゴンボールZ 復活の「F」』 / Dragon Ball Z: Resurrection 'F' (Toei, 2015-04-18, 94 min) — 原作 AND 脚本 = 鳥山明 (his first sole screenplay); ja-WP in both directions (the TV arc 再構成・再制作 from the film; the film as 原作 of フリーザ復活編). The DBS manga (the series' source) skipped the arc entirely (Kanzenshuu: Beerus ch 1-4 → Champa ch 5+; ja-WP 漫画：未登場; fandom's empty chapter field) and incorporates its events only by reference (ch 5's opener; ch 32 Whis-to-Old-Kai, narration with flashback panels). No chapter position exists in the DBS space — off-source rows, position holds at ep 18's predecessor. Toyotarou's 3-chapter promotional 'DBZ: Resurrection F' manga (chs 1-2 pre-release, ch 3 three days after) stops before Golden Frieza and cannot source 25-27; the Film Animation Comic (2015-12-04) postdates the arc." },
      // T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md), G2: the film's material is ADOPTED on the author basis — Toriyama is credited 原作 AND 脚本 (his first sole screenplay; Toei's staff page, ja-WP in both directions). 'The source's author wrote the material' is the plainest reading of T26's author test — a specific act on a specific arc. T30 keeps the record shape (a film the anime adapts is side_source, not A-E); this is the basis that was owed.
      { episodes: [18, 19, 20, 21, 23, 24, 25, 26, 27], kind: 'adopted', basis: 'author', chapters: "Resurrection 'F': the 2015 film", note: "adopted{author} — 鳥山明 wrote the film (原作・脚本; the batch-19 note's own citation: ja-WP 復活の「F」, Toei). The rows stay canon on that act, not on the licence (T26, the adoption sitting 2026-09-05). Ep 6 (Battle of Gods) is NOT covered: that film's 脚本 is 渡辺雄介, Toriyama is credited 原作・ストーリー — a different credit, a separate call (T30's load-bearing test on a shared arc)." },
      { episodes: [19, 20, 21, 23, 24, 25, 26, 27], kind: 'divergence', note: "A nine-episode TV expansion of a 94-minute film: roughly half the runtime is Toei-added material (the thousand-soldier battle extended, Tagoma's death vs the film, Ginyu — who does not appear in the movie — per fandom). Row 22 is filler by batch 18." },
    ],
    reason: "ADOPTED 2026-09-05 (the T26 adoption sitting, G2): canon on adopted{author} (原作・脚本 鳥山明), not on the licence. Batch 19 wave 1 (2026-08-26), verified R24, Sean ruled: 18-21, 23-27 stay CANON + side_source{the Resurrection 'F' film}, NOT filler under the letter of T27 — a licensed work by the source's author, adapted; the author's sole screenplay and the manga's incorporation of the events are recorded in the note, not stacked as adopted{author}. Nine rows anchor-hostile by shape (no A44 entry needed: side_source rows are off-source). Eps 1-14 (made from Battle of Gods the same way) are NOT extended here — unresearched this wave.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['scripts/ingest/research/batch19/out/dragon-ball-super.json', 'scripts/ingest/research/batch19/verify/dragon-ball-super.md', 'https://ja.wikipedia.org/wiki/ドラゴンボールZ_復活の「F」'],
  },
  // ---- T26, the adoption sitting (Sean 2026-09-05, research/batch22/T26-SITTING.md), G3: the author's own other MANGA is a chain question (I41), not adoption
  {
    seriesId: 'cobra-the-animation',
    ruleId: 'T26',
    value: [
      { episodes: [10, 11, 12, 13], kind: 'chain_source', chapters: "Galaxy Knights: the six Super Jump instalments (1996; JC Deluxe full-colour vol 4 / KADOKAWA 廉価版 vol 14)", note: "CHAIN WORK (I41): COBRA ギャラクシー・ナイツ is Terasawa's own later Cobra serial — a named, countable manga in the same continuity, so eps 10-13 are canon told out of order, position-less (another edition's space, A44). ja-WP's 各話リスト carries 原作エピソード = ギャラクシー・ナイツ as a rowspan-4 cell over eps 10-13 and its prose names the 1996 work as a source; MU's full-colour entry: 'EP 10-13 adapt the fully new Vol 4' (batch 20 wave 7, verified R24). Ep 13's research side_source is retired (A45) in favour of this record; 10-12 carried no record at all — the verdict's own flag." },
    ],
    reason: "The T26 adoption sitting (Sean 2026-09-05), G3: Galaxy Knights is the weaker cousin of Shonan Junai Gumi (a later short serial, same character, same author) but the same I41 shape as Naruto Gaiden — a named manga with its own instrument in one continuity. On the chain, not adopted; the block is 10-13 by ja-WP's rowspan, not 13 alone.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-05',
    cite: ['scripts/ingest/research/batch22/T26-SITTING.md', 'scripts/ingest/research/batch20/out/cobra-the-animation.json', 'scripts/ingest/research/batch20/WAVE7-RECOVERY.md'],
  },
  // ---- the A-7 studio-ending class: filler + asterisk, ON THE REVIEW LIST
  ...(
    [
      ['claymore', span(24, 26), 'The studio wrote its own ending 13 already-published chapters short of the manga (tankōbon through Scene 69, magazine through 73 — batch 19 verified against Shueisha); "Madhouse outran the manga" is refuted.'],
      ['gto-great-teacher-onizuka', [22, 23, 24, 27, 28, 34, 42, 43], 'Anime-original mid-series block (22-24, 27-28, 34; 25-26 carved out batch 19 — they adapt Shonan Junai Gumi!) and the original ending 42-43 after the anime caught the manga (fandom infoboxes N/A; mangashed; wheredoestheanimeleaveoff).'],
      ['chrono-crusade', span(22, 24), 'The anime\'s original ending after departing the manga at ep 13 (Wikipedia lead + MU + ja-WP).'],
      ['sailor-moon', span(167, 172), 'The Nehelenia-revival arc: an anime-original continuation of SuperS\'s villain.'],
      ['twin-star-exorcists', span(21, 50), 'The anime\'s own serialized finale (列島覇乱篇 21-31 / 天地鳴動篇 32-40 / 破星篇 41-50) never returns to the manga and contradicts it (Yuto dies here, survives there). RULED FILLER, batch 18 wave 2 (verified R24): Sukeno\'s only credit is character-DESIGN 監修 (animatetimes: デザイン監修); no story credit; no sequel or game carries the ending; the manga ended with its own ending (ch 134, 2024); Sukeno later imported the anime\'s Basara DESIGNS into the manga (Suzu ch 78, Chijiwa/Yamato/Momochi ch 88, Kinasa ch 104 — alive there) while refusing its EVENTS; and in 2020 he wrote that his goal is a from-episode-1 REMAKE, not a season 2 (@sukeno0723, 2020-07). Community consensus and the author agree: not canon.'],
    ] as [string, number[], string][]
  ).map(([seriesId, episodes, why]) => ({
    seriesId,
    ruleId: 'T26',
    value: [{ episodes, kind: 'divergence' as AnnotationKind, note: `A-7 studio-ending class — RULED FILLER, batch 18 wave 2 (2026-08-26, verified R24): no author / studio / community basis on any A-7 ending; filler + divergence + asterisk (T27/T28). ${why}` }],
    reason: 'T4.0 D-10 parked the A-7 studio-ending class as filler + asterisk on the review list; batch 18 wave 2 RULED it (2026-08-26): every A-7 ending stays filler + divergence — the authors hold 原作 credits only, three mangas printed their own endings, none is carried forward.',
    ruledBy: 'Sean' as const,
    ruledOn: '2026-08-26',
    cite: ['docs/restructure/T4-GLOSSARY.md §3', 'docs/restructure/DRIFT-LIST.md A-7'],
  })),
  {
    seriesId: 'the-prince-of-tennis-national-tournament',
    ruleId: 'T26',
    value: [
      { episodes: [7], kind: 'rearranged', chapters: "237-239", note: "REARRANGED (the Tennis own-series sitting, 2026-09-06; verified R24 — out/the-prince-of-tennis__995.json ep 7): the summer-camp beach-volleyball block — Genius 237 'Seigaku's Summer Vacation' → 239 'The Approaching Nightmare: Silver Seat' (vols 27-28) — is adapted whole and FIRST-TIME here, out of serialised order: in the manga the camp precedes the Nationals; the OVA moves it into the gap between the Higa match (ep 6, 269-272) and the Hyotei eve (ep 8, 272-273). The anchor is the block's own END (239, A8 / A44); the back-jump is this note. The first-time out-of-order INTERLUDES on rows 2 / 5 / 8 (245; 240; 242, 247-248) ride in chapters_adapted, never as anchors." },
    ],
    reason: "The Tennis sitting (Sean's go 2026-09-06): the 26 anchors landed from the three verified verdicts; row 7 is the one anchored back-jump (verify-series-display: 'ep 7 starts ch 237 below ep 6's 269 with no rearranged/graft ruling') and the verdict describes the reorder in its own words (R29 — the annotation matches a jump the verdict names: 'REARRANGED: in the manga the camp happens BEFORE the Nationals (vol 27-28); the anime moves it into the gap between the Higa and Hyotei matches').",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['scripts/ingest/research/discovery/out/the-prince-of-tennis__995.json', 'scripts/ingest/research/discovery/verify/the-prince-of-tennis__995.md'],
  },
];

// MERGED per series — a series may carry several rulings (its A-7 spread
// entry plus batch-18 entries); last-wins silently dropped railgun's adopted
// rows on 2026-08-26 (caught by the post-heal note check).
export const STANDING_ANNOTATIONS: Record<string, StandingAnnotation[]> = ENTRIES.reduce<Record<string, StandingAnnotation[]>>((acc, e) => {
  (acc[e.seriesId] ??= []).push(...e.value);
  return acc;
}, {});
