// RULED CHAPTER SPACES — N35 (Sean 2026-08-28, batch 20 wave 6). AniList's
// chapter/volume totals are the default; when research proves the real
// numbering differs (a propagated scalar nothing instantiates, a franchise
// count), the ruled space WINS at every totals writer (resolve + the chain
// aggregate) and the healer asserts it over standing rows — a re-derive can
// never undo it (P8). What a ruled total counts is N36 (Sean 2026-12-16): the
// main story's last chapter number, an unnumbered final chapter taking the next
// number, no prologue or chapter 0, no extras, an after-story outside and named
// in the reason. Pure (no db import).
import { toRecord, type RulingEntry } from './types';

/** a per-SOURCE chapter-number shift into the ruled space (N35 sourceShifts, 2026-09-02 — the Dai case): a source that numbers
 * an unnumbered extra, or omits a numbered one, runs off the printed numbering from `from` on; `delta` converts its number to ours */
export type ChapterShiftSource = 'wikipedia' | 'mu' | 'afg' | 'fandom';
export type ChapterShift = { source: ChapterShiftSource; from: number; delta: number; note?: string };
export type ChapterSpace = { chapters: number; volumes?: number; sourceShifts?: ChapterShift[] };

export const ENTRIES: RulingEntry<ChapterSpace>[] = [
  {
    seriesId: 'fist-of-the-blue-sky-regenesis',
    ruleId: 'N35',
    value: { chapters: 255 },
    reason:
      "The instrument is the ORIGINAL 蒼天の拳 (the anime's 原作 credit; AniList ADAPTATION edge 100408 → 31148) and its real length is 255 chapters: Coamix's own digital index runs 1-255 complete with zero gaps and nothing above (243 天授の儀 終焉 … 255 第62代北斗神拳伝承者), ja-WP's prose says 全255話. The stored/AniList/MU/fandom 260 is a propagated scalar — no title, TOC or chapter page names 256-260 anywhere (the verifier hunted them; ja-WP's own infobox prints 260 against its prose, which is where the scalar likely came from). Batch 20 wave 6, verified R24.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/fist-of-the-blue-sky-regenesis.json', 'scripts/ingest/research/batch20/verify/fist-of-the-blue-sky-regenesis.md'],
  },
  {
    seriesId: 'to-the-abandoned-sacred-beasts',
    ruleId: 'N35',
    value: { chapters: 87, volumes: 15 },
    reason:
      "The manga's own numbering is 1-87 across 15 volumes: ja-WP 全87話, en-WP's chapter list, MangaDex lastChapter 87.5, and Magazine Pocket's own 第N話 issue titles all agree; the stored total_chapters 120 (AniList) matches no sourceable numbering. Closes flag #681. The full volume-boundary table (v1 1-5 … v15 80-87) is in the wave-6 verdict's structure.notes. Batch 20 wave 6.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/to-the-abandoned-sacred-beasts.json', 'https://ja.wikipedia.org/wiki/かつて神だった獣たちへ', 'https://en.wikipedia.org/wiki/To_the_Abandoned_Sacred_Beasts'],
  },
  {
    seriesId: 'soul-eater-not',
    ruleId: 'N35',
    value: { chapters: 42 },
    reason:
      "The manga's last magazine chapter is 42 (souleater.fandom chapter pages; MangaDex lastChapter 42; the finale adapts 40-42); the stored 41 is AniList's unsourced total that no per-chapter source reproduces. The JP tankobon / Yen Press numbering is a THIRD space (31, via the 35+36 merge) — our instrument stays the magazine numbering the anchors use. Batch 20 wave 7.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/soul-eater-not.json'],
  },
  {
    seriesId: 'orange',
    ruleId: 'N35',
    value: { chapters: 22, volumes: 5 },
    reason:
      "The main story is 22 chapters (LETTER 1-21 + LAST LETTER) in 5 tankobon (ja-WP 話数=全22話（本編）; Futabasha's own site dates 第21話 and the 最終回; MU '5 Volumes (Complete)'). The stored 39/7 is AniList's unit count of the whole 7-volume ACTION COMICS line (mainline + numberless 番外編 volumes) that nobody reproduces; the side stories (-未来- etc., adapted by the 2016 FILM) are outside our instrument. Batch 20 wave 7.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-28',
    cite: ['scripts/ingest/research/batch20/out/orange.json'],
  },
  {
    seriesId: 'don-t-toy-with-me-miss-nagatoro',
    ruleId: 'N35',
    value: { chapters: 154, volumes: 20 },
    reason:
      "Batch 20 wave 9, Sean ruled 2026-09-02: the mainline ceiling is 154 — MU latest_chapter 154 + its own '154 Chapters + 26 Bonus + 6 Side Story', MangaDex lastChapter 154 / lastVolume 20, exactly 154 fandom 'Chapter N' pages beside 51 extras pages, Kodansha's vol-6 目次 validating the numbering. The stored 189 is a UNIT count that matches no source's arithmetic (MU's own unit total is 186). The S1 anchor (46 v6) and continue (47) sit in this space.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-02',
    cite: ['scripts/ingest/research/batch20/out/don-t-toy-with-me-miss-nagatoro.json'],
  },
  {
    seriesId: 'cells-at-work-code-black',
    ruleId: 'N35',
    value: { chapters: 48, volumes: 8 },
    reason:
      "Batch 20 wave 9 (verified R24), Sean ruled 2026-09-02: 48 is the mainline ceiling (ja-WP 全48話, MU latest_chapter 48, MangaDex, the fandom's chapter pages; vol 8 = 42-48 on Kodansha's 初出); AniList's 50 = 48 + the two-part 出張版 unit collected in vols 4/5 — a unit count, not a number ceiling. The finale anchor (11 v3) and the ep-8 frontier (17 v3) sit in this space.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-02',
    cite: ['scripts/ingest/research/batch20/out/cells-at-work-code-black.json', 'scripts/ingest/research/batch20/verify/cells-at-work-code-black.md'],
  },
  {
    seriesId: 'dragon-quest-the-adventure-of-dai',
    ruleId: 'N35',
    value: {
      chapters: 348,
      volumes: 37,
      sourceShifts: [
        { source: 'wikipedia', from: 123, delta: -1, note: "en-WP's original-release volume list gives the unnumbered vol-13 番外編「勇者アバン」 a slot (its 122) — every list number ≥ 123 is printed number + 1" },
        { source: 'mu', from: 123, delta: -1, note: "MangaUpdates counts the same 349 units (its pin 'Vol 37, Chap 349' = printed 第348話)" },
        { source: 'afg', from: 123, delta: -1, note: 'AniList / aggregator space = the 349-slot list' },
      ],
    },
    reason:
      "Batch 20 wave 13 (verified R24 ×2), Sean ruled 2026-09-02: the catalog follows the PRINTED chapter numbering — the tankōbon number the 348 story chapters contiguously (ja-WP 全343話 + the 5 読切 = 348; vol 14 opens 第122話 決勝戦の異変, vol 37 ends 第348話 さらば!!!愛する地上よ; the fandom's own side-story page navigates 'previous: chapter 121 (tankōbon), next: chapter 122 (tankōbon)'). The stored 349 was en-WP's list construction (adopted by AniList, MangaUpdates and MangaDex's scanlation numbering): it gives the unnumbered 番外編「勇者アバン」 printed at the back of vol 13 its own slot, so every list number ≥ 123 is the printed number + 1 — the same class as orange 39 → 22 and regenesis 260 → 255 (a unit count, not the reading edition). Sean: 'this catalog's job is follow-along in the source, not matching a wiki TOC'. THE UNNUMBERED CHAPTERS ARE STILL FACTS: the 番外編「勇者アバン」 (back of vol 13; adapted by anime ep 61 out of order) and the five 読切 one-shots carry NO mainline number and are recorded as `side_story` annotations naming them when an episode adapts them — never numbered, never counted (Sean 2026-09-02: note them so the UI can represent them later). THE FANDOM (dragonquest.fandom) NEEDS NO SHIFT through at least ep 97: wave 13's inference that it numbers vol 22's extra as its 207 (so its ≥ 208 = printed + 1) was REFUTED by wave 14 sub-block B — the fandom's per-episode field is the printed number (ep 62 opens on 破邪の洞窟 = list 222 = printed 221 = the fandom's 221; the title test holds on 20+ episodes); it gains +1 only near the finale (its ep-100 field ends at 349), located by wave 14 G. The volume table is re-based to the printed space (v13 = 114-121, v14 = 122-131 … v37 = 341-348); the wikipedia backfill, the MU pin writer and the AFG anchor writer convert through sourceShifts; the census's anchor_beyond_chapter_space guards the ceiling.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-02',
    cite: ['scripts/ingest/research/batch20/verify/dragon-quest-the-adventure-of-dai-w13abc.md', 'scripts/ingest/research/batch20/verify/dragon-quest-the-adventure-of-dai-w13defg.md', 'scripts/ingest/research/batch20/WAVE13-RECOVERY.md', 'https://ja.wikipedia.org/wiki/DRAGON_QUEST_-ダイの大冒険-'],
  },
  {
    seriesId: 'ghost-in-the-shell-2026',
    ruleId: 'N35',
    value: { chapters: 12, volumes: 1 },
    reason:
      "The printed numbering of 士郎正宗『攻殻機動隊』 (AniList 31023, one volume) is TWELVE units: Kodansha's own 目次 numbers 「11　GHOST COAST」 and 「12　EPILOGUE」 (347 pages), マガポケ's serialization ends at unit 【11(2)/12】 GHOST COAST/EPILOGUE, ja-WP's article, en-WP's chapter list and the fandom's chapter table all end at 12 — and 'INTERMISSION' is in none of them (which is exactly why ep 8's first half is anime-original). The stored 11 is AniList's count, shared by a real '11 + epilogue' lineage (ANN's reviewer, the fandom's infobox and its Ghost Coast page 'the eleventh and final chapter'); the publisher's own table of contents wins. THIS SERIES ONLY: Stand Alone Complex and the 1995 film share the manga link and keep AniList's 11 until their own sitting. Batch 24 wave 1 (verified R24, the FULL verifier: verify/w1-gits.md item B); Sean ruled 2026-09-07 with Cursor (decision 9).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['scripts/ingest/research/batch24/out/ghost-in-the-shell-2026-w1.json', 'scripts/ingest/research/batch24/verify/w1-gits.md', 'https://kc.kodansha.co.jp/product?item=0000006425'],
  },
  {
    seriesId: 'sailor-moon',
    ruleId: 'N35',
    value: { chapters: 60 },
    reason:
      "The stored space is the 60-ACT RENEWAL numbering (新装版 2003-04 / 完全版 / 文庫版 / Kodansha USA) — every stored sailor-moon record is in it. Ceiling 60 on four independent lineages (ja-WP's 新装版 table, en-WP's chapter list, wikimoon's Act 60 'Chapter Number: 60 / Original Number: 52 / Next Chapter: N/A', MangaUpdates 'Vol 18, Chap 60'); nothing supports AniList's 61 (batch 23 wave 1, verified R24; Sean ruled 2026-09-07). Volumes stay AniList's (the original 18; the renewal edition prints 12).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['scripts/ingest/research/batch23/out/sailor-moon-w1.json', 'scripts/ingest/research/batch23/verify/w1-sailor-moon.md'],
  },
  {
    seriesId: 'sailor-moon-crystal',
    ruleId: 'N35',
    value: { chapters: 60 },
    reason:
      "The twin of the sailor-moon entry (the verifier's landing note): both series share manga 30092 and the same 61 / 60 / 18 fields — the map is keyed per series, so the 60-act renewal space is asserted here too (Sean 2026-09-07).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['scripts/ingest/research/batch23/verify/w1-sailor-moon.md'],
  },
  {
    seriesId: 'gto-great-teacher-onizuka',
    ruleId: 'N35',
    value: { chapters: 200 },
    reason:
      "The reading edition is Fujisawa's Lesson numbering, 1-200 mainline; AniList's 208 is a UNIT count with the 7 numberless Scenes and the vol-25 supplement folded in (batch 20 wave 1, verified R24; Sean ruled 2026-08-27). HELD from that day because no chapter-count ruling map existed — series.total_chapters is re-derived from AniList by chain.ts#aggregate, so a bare update reverted (applied/batch-20-waves-1-8.ts, the N35 held record). Landed at the 2026-09-07 consolidate deep through this map (the P24 retiresWhen walk: the map the hold waited for has existed since §12.9x); assert-overrides writes the total, the held record is retired.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch20/out/gto-great-teacher-onizuka.json', 'scripts/ingest/research/batch20/verify/gto.md', '§12.78'],
  },
  {
    seriesId: 're-zero-starting-life-in-another-world',
    ruleId: 'N35',
    value: { chapters: 45, volumes: 45 },
    reason:
      "A VOLUME-SPACE instrument (T24, landed 2026-09-07): the series' source is the light novel 長月達平『Re:ゼロから始める異世界生活』 (MF文庫J) and its positions are LN VOLUME numbers, so the space is the main line's volume count — 45 per ja-WP's 既刊一覧 header 「既刊65巻+4巻（本編45巻、短編集14巻、外伝6巻、円盤特典4巻）」 (2026-09; the short-story, side-story and disc-bonus volumes are outside the instrument). `chapters` = the count of position units (volumes) so every totals writer and the validator bound the space; the UI reading of a volume-unit position is the UI pass's. The series row carried null / null / null with no boundary table before this ruling. Batch 24 wave 1 (verify/w1-rezero-s3.md, w1-rezero-s4.md); Sean ruled 2026-09-07 with Cursor (decision 1: 'seed 45 now').",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['scripts/ingest/research/batch24/out/re-zero-starting-life-in-another-world-w1a.json', 'scripts/ingest/research/batch24/verify/w1-rezero-s3.md', 'https://ja.wikipedia.org/wiki/Re:ゼロから始める異世界生活'],
    retiresWhen: 'the LN main line passes 45 volumes — amend the count (the ongoing series publishes ~2 volumes a year)',
  },
  {
    seriesId: 'blue-box',
    ruleId: 'N35',
    value: { chapters: 250 },
    reason:
      "The serialization ended at chapter 250 (「このハコに」, Weekly Shonen Jump 2026 No. 33, 2026-07-13), 28 volumes: ja-WP's infobox 「話数 = 全250話」, Viz's chapter list ('Ch. 250, July 12, 2026'), en-WP's chapter list (vol 28 holds 244-250) and MangaUpdates (latest chapter 250, complete). AniList 132182 reads 251, most likely the 2020 one-shot printed unnumbered in vol 28 (an inference: no source says so). Found when G61's totals writer listed 250 → 251 (2026-12-15): the refresh would have written AniList's count over the stored one. Sean 2026-12-15: rule both. Volumes stay AniList's (28).",
    ruledBy: 'Sean',
    ruledOn: '2026-12-15',
    cite: ['docs/restructure/2026-12-12-rm58/s2c/totals/blue-box-total.json', 'https://ja.wikipedia.org/wiki/アオのハコ', 'https://www.viz.com/shonenjump/chapters/blue-box'],
  },
  {
    seriesId: 'project-arms',
    ruleId: 'N35',
    value: { chapters: 242 },
    reason:
      "A COUNT, not a printed number: the books restart at No.1 in every volume (vol 22 ends on 「No.11 再開」). The publisher's digital edition lists 243 entries with vol 1's first chapter split in two (「No.1 遭遇(1)」, 「No.1 遭遇(2)」), so 242 chapters (vol 1 has 10, vol 7 has 12, the other twenty 11 each); a second lineage's index ends vol 22 at 232-242. ja-WP's uncited 「全243話」 is the split count; nothing read supports AniList 31503's 241. Medium confidence: no printed table of contents was reached. Found when G61's totals writer listed 242 → 241 (2026-12-15). Sean 2026-12-15: rule both. Volumes stay AniList's (22).",
    ruledBy: 'Sean',
    ruledOn: '2026-12-15',
    cite: ['docs/restructure/2026-12-12-rm58/s2c/totals/project-arms-total.json', 'https://mechacomic.jp/books/45997', 'https://ja.wikipedia.org/wiki/ARMS'],
  },
  {
    seriesId: 'the-summer-hikaru-died',
    ruleId: 'N35',
    value: { chapters: 51 },
    reason:
      "The publisher numbers 第1話 to 第51話; the serialization ended on Young Ace UP with 第51話 on 2026-10-20 (Real Sound 2026-10-28: 「2026年10月20日更新の第51話をもって完結を迎えた」; ja-WP's infobox 「全51話」; KADOKAWA's vol 10 page: 「ここに完結」). AniList 138603 reads 160, most likely the web platform's installments (an inference: the labels themselves were not read). G61's heal stored 160 on 2026-12-15 over an empty total, and the MangaUpdates cross-check flagged the series within the minute (flag 1167); researched and verified by a second model with a plain client the same day (R24). The series' own positions run to chapter 26. Sean 2026-12-15: rule it. Volumes stay AniList's 10, the finished work's count (9 are out; vol 10, the last, is due 2027-01-25).",
    ruledBy: 'Sean',
    ruledOn: '2026-12-15',
    cite: ['docs/restructure/2026-12-12-rm58/s2c/totals/the-summer-hikaru-died-status.json', 'docs/restructure/2026-12-12-rm58/s2c/totals/verify-2026-12-15.md', 'https://realsound.jp/book/2026/10/post-2564722.html'],
  },
  {
    seriesId: 'seraph-of-the-end-vampire-reign',
    ruleId: 'N35',
    value: { chapters: 161 },
    reason:
      "The serialization ended in Jump SQ.'s January 2027 issue, on sale 2026-12-04 (the magazine's own page: 「今号、最終回!!」), at chapter 161: ja-WP's infobox 「全161話」, Viz's chapter list (Ch. 1 to 161, no half-chapters) and MangaUpdates ('161 chapters (Complete)'). AniList 73661 reads 163; two unnumbered side-story one-shots (Weekly Shonen Jump 2013 #26, 2015 #18) fit the difference, which is arithmetic, not a finding. G61's heal stored 163 on 2026-12-15 over an empty total; researched and verified by a second model with a plain client the same day (R24). Sean 2026-12-15: rule it. Volumes stay AniList's 37, the finished work's count (36 are out; vol 37, the last, is due February 2027).",
    ruledBy: 'Sean',
    ruledOn: '2026-12-15',
    cite: ['docs/restructure/2026-12-12-rm58/s2c/totals/seraph-of-the-end-total.json', 'docs/restructure/2026-12-12-rm58/s2c/totals/verify-2026-12-15.md', 'https://www.viz.com/shonenjump/chapters/seraph-of-the-end'],
  },
  // ---- RM82 wave 1 (2026-12-16): AniList's total read against the publisher's numbering. Researched 2026-12-15,
  // verified by a second model with a plain client (R24): docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md.
  // Each value is the last chapter's printed number. Volumes stay AniList's.
  {
    seriesId: 'ouran-high-school-host-club',
    ruleId: 'N35',
    value: { chapters: 83 },
    reason:
      "The main story ends on chapter 83 (LaLa 2010年11月号, 18 volumes): en-WP's chapter list has vol 18 as 'Chapters 80–83' and the series' wiki has no chapter after 83, only an epilogue extra; ja-WP's prose reaches 第80話. Both reached lineages follow the English edition's numbering; no Japanese 第N話 list was read. AniList 30030 reads 97, which is 83 + 10 Ouran extras + 4 stories of another Hatori work printed in the volumes (an inference: the arithmetic holds on en-WP's lists). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave1/ouran-high-school-host-club-total.json', 'docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md'],
  },
  {
    seriesId: 'kimi-ni-todoke-from-me-to-you',
    ruleId: 'N35',
    value: { chapters: 123 },
    reason:
      "The last chapter is 123 ('From Me To You'; Bessatsu Margaret, ended 2017-11-13, 30 volumes): ja-WP's infobox 「全123話」 (uncited there), en-WP's chapter list and the series' wiki. Vol 1 opens on a chapter 0, so the installments number 124: 123 is the last printed number, what 'runs to chapter N' means. The side-story run 番外編〜運命の人〜 (12 episodes, 3 volumes) is outside it. AniList 33378 reads 127, reason not found. No publisher page was reachable (Shueisha's was under maintenance). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave1/kimi-ni-todoke-total.json', 'docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md'],
  },
  {
    seriesId: 'delicious-in-dungeon',
    ruleId: 'N35',
    value: { chapters: 97 },
    reason:
      "97 numbered chapters (Harta, ended 2023-09-15, 14 volumes): ja-WP's infobox 「全97話」 and en-WP's chapter list, 1 to 97 with no gap. AniList 86082 reads 111, which is 97 + the 14 unnumbered 'Miscellaneous Monster Tales' bonuses, one a volume (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave1/delicious-in-dungeon-total.json', 'docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md'],
  },
  {
    seriesId: 'the-seven-deadly-sins',
    ruleId: 'N35',
    value: { chapters: 346 },
    reason:
      "346 chapters (Weekly Shonen Magazine, ended 2020-03-25, 41 volumes): ja-WP's infobox 「全346話」, en-WP's chapter list 1 to 346, and Kodansha's vol 41 page, whose first-printing line names nine magazine issues, matching chapters 338 to 346. AniList 74485 reads 367, reason not found (the 24 unnumbered extras in the volumes do not sum to it). The series' own positions reach 346: with this total its last mapped chapter is the manga's last. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave1/the-seven-deadly-sins-total.json', 'docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md', 'https://www.kodansha.co.jp/comic/products/0000337855'],
  },
  {
    seriesId: 'dorohedoro',
    ruleId: 'N35',
    value: { chapters: 167 },
    reason:
      "167 numbered curses (ended 2018-09-12, 23 volumes): ja-WP's infobox 「全167話＋特別編」, en-WP's per-volume lists summing to 167, and the series' wiki ('Curse 167'). AniList 31133 reads 191, which is 167 + 23 bonus curses, one a volume, + the special chapter in vol 23 (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave1/dorohedoro-total.json', 'docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md'],
  },
  {
    seriesId: 'masamune-kun-s-revenge',
    ruleId: 'N35',
    value: { chapters: 49 },
    reason:
      "A SCOPE ruling, not only a count: the ten main volumes end on chapter 49 ('Dead or Love?', Comic Rex 2018年8月号), the story the anime adapts. The publisher numbers the after-story as volume 11 (政宗くんのリベンジ (11) after school; chapters 50 to 56 in the English edition's list), and the sequel 'engagement' is a separate series: both are outside this space by Sean's ruling. Medium confidence on 49 as a number: it is the English edition's numbering (en-WP following Seven Seas, and a second index); no Japanese 第N話 was read, and four half-numbered extras sit beside the 49. AniList 76716 reads 54, reason not found. Sean 2026-12-16: 49.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave1/masamune-kuns-revenge-total.json', 'docs/restructure/2026-12-15-rm82/wave1/verify-2026-12-15.md', 'https://data.ichijinsha.co.jp/detail/75806799'],
  },
];

export const CHAPTER_SPACE_OVERRIDES: Record<string, ChapterSpace> = toRecord(ENTRIES);

/** the totals a writer stores: the ruled space wins over the derived values */
export const ruledChapterSpace = (seriesId: string, totals: { total_chapters: number | null; total_volumes: number | null }) => {
  const r = CHAPTER_SPACE_OVERRIDES[seriesId];
  if (!r) return totals;
  return { total_chapters: r.chapters, total_volumes: r.volumes ?? totals.total_volumes };
};

/** N35 sourceShifts: convert a chapter number a SOURCE printed into the ruled (printed) space; identity when no shift is ruled or below `from` */
export type ChapterRole = 'end' | 'start';
/**
 * A source's chapter number → the ruled (printed) space. A NEGATIVE shift removes list slots — the numbers
 * [from + delta, from − 1] name entries the printed space does not number (the Dai 番外編 at list 122). A number
 * ON a removed slot has no printed twin: as an END (a frontier, a volume's last entry, an anchor's END — the
 * default) it resolves to the last printed chapter before the slot; as a START (a volume's first entry, an
 * anchor's START, a continue) to the next printed chapter after it. Everything past the window shifts by delta.
 */
export const toRuledChapter = (seriesId: string, source: ChapterShiftSource, chapter: number | null | undefined, role: ChapterRole = 'end'): number | null => {
  if (chapter == null || !Number.isFinite(chapter)) return chapter ?? null;
  const shifts = CHAPTER_SPACE_OVERRIDES[seriesId]?.sourceShifts?.filter((x) => x.source === source) ?? [];
  let out = chapter;
  for (const sh of shifts) {
    if (sh.delta < 0 && chapter >= sh.from + sh.delta && chapter < sh.from) { out = role === 'end' ? sh.from + sh.delta - 1 : sh.from + sh.delta; continue; }
    if (chapter >= sh.from) out += sh.delta;
  }
  return out;
};
/** the same, keyed by the manga's AniList id (the volumes backfill iterates manga, not series) */
export const seriesIdsForManga = (mangaAnilistId: number, seriesRows: { id: string; manga_anilist_id: number | null }[]): string[] => seriesRows.filter((r) => r.manga_anilist_id === mangaAnilistId).map((r) => r.id);
