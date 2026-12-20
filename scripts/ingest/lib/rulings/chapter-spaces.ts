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
    value: { chapters: 31 },
    reason:
      "RM99 call 96, Sean ruled 2026-12-19: the publisher's numbering by default (another numbering may be ruled later, once the data is in, on what the data, the community or plain logic supports). The five volumes number Chapter 1 to Chapter 30 and print the last chapter with no number, so 31 (N36): Yen Press's contents pages for all five volumes, Square Enix's own reader Manga UP! (第1話 to 第30話, then 最終話), ja-WP 全31話; two publisher lineages agree, so no misprint is in question. THE FAN WIKI'S NUMBERING IS A CONVERSION TABLE, never the catalog's: souleater.fandom numbers 42 magazine installments plus a '9.5' (MangaDex's lastChapter 42 copies it), ten of them the unnumbered 'Soul Eater JOT!' / ソウルイーターチョット extras the volumes interleave in vols 3 and 4, 9 + 9.5 and 35 + 36 each merged into one volume chapter; wiki 40, 41, 42 = 29, 30, 31; the whole table is F3 of the verdict. AniList's 41 counts the volumes' 31 chapters and 10 JOT entries (an inference). The JOT extras carry no number: an episode that adapts one names it as a side_story, never a number. What the magazine itself printed is unread (its own site calls the last installment 最終回 and prints no number). OVERTAKES the batch 20 wave 7 ruling of 2026-08-28 (42, 'our instrument stays the magazine numbering'), a ruling from before the current methods.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-19',
    cite: ['docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json', 'docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not-jp.json', 'docs/restructure/2026-12-19-rm99/verify/soul-eater-not.md', 'scripts/ingest/research/batch20/out/soul-eater-not.json'],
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
  // ---- RM82 wave 2 (2026-12-16): AniList's total read against the publisher's numbering. Researched 2026-12-15,
  // verified by a second model with a plain client (R24): docs/restructure/2026-12-15-rm82/wave2/verify-G1.md to
  // verify-G5.md. Each value is the main story's last chapter number as N36 reads it. Volumes stay AniList's.
  {
    seriesId: 'you-and-i-are-polar-opposites',
    ruleId: 'N35',
    value: { chapters: 65 },
    reason:
      "The last chapter is 第65話 (Shonen Jump+, 2024-11-25): the publisher's own episode list runs 第1話 to 第65話, chapters 1 and 2 released as one installment, so 65 chapters fill 64 installments; ja-WP's infobox 「全65話」 and ANN ('to end in 65th chapter') agree. AniList 147997 reads 76, 11 over; Jump+ shows 3 番外編 and 4 illustration posts, and the rest is not found. Sean 2026-12-16: rule it. Volumes stay AniList's (8).",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/you-and-i-are-polar-opposites-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://shonenjumpplus.com/api/viewer/pagination_readable_products?type=episode&aggregate_id=3269754496899770329&sort_order=desc&offset=0'],
  },
  {
    seriesId: 'relife',
    ruleId: 'N35',
    value: { chapters: 222 },
    reason:
      "The last chapter is report 222 ('Restart LIFE', comico, 2018-03-16): ja-WP's infobox 「全222話」, ANN on the author's announcement ('end the manga with the 222nd chapter'), and comico's own split edition on BookLive, which numbers 第1話 to 第222話 with no gap. AniList 85849 reads 238, which is 222 + 16 Bonus reports, a sum found on that split edition (「全238巻」); that it is AniList's source is an inference. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/relife-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://booklive.jp/product/index/title_id/20019824/vol_no/238'],
  },
  {
    seriesId: 'elfen-lied',
    ruleId: 'N35',
    value: { chapters: 107 },
    reason:
      "107 chapters (Weekly Young Jump, ended 2005-08-25, 12 volumes): ja-WP's infobox 「全107話」 and the series' wiki ('ran for 107 chapters', its navbox ending at 107). No publisher page was read: Shueisha's pages were unreachable. AniList 30933 reads 113, which is 107 + the six in-volume specials the wiki counts (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/elfen-lied-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md'],
  },
  {
    seriesId: 'attack-on-titan',
    ruleId: 'N35',
    value: { chapters: 139 },
    reason:
      "The last chapter is 139 (Bessatsu Shonen Magazine 2021年5月号, 34 volumes): Kodansha's own 15th-anniversary page (「原作139話」), ja-WP's infobox 「全139話」 and the series' wiki ('139<br/>+3 side stories'). AniList 53390 reads 141, which is 139 + the two specials Kodansha's contents print in vols 3 and 5 (Captain Levi, Ilse's Notebook); that these are AniList's two is an inference. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/attack-on-titan-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://www.kodansha.co.jp/comic/products/0000404326'],
  },
  {
    seriesId: 'my-dress-up-darling',
    ruleId: 'N35',
    value: { chapters: 115 },
    reason:
      "The last chapter is 115 (Young Gangan 2025 No. 7, 2025-03-21, 15 volumes): ja-WP's infobox 「全115話」 (uncited there), the series' wiki (pages 1 to 115, with 90.5 and 115.5 as extras) and Popverse on the magazine's announcement ('would end on March 21, 2025 with Chapter 115'). Medium confidence: no publisher contents were read (Square Enix's vol 15 page carries a blurb only). AniList 101583 reads 119, four extras not identified; its end date 2025-07-04 is the post-finale 番外編's (found). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/my-dress-up-darling-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md'],
  },
  {
    seriesId: 'soul-eater',
    ruleId: 'N35',
    value: { chapters: 113 },
    reason:
      "The final chapter is printed without a number: Yen Press's vol 25 contents run to 'Chapter 112' and then 'Final Chapter', which takes 113 by N36; ja-WP's infobox 「全113話」 and the series' wiki ('one hundred thirteenth and final') agree. The Japanese vol 25 contents were not read. AniList 30908 reads 117, which is 113 + the three prologue one-shots (vol 1) + one bonus chapter (vol 9), an inference; its start date falls on the first prototype (found). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/soul-eater-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://yenpress.com/titles/9780316377959-soul-eater-vol-25'],
  },
  {
    seriesId: 'akame-ga-kill',
    ruleId: 'N35',
    value: { chapters: 78 },
    reason:
      "Chapters 1 to 77 are numbered and the last is printed as 'Final chapter' with no number (en-WP's list, the wiki's volume 15 page), which takes 78 by N36; ja-WP 「全78+7話」 and the wiki ('the 78th and final chapter') agree. No table of contents was read; Square Enix's vol 15 page says 堂々完結. AniList 55132's 80 is 78 + 23.5 + 33.5, the two extras in the main volumes (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/akame-ga-kill-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://magazine.jp.square-enix.com/top/comics/detail/9784757552494/'],
  },
  {
    seriesId: 'food-wars',
    ruleId: 'N35',
    value: { chapters: 315 },
    reason:
      "The main story ends on chapter 315 (Weekly Shonen Jump 2019 No. 29, 36 volumes): ja-WP's infobox 「全315話」, en-WP's lists, and Viz's chapter index, Ch. 1 to 315 then 315.1 to 315.4, no 316. The three-chapter epilogue Le dessert (Jump GIGA) numbers its own chapters 1 to 3 and is outside. AniList 75757 reads 324: 315 + Le dessert's 3 + the 2012 one-shot is 319, and the other 5 are not found. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/food-wars-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md', 'https://www.viz.com/shonenjump/chapters/food-wars'],
  },
  {
    seriesId: 'vinland-saga',
    ruleId: 'N35',
    value: { chapters: 220 },
    reason:
      "The last chapter is 220 ('Somewhere Not Here', Monthly Afternoon 2025年9月号, 29 volumes): the author's statement through ANN ('with its 220th chapter'), ja-WP's infobox 「全220話」, en-WP's list (220 entries, contiguous) and the series' wiki. Kodansha's vol 29 page carries a blurb only. AniList 30642 reads 224, four over, reason not found. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/vinland-saga-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://www.kodansha.co.jp/comic/products/0000412718'],
  },
  {
    seriesId: 'oshi-no-ko',
    ruleId: 'N35',
    value: { chapters: 166 },
    reason:
      "The last chapter is 166 (Weekly Young Jump 2024 No. 50, 16 volumes): ORICON 「最終回（第166話）を迎えた」, ANN ('The 166th and final chapter'), ja-WP's infobox 「全166話」 and en-WP's list, 1 to 166. No publisher page was read (Shueisha's was under maintenance). AniList 117195 reads 171, which is 166 + the four -interlude- installments + one 特別編 (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/oshi-no-ko-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md'],
  },
  {
    seriesId: 'demon-slayer-kimetsu-no-yaiba',
    ruleId: 'N35',
    value: { chapters: 205 },
    reason:
      "The last chapter is 第205話 (Weekly Shonen Jump 2020 No. 24, 23 volumes): ja-WP's infobox 「全205話」, Viz's chapter index (Ch. 1 to 205 with no gap, then 205.1) and en-WP's lists. No Japanese publisher page with numbers was read. AniList 87216 reads 207, which is 205 + the two 番外編 in vols 7 and 10 (an inference; 205 + the two fanbook chapters also reaches 207). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/demon-slayer-kimetsu-no-yaiba-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G5.md', 'https://www.viz.com/shonenjump/chapters/demon-slayer-kimetsu-no-yaiba'],
  },
  {
    seriesId: 'a-certain-scientific-railgun',
    ruleId: 'N35',
    value: { chapters: 170 },
    reason:
      "The last chapter is 170 (Dengeki Daioh 2026年5月号; KADOKAWA's release says vol 21 completes the story): ja-WP's infobox 「全170話」 (the verifier was refused it, 429), en-WP's list ending at 170, and the series' wiki ('the 170th and final chapter'). en-WP prints chapter 133 as 133.1 and 133.2, so the verifier corrected the verdict's 'integers 1-170, none missing'; 170 is unaffected. AniList 37776's 180 is 170 + 10 extras on en-WP's list, an inference that holds only if 133 counts once. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/a-certain-scientific-railgun-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://www.kadokawa.co.jp/topics/18217/'],
  },
  {
    seriesId: 'twin-star-exorcists',
    ruleId: 'N35',
    value: { chapters: 134 },
    reason:
      "The last chapter is 134 (Jump SQ. 2024年10月号, 35 volumes): ja-WP's infobox 「全134話」, Viz's archive (Ch. 1 to 134, no special) and en-WP's list. No Japanese publisher page was read (Shueisha's refused). AniList 85247 reads 142, which is 134 + 8 in-volume bonus chapters, an inference; the verifier found en-WP also lists the uncollected 39.1 special, so the sum is not unique. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/twin-star-exorcists-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://www.viz.com/shonenjump/chapters/twin-star-exorcists'],
  },
  {
    seriesId: 'to-love-ru',
    ruleId: 'N35',
    value: { chapters: 162 },
    reason:
      "The last chapter is 162 (Weekly Shonen Jump 2009 No. 40, 18 volumes): ja-WP 「全162話で、単行本は全18巻」, en-WP ('The 162 chapters') and the series' wiki. No publisher page was read. AniList 30671 reads 167, which is 162 + the five bonus chapters in vols 10 to 14 (an inference; a second sum with the artbook's 162.5 also reaches 167). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/to-love-ru-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md'],
  },
  {
    seriesId: 'call-of-the-night',
    ruleId: 'N35',
    value: { chapters: 200 },
    reason:
      "The last chapter is 200 (Weekly Shonen Sunday 2024 No. 9, 20 volumes): it is titled 最終夜 rather than 第200夜, and every list read numbers it 200: ja-WP's infobox 「全200話」, ANN ('its 200th and final chapter'), en-WP and the series' wiki. Shogakukan's vol 20 page says 完結巻 and prints no numbers. AniList 111233 reads 203, which is 200 + 35.5, the vol 7 Dagashi Kashi omake and 182.5 (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/call-of-the-night-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://www.shogakukan.co.jp/books/09853196'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'N35',
    value: { chapters: 431 },
    reason:
      "The last numbered chapter is No. 431 'More', drawn new for volume 42 (2024-12-04, 38 pages) and numbered in it: programming-cafe's table (第42巻 完結 全431話; 431 | No.431 More), the fan wiki's Chapter 431 (volume 42) and en-WP's volume 42, which numbers 423 to 431, its last entry 'More'. N36: a numbered chapter of the main story printed only in a volume counts. AniList's 432 (the stored total) adds the Ultra Age fan book's 5-page Eri one-shot (AniList 218980), which the manga prints with no number (the fan wiki's 'Chapter 431.5' is its own page title): an extra, outside the total. No publisher page was read; the second read holds the flag with that note (verify/my-hero-academia-c.md, flag 2). Sean 2026-12-20: 431.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/my-hero-academia-c.json', 'scripts/ingest/research/rm81/verify/my-hero-academia-c.md', 'scripts/ingest/research/rm81/CURATION-W2.md', 'https://programming-cafe.com/amazon/primevideo/anime/anicomi-heroaca-list/', 'https://myheroacademia.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Chapter_431', 'https://en.wikipedia.org/w/api.php?action=parse&page=List_of_My_Hero_Academia_chapters&prop=wikitext&format=json'],
  },
  {
    seriesId: 'my-hero-academia-vigilantes',
    ruleId: 'N35',
    value: { chapters: 126 },
    reason:
      "The last chapter is EP.FINAL, which Shonen Jump+ titles [126話] (2022-05-28, 15 volumes); Viz's list runs Ch. 1 to 126 with a 0.5. 126 is the last number, not a count: the prologue 0話 is not counted (N36), nor the half chapters 7.5 and 9.5. The verifier corrected the verdict's 'not found': AniList's own description says 'Includes seven extra chapters', so 133 is 126 + 7 (found); which seven is not identified. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/my-hero-academia-vigilantes-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G5.md', 'https://shonenjumpplus.com/episode/3270296674370429037', 'https://www.viz.com/shonenjump/chapters/my-hero-academia-vigilantes'],
  },
  {
    seriesId: 'jujutsu-kaisen',
    ruleId: 'N35',
    value: { chapters: 271 },
    reason:
      "The last chapter is 271 (Weekly Shonen Jump 2024 No. 44, 30 volumes): ja-WP's infobox 「全271話」 and Viz's index, every integer 1 to 271; the prequel's four chapters sit in a separate volume 0. The verdict's note that Viz's 129.1, 132.1, 168.1 and 262.2 are URL artifacts is wrong (the verifier): they are four separate extras, identity unknown, and the 271 stands. AniList 101517 reads 272; the likeliest +1 is vol 30's unnumbered 16-page epilogue (an inference). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/jujutsu-kaisen-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G5.md', 'https://www.viz.com/shonenjump/chapters/jujutsu-kaisen'],
  },
  {
    seriesId: 'claymore',
    ruleId: 'N35',
    value: { chapters: 155 },
    reason:
      "The last numbered chapter is 154 and the final one is printed as 'Last Scene' (en-WP's vol 27 list; a review of Viz's vol 27, 'Chapters 150 to 154 to “Last Scene”'), which takes 155 by N36; ja-WP 「全155話+番外編5話」 and en-WP ('155 chapters in all') agree. No publisher page was read. AniList reads 159, which is 155 + the four Extra Scenes in vols 13 and 14 (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/claymore-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md'],
  },
  {
    seriesId: 'boruto-naruto-next-generations',
    ruleId: 'N35',
    value: { chapters: 80 },
    reason:
      "Part one's last chapter is 80 (20 volumes): Viz's list, Ch. 1 to 80, and en-WP (vol 20 holds 76 to 80); part two, TWO BLUE VORTEX, is kept out. No Japanese publisher page was read. AniList 87178 reads 81 (read live by the verifier), which is 80 + the unnumbered prequel at the back of vol 1 (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/boruto-naruto-next-generations-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://www.viz.com/shonenjump/chapters/boruto'],
  },
  {
    seriesId: 'fairy-tail',
    ruleId: 'N35',
    value: { chapters: 545 },
    reason:
      "The last chapter is 545 (Weekly Shonen Magazine 2017 No. 34, 63 volumes): ja-WP's infobox 「全545話」, en-WP ('spans over 545 chapters'), the series' wiki ('the 545th and final chapter', chapters 1 to 545 with no gap) and Kodansha's vol 63 page (完結, first printed in 2017 Nos. 26 to 34). AniList 30598 reads 549, four over, reason not found. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/fairy-tail-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md', 'https://www.kodansha.co.jp/comic/products/0000052190'],
  },
  {
    seriesId: 'undead-unluck',
    ruleId: 'N35',
    value: { chapters: 239 },
    reason:
      "The last chapter is 239 (Weekly Shonen Jump 2025 No. 9, 27 volumes): ja-WP's infobox 「全239話」, Viz's list (Ch. 1 to 239), en-WP and the series' wiki. No publisher page prints the vol 27 contents. AniList 114791 reads 244, which is 239 + the vol 27 Epilogue in five parts (an inference; the five-part split rests on the wiki alone). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/undead-unluck-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://www.viz.com/shonenjump/chapters/undead-unluck'],
  },
  {
    seriesId: 'boarding-school-juliet',
    ruleId: 'N35',
    value: { chapters: 119 },
    reason:
      "The last numbered act is 118 and the final one is printed as 'Final Act' (en-WP's list, from Kodansha USA), which takes 119 by N36; ja-WP 「全119話」 (uncited) agrees, and Kodansha's own vol 15 and 16 contents (titles only) and first-publication lines fit it. AniList 86279 reads 121, which is 119 + the vol 15 Halloween bonus + vol 16's '7 years later' act 118.5 (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/boarding-school-juliet-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://www.kodansha.co.jp/comic/products/0000325377'],
  },
  {
    seriesId: 'chrono-crusade',
    ruleId: 'N35',
    value: { chapters: 56 },
    reason:
      "The last chapter is Act 56 ('A Future With You', end of vol 8): en-WP ('spans 56 chapters, called \"Acts\"') and ANN's encyclopedia. Medium confidence: both rest on ADV's English edition, and no Japanese numbering was read (KADOKAWA's pages carry blurbs only; ja-WP gives no count). AniList 30338 reads 59, which is 56 + the two volume extras + the vol 8 Epilogue (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/chrono-crusade-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md'],
  },
  {
    seriesId: 'prison-school',
    ruleId: 'N35',
    value: { chapters: 277 },
    reason:
      "Kodansha's own reader (Yanmaga Web) lists 第1話 to 第276話 and then 「最終話 俺たちに明日はない」 with no number, which takes 277 by N36; ja-WP 「全277話」, en-WP and the series' wiki number it 277. AniList 55297 reads 279, which is 277 + the vol 25 crossover + the vol 28 epilogue (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/prison-school-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md', 'https://yanmaga.jp/comics/%E7%9B%A3%E7%8D%84%E5%AD%A6%E5%9C%92'],
  },
  {
    seriesId: 'blade-of-the-immortal-ona',
    ruleId: 'N35',
    value: { chapters: 206 },
    reason:
      "The acts are numbered 第一幕 to 第二百五幕 and the last is printed 最終幕 with no number, which takes 206 by N36; the unnumbered prologue 序幕 at the head of vol 1 is not counted, so 206 and not en-WP's '207 chapters'. One lineage (en-WP's list and article); Kodansha's vol 30 contents confirm the titles, not the numbers. AniList 30658 reads 219, reason not found. Our own mapping reaches 206. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/blade-of-the-immortal-ona-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md', 'https://www.kodansha.co.jp/comic/products/0000047230'],
  },
  {
    seriesId: 'yu-yu-hakusho-ghostfiles',
    ruleId: 'N35',
    value: { chapters: 175 },
    reason:
      "The last chapter is 175 in the Japanese numbering ('And So...', Weekly Shonen Jump 1994 No. 32, 19 volumes): ja-WP 「全175話+外伝1話」 and the series' wiki. Viz counts the 外伝 TWO SHOTS as chapter 64, so its last is 176 (found on en-WP), and AniList 30053's 176 is that count (an inference). The verifier settled the space: our stored anchors sit on ja-WP's arc ends (112, 153), so the mapping is in the Japanese numbering. No publisher page was read. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/yu-yu-hakusho-ghostfiles-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md'],
  },
  {
    seriesId: 'rave-master',
    ruleId: 'N35',
    value: { chapters: 296 },
    reason:
      "Kodansha's vol 35 contents run RAVE:290 to RAVE:295 and then 「最終話　終わらない旅」 with no number, which takes 296 by N36; the series' wiki ('the 296th and final chapter') agrees. AniList 30014 reads 298, and its own description says it 'Includes two additional chapters', so 298 is 296 + 2 (found); which two is an inference. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/rave-master-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md', 'https://www.kodansha.co.jp/comic/products/0000011964'],
  },
  {
    seriesId: 'zatch-bell',
    ruleId: 'N35',
    value: { chapters: 323 },
    reason:
      "The last chapter is LEVEL.323, numbered and titled 最終話 (Kodansha's bunko vol 16 contents: 「323/最終話 ガッシュからの手紙」; the reissue keeps the original LEVEL numbering), so N36 reads 323; the series' wiki agrees. AniList's own note says its count 'includes the volume-exclusive bonus chapter The Two Queens', so 324 is 323 + 1 (found). Shogakukan's original page answered 404. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/zatch-bell-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G5.md', 'https://www.kodansha.co.jp/comic/products/0000012771'],
  },
  {
    seriesId: 'hellsing',
    ruleId: 'N35',
    value: { chapters: 89 },
    reason:
      "89 chapters (Young King OURs, ended 2008-09-30, 10 volumes): en-WP's list (89 numbered + 3 Crossfire bonuses) and the series' wiki ('89+3 chapters'); the verifier also read ja-WP, 「全89話+特別収録3話」, a third lineage the author could not reach. No publisher contents were read (Shonen Gahosha's vol 10 page says 本編完結). AniList 30267 reads 92, which is 89 + the three Crossfire chapters (an inference: the arithmetic holds). Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/hellsing-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md', 'https://www.shonengahosha.co.jp/book_Info.php?id=6512'],
  },
  {
    seriesId: 'deadman-wonderland',
    ruleId: 'N35',
    value: { chapters: 57 },
    reason:
      "The last chapter is 57 (Monthly Shonen Ace 2013年9月号, 13 volumes): en-WP (vol 13 holds 53 to 57), the series' wiki and ANN's encyclopedia ('We have 57'). Medium confidence: no publisher contents were read (KADOKAWA's page carries a blurb only) and ja-WP leaves the count empty. AniList 33986 reads 58, the extra one not identified. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/deadman-wonderland-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md'],
  },
  {
    seriesId: 'komi-cant-communicate',
    ruleId: 'N35',
    value: { chapters: 500 },
    reason:
      "A SCOPE ruling, not only a count: the magazine ran to コミュ499 (Weekly Shonen Sunday 2025 No. 9, 2025-01-29), and コミュ500 「大学生です。」 is printed in vol 37 only (Dengeki quoting the official account: 「単行本限定の特別エピソード“コミュ500”」). It counts by N36: a numbered chapter of the story, in the books a reader holds; en-WP lists 1 to 500 with no gap; ja-WP's 全497話 is stale. AniList 97852 reads 537, 500 + per-volume bonuses, an inference the verifier thinned (36 bonus lines on en-WP, not the file's 35). Sean 2026-12-16: 500.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/komi-cant-communicate-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md', 'https://www.shogakukan.co.jp/books/09854029'],
  },
  {
    seriesId: 'dr-stone',
    ruleId: 'N35',
    value: { chapters: 232 },
    reason:
      "A SCOPE ruling, not only a count: the main story ends on Z=232 「最終話 Dr.STONE」 in vol 26 (ja-WP 「全232話」, en-WP, Viz's index Ch. 1 to 232), the story the anime adapts. Vol 27, FUTURE SCIENCE, which both publishers number on, holds the one-shot TERRAFORMING and the three-part after-story 4D SCIENCE, none carrying a Z= number: outside this space by Sean's ruling (N36). AniList 98416 reads 236, which is 232 + those 4 (found; its end date is vol 27's release). Sean 2026-12-16: 232.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/dr-stone-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G2.md', 'https://www.viz.com/shonenjump/chapters/dr-stone'],
  },
  {
    seriesId: 'beelzebub',
    ruleId: 'N35',
    value: { chapters: 240 },
    reason:
      "A SCOPE ruling, not only a count: the Weekly Shonen Jump run is 240 (ja-WP 「全240話＋全6話」, the series' wiki, en-WP's Bub 1 to 239 then an unnumbered 'Last Bub', which takes 240 by N36). Vol 28 「親と子」, numbered on by the publisher, holds the six-part side story from Shonen Jump NEXT!!, numbered 1 to 6 of its own: outside this space by Sean's ruling. No publisher page was read. AniList 40010's 252 is 240 + 6 specials + those 6 (an inference: the arithmetic holds). Sean 2026-12-16: 240.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/beelzebub-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G1.md'],
  },
  {
    seriesId: 'shugo-chara',
    ruleId: 'N35',
    value: { chapters: 48 },
    reason:
      "A SCOPE ruling, not only a count: the main story is 48 chapters in vols 1 to 11 (Nakayoshi, ended 2009-12-28). Kodansha's first-publication lines on the eleven volume pages list 48 monthly issues (the follow-up's read; one chapter an issue is an inference), matching the series' wiki volume by volume; no printed chapter number was read. Encore!, four chapters, is printed as vol 12 (しゅごキャラ！（１２）＜完＞): outside this space by Sean's ruling. AniList 30101 reads 55; 48 + 4 + 18.5 + 27.5 is 54, one not identified. Sean 2026-12-16: 48.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/shugo-chara-total.json', 'docs/restructure/2026-12-15-rm82/wave2/shugo-chara-followup.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G4.md', 'https://www.kodansha.co.jp/comic/products/0000040738', 'https://www.kodansha.co.jp/comic/products/0000040766'],
  },
  {
    seriesId: 'kamisama-kiss',
    ruleId: 'N35',
    value: { chapters: 149 },
    reason:
      "The last chapter is 149 (Hana to Yume 2016 No. 12, 25 volumes). The researcher could not settle it (both Wikipedias refused); the verifier read en-WP's volume list (vol 25 holds 144 to 149, ranges contiguous) and the fan wiki ('Chapter 149 is … final chapter'), and ja-WP has no count. Medium confidence: two weak lineages and our own mapping, which ends at 149. AniList 38157 reads 154, the five extras not identified. Sean 2026-12-16: rule it.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-16',
    cite: ['docs/restructure/2026-12-15-rm82/wave2/kamisama-kiss-total.json', 'docs/restructure/2026-12-15-rm82/wave2/verify-G3.md'],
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
