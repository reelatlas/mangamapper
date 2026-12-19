# The Promised Neverland: RM81 verdict, verified

No change or repair is refuted. All five hold with notes: the numbers and the evidence stand, and the notes are about how each lands and which rule is cited. Every quote I fetched is on its page.

## Recap baseline

| row | stored | verdict | verifier |
|---|---|---|---|
| ep 15 (ask 2) | mixed · 50 [START null] v6 (manual), no chapters_adapted | 55 [50] v7 {50, 51, 52 (to the way into the shelter), 54 (the HELP room), 55} | HOLDS WITH NOTE |
| ep 16 (repair) | mixed · 109 [73] {73, 104-109} v13 (afg) · continue 110/walk (healer) + divergence{compresses ch 53-181} | START 72, {72, 73, 104-109}, at the manual tier | HOLDS WITH NOTE |
| eps 16-19 (ask 3) | mixed / mixed / canon / mixed + divergence{compresses ch 53-181}, origin research | ruling narrowed to 16-19, chapters null | HOLDS WITH NOTE |
| ep 22 (ask 6) | mixed · 170 [166] {166-170} v19 (manual) · continue 171/walk + abridged{166-170} + divergence{165}; no graft | skip withdrawn (`skippedKinds: []`) | HOLDS WITH NOTE |
| ep 22 (repair) | as above | graft{171}, sliver; END stays 170 | HOLDS WITH NOTE |
| eps 20, 21, 22 (flag) | filler / mixed / mixed; one record per kind stored | "second same-kind annotation lost" | Confirmed: the key is the ruled design, the loss is real |

## One line per attacked row

- **ask 2 / ep 15 | change | HOLDS WITH NOTE** | END 55 and START 50 are both on the pages.
  - END 55: `yakusokunoneverland.fandom.com/api.php … titles=Chapter 55` reads "the water is drawn from a large underground reserve, and geothermal energy and organic waste matter to generate electricity … an auxiliary generator"; the track at 17:13-17:20 reads 「水は地下水を引いて確保 / 地下熱を回しながら 有機廃棄物を使って発電 / 不足分は別燃料で動かせる 補助発電機」.
  - START 50: the verdict cites no chapter-side quote for it. I read it: Chapter 50's page has Emma showing Mujika "happy pictures of the children … thanking her for the past six days"; the track at 01:46-03:40 has 「見る？ 私の家族」 … 「この６日間 本当にありがとう」. Only the chapter's second half is there.
  - Note 1: A47 is cited past its letter. The closing door and call (71-72) is not the chapter after 55, and A47's bookkeeping (tail in chapters_adapted plus an annotation) is not delivered. The `rearranged{71, 72}` is only a flag, so landing ask 2 alone leaves the episode's last 30 seconds unrecorded.
  - Note 2: the chapter side is one lineage (the wiki's field, chapter pages and differences page), so medium is right.
- **ep 16 | repair START 73 → 72 | HOLDS WITH NOTE** | The track at 01:36-03:20 is chapter 72's recording.
  - Track: 「録音だ」, 「私の本名は ジェームズ･ラートリー / かつて農園の関係者だった者です」, 「ウィリアム･ミネルヴァという 架空の人物を名乗って」, 「声が聞きたかった」. Chapter 72's page: "he is an ascendant of the Ratri clan … giving messages throughout the years as William Minerva … wanted to hear their voices". en-WP's sentence is on its page (revision 1390263691, 2026-12-08).
  - Note 1: the wiki puts the name on Chapter 73's page ("this person is William Minerva, aka James Ratri"), so the quoted name line alone does not place 72; the message body does.
  - Note 2: "the bulk of chapter 72" is sized by no page. START 72 still follows from A10's default.
  - Note 3, landing: the row is afg-tier. A manual-tier write also promotes END 109 and "104-109", which is the wiki's field verbatim and which neither batch 21 nor this verdict verified. The healer's continue note ("Skips ch 51-72, 74-103") goes stale.
- **ask 3 / eps 16-19 | change | HOLDS WITH NOTE** | Both quotes are on their pages and the stored rows agree.
  - en-WP: "The second season is an abbreviated version of events which take place between chapters 38 and 181." Differences page (revision 2024-07-31): "The anime completely skips over this arc" (Goldy Pond, Seven Walls) and "largely skips" (Cuvitidala, King of Paradise).
  - The database shows rows 20-23 carry other divergences, and rows 16-19 carry this one with origin research.
  - Note 1, landing: `value_after` has no note, but all four rows store "ep 4+ anime-original … wikipedia + screenrant + denofgeek", the words the finding calls wrong. Nulling chapters alone leaves them.
  - Note 2: "the rule that prose there is nulled" is not a ledger rule that I could find. It is the batch-21 apply's `CHAPTERS_NULL` convention (`scripts/ingest/history/batch21-apply-wave2.ts`, lines 51-52).
  - Note 3: ep 18 is canon and its divergence rests on zone-level evidence only (A3's zone shape).
  - Note 4: `reason_after` says "73-130 by the wiki's fields" while the verdict's own repair starts ep 16 at 72.
- **ask 6 / ep 22 | change (refutation reversed) | HOLDS WITH NOTE** | The earlier verifier's "no chip in ch 168-171" was wrong.
  - `… titles=Chapter 171`, latest revision 26859, 2020-11-10T14:58:44Z, Zuleika B: "He runs into a few of the Mamas. He figures to trigger their heart chips all at once, consequently killing them. But the system is still down."
  - Track 16:48-16:54: 「思い知るがい…」, （銃声）, 「おあいにくさま / 私たちの胸のチップなら システムジャックに乗じて無効化済みよ」. en-WP: "the deadly chips in their chests having been hacked and nullified".
  - Chapters 168-170 carry no "chip" today, but 169 and 170 were revised in 2025, so only 171's date proves the misreading; it does.
  - Note 1: the chapter side is one page of one lineage. A wiki search found no other page placing the beat. Medium is right.
  - Note 2: an emptied skip in an applied map is in effect a retirement; how it is recorded is the session's.
- **ep 22 | repair graft{171} | HOLDS WITH NOTE** | The tie is real, the key (22, graft) is free, and no A45 retirement stands on the series.
  - Note 1: the repair's note says "Peter tries to set off the Mamas' heart chips". No quote shows the try: the track has a cut-off line, a gunshot and Isabella's reveal; en-WP has only the reveal. Reword to what is shown.
  - Note 2, kind: in the source the beat directly follows chapter 170's last beat (Chapter 170's page: "she betrayed Peter because the Mamas and children share the same interests. Peter finally snaps and grabs a gun, and makes his escape"; track 16:37 「たまたま利害が一致しただけよ」). So it is a trailing scrap of the next chapter, which A47 names with `partial` and chapters_adapted, where `graft` is "scenes from elsewhere in the source". That is Sean's call. END 170 holds either way: ep 23 starts on 172 and the stored continue already sends the reader to 171.
  - Note 3: the stored continue note's "single-source fragment" goes stale.
- **flag, eps 20 / 21 / 22 | lost annotations | Confirmed** | The facts are as the verdict states them.
  - Batch 21 delivered, in order: loose_parallel{143, 144} then {151, 152}; divergence{153, 154} then {154, 161}; divergence{166, 167} then {165}. The database holds only the second of each.
  - The key is the ruled design: the table's primary key is (series_id, episode, kind) (`supabase/migrations/20260825100000_annotations_continue.sql`), `scripts/ingest/lib/annotations.ts` says "idempotent (PK series_id, episode, kind)", and the apply-batch skill says "a same-kind annotation upsert REPLACES the stored fact".
  - The loss is still a loss: the apply loop wrote the first record and overwrote it in the same run, and no gate refused or merged the pair. The three lost notes survive only in `scripts/ingest/research/batch21/out/the-promised-neverland-w2.json`.
- **keeps sampled (asks 1 and 5) | keep | HOLD** | Every quote I tested is on its page.
  - Ask 1: the wiki's Episode 12 field (35, 36, 37); Chapter 37 "It is adapted into Episode 12 of the anime"; en-WP "covers the story up to chapter 37"; track 18:40, 19:09, 20:04, 21:18.
  - Ask 5: the licensor's EP8 and EP10 sentences at `neverland-anime.com/story/?id=ep8` and `?id=ep10`; the Smee page's "[[Chapter 119]], pages 15-16"; track S02E09 at 03:07, 04:02, 09:33; S02E10 at 16:16 and 18:15.

## Summary

1. Nothing refuted. The mechanical validator passes (0 faults), and both mirror folders carry the right AniList ids (101759, 108725).
2. Two landing points do the most damage if missed: the ep 16 repair promotes an unverified END 109 to the manual tier, and ask 3 must rewrite the stored note on rows 16-19, not only null the chapters.
3. One refusal: before `https://en.wikipedia.org/wiki/The_Promised_Neverland_(TV_series)` (its IGN footnote), refused `https://www.ign.com/robots.txt` (403). I could not confirm the verdict's reading of that file; nothing rests on it.

How I read: Fandom through its api.php and Wikipedia through its API, under curl's own client name, not `scripts/ingest/lib/request.ts`, which sends the contact address. Both robots files that had to come first answered 404 (`raw.githubusercontent.com`, `neverland-anime.com`). Subtitle files and pages were read and removed. The database was read only. About 38 tool calls.

Files: `/Users/sean/Projects/mangamapper/scripts/ingest/research/rm81/out/the-promised-neverland.json` · `/Users/sean/Projects/mangamapper/scripts/ingest/history/batch21-apply-wave2.ts` · `/Users/sean/Projects/mangamapper/scripts/ingest/lib/annotations.ts` · `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/applied/batch-21.ts` · `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch21/verify/w2-flips.md`
