# RM82 wave 2: the 39 chapter totals left for research (2026-12-16)

My go: call 13 of 2026-12-16 ("Call 13, yes"), which folded the remaining totals into step 3's plan, and my words
the same day: "if we can run lots of parallel tasks, let's really push the limits". The run's record is this file.

## The card

- **What:** the 39 closed series of `../sort/research_ranked.txt` (ranks 9 to 47), each chapter total read against the publisher's own numbering
- **Depth:** standard: one research agent a pair of series, a verifier on a second model over every verdict
- **Lineup:** 20 `research-agent` (Opus, the project's own role), two series each; then `verdict-verifier` (Fable, one a batch of about ten verdicts, a plain client)
- **Width:** all 20 sent at once; the harness queues them. What they contend for is the two Wikipedias, so each keeps to one request a second a site
- **Budget:** 40 tool calls an agent; about 3 million agent tokens for the research, 0.8 million for the verifying
- **Stops:** nothing is written to the database; every correction is a ruling put to me with its before and after
- **Kept:** the verdicts in this folder, one JSON a series; the verifier's report beside them

## The brief (every agent gets this, then its two series)

A narrow record question for the mangaMapper catalog, two series, one fact each: how many chapters the finished manga
has by its publisher's own numbering. Read your agent definition first and follow it, above all its rule on how a
page is fetched: a plain client name on every request from the first; a page that refuses, shows a CAPTCHA or asks
for a login is "could not reach", reported with the page you were on just before, and never tried another way (no
other client name, no mirror, no cached or archived copy); nothing personal in any request. At most one request a
second to any one site. 2+ independent sources with citations; instant answers and content farms are cross-check
only. You never touch the database, and you write no file in the repo.

Why this matters: on ten of the fourteen series checked this week, AniList's chapter total was not the publisher's
count (extras in the volumes, a one-shot, web installments, an after-story volume). Our catalog stores AniList's
total, and a page says "the manga runs to chapter N" from it.

For each series:

1. The last numbered chapter of the main serialization, as the publisher or the collected volumes number it (the
   printed number), and the count of installments where that differs (a chapter 0, a split chapter). Say both.
2. Whether there are extras one catalog counts and another does not (side stories, a 番外編 run, omake, specials, an
   after-story or sequel volume the publisher numbers on from the main one), named with their count. Where the
   publisher numbers an after-story on, give both figures and call it a scope call: do not pick.
3. The date the serialization ended, and the number of volumes.
4. Then: the figure that is the publisher's main-story numbering, or "cannot be settled". An honest gap beats a
   plausible guess.

Sources, in this order of weight: the publisher's own series or volume pages and the final volumes' contents (try
the publisher's own product pages before saying they were not found); the Japanese Wikipedia article's infobox and
volume list, read through its API
(`https://ja.wikipedia.org/w/api.php?action=parse&page=<title>&prop=wikitext&format=json&formatversion=2`); the
English publisher's chapter or volume list; a news report of the ending; then MangaUpdates and AniList as the two
records in dispute. MangaUpdates' `latest_chapter` is a release record of scanlations: it is never a source for the
total and is counted as a lineage nowhere. A catalog that may copy AniList (MangaDex) is a cross-check only. Say
where a citation sits: a reference on the end date does not cite the chapter count beside it.

Output: one verdict JSON a series, in `/private/tmp/claude-501/s/201709156859/scratchpad/rm82w2/verdicts/` (the folder exists), named `<slug>-total.json`, in the shape
of `docs/restructure/2026-12-15-rm82/wave1/dorohedoro-total.json`, with two fields at the top that a script reads:
`"call"`, one of `"correct"`, `"keep"`, `"scope_call"`, `"cannot_be_settled"`; and `"proposed_total"`, the number
the stored total should be (the stored figure itself on `"keep"`; `null` on the last two). Every other figure in
the file must agree with those two. Each source with its URL, the exact words or figure quoted, and the date read;
why the catalogs differ, marked "found" or "inferred", with the sum where one holds (main + extras = AniList's);
what could not be reached. Write the file as you go, so a stop leaves it.

Budget: 40 tool calls for both series. Reply as text, at most 300 words: for each series the call, the proposed
total and the confidence, the two strongest sources with what each says word for word, the reason for the
difference marked found or inferred, what you could not reach (the page before and the page that refused), then
your tool-call count and the file paths. American spelling.

## The series, by agent

### Agent 01
- **Komi Can’t Communicate** (slug `komi-cant-communicate`): stored total 537 (AniList's, 37 volumes); MangaUpdates' release record 500 (its status line: "37 Volumes (Complete)"); our mapping reaches chapter 129
- **Blood Blockade Battlefront** (slug `blood-blockade-battlefront`): stored total 33 (AniList's, 10 volumes); MangaUpdates' release record 30 (its status line: "10 Volumes (Complete)"); our mapping reaches chapter 30

### Agent 02
- **You and I Are Polar Opposites** (slug `you-and-i-are-polar-opposites`): stored total 76 (AniList's, 8 volumes); MangaUpdates' release record 65 (its status line: "8 Volumes (Complete)"); our mapping reaches chapter 65
- **ReLIFE** (slug `relife`): stored total 238 (AniList's, 15 volumes); MangaUpdates' release record 222 (its status line: "15 Volumes (Complete)  "); our mapping reaches chapter 222

### Agent 03
- **Elfen Lied** (slug `elfen-lied`): stored total 113 (AniList's, 12 volumes); MangaUpdates' release record 107 (its status line: "12 Volumes (Complete)"); our mapping reaches chapter 71
- **Attack on Titan** (slug `attack-on-titan`): stored total 141 (AniList's, 34 volumes); MangaUpdates' release record 139 (its status line: "34 Volumes (Complete)"); our mapping reaches chapter 139

### Agent 04
- **My Dress-Up Darling** (slug `my-dress-up-darling`): stored total 119 (AniList's, 15 volumes); MangaUpdates' release record 115 (its status line: "15 Volumes (Complete)"); our mapping reaches chapter 81
- **Soul Eater** (slug `soul-eater`): stored total 117 (AniList's, 25 volumes); MangaUpdates' release record 113 (its status line: "25 Tankoubon Volumes (Complete)  "); our mapping reaches chapter 39

### Agent 05
- **Akame ga Kill!** (slug `akame-ga-kill`): stored total 80 (AniList's, 15 volumes); MangaUpdates' release record 78 (its status line: "15 Volumes (Complete)"); our mapping reaches chapter 38
- **Food Wars!** (slug `food-wars`): stored total 324 (AniList's, 36 volumes); MangaUpdates' release record 315 (its status line: "36 Volumes (Complete)"); our mapping reaches chapter 315

### Agent 06
- **Vinland Saga** (slug `vinland-saga`): stored total 224 (AniList's, 29 volumes); MangaUpdates' release record 220 (its status line: "29 Volumes (Complete)"); our mapping reaches chapter 101
- **OSHI NO KO** (slug `oshi-no-ko`): stored total 171 (AniList's, 16 volumes); MangaUpdates' release record 166 (its status line: "16 Volumes (Complete)"); our mapping reaches chapter 127

### Agent 07
- **Demon Slayer: Kimetsu no Yaiba** (slug `demon-slayer-kimetsu-no-yaiba`): stored total 207 (AniList's, 23 volumes); MangaUpdates' release record 205 (its status line: "23 Volumes (Complete)"); our mapping reaches chapter 139
- **Dr. STONE** (slug `dr-stone`): stored total 236 (AniList's, 27 volumes); MangaUpdates' release record 232 (its status line: "27 Volumes (Complete)"); our mapping reaches chapter 232

### Agent 08
- **A Certain Scientific Railgun** (slug `a-certain-scientific-railgun`): stored total 180 (AniList's, 21 volumes); MangaUpdates' release record 170 (its status line: "21 Volumes (Completed)"); our mapping reaches chapter 96
- **Twin Star Exorcists** (slug `twin-star-exorcists`): stored total 142 (AniList's, 35 volumes); MangaUpdates' release record 134 (its status line: "35 Volumes (Complete)"); our mapping reaches chapter 15

### Agent 09
- **Shugo Chara!** (slug `shugo-chara`): stored total 55 (AniList's, 12 volumes); MangaUpdates' release record 48 (its status line: "12 Volumes (Complete)  "); our mapping reaches chapter 41
- **Kamisama Kiss** (slug `kamisama-kiss`): stored total 154 (AniList's, 25 volumes); MangaUpdates' release record 149 (its status line: "25 Volumes + 25.5 (Complete)"); our mapping reaches chapter 149

### Agent 10
- **Beelzebub** (slug `beelzebub`): stored total 252 (AniList's, 28 volumes); MangaUpdates' release record 240 (its status line: "28 Volumes (Complete)"); our mapping reaches chapter 121
- **Deadman Wonderland** (slug `deadman-wonderland`): stored total 58 (AniList's, 13 volumes); MangaUpdates' release record 57 (its status line: "13 Volumes (Complete)"); our mapping reaches chapter 21

### Agent 11
- **To Love Ru** (slug `to-love-ru`): stored total 167 (AniList's, 18 volumes); MangaUpdates' release record 162 (its status line: "18 Volumes (Complete)"); our mapping reaches chapter 162
- **Call of the Night** (slug `call-of-the-night`): stored total 203 (AniList's, 20 volumes); MangaUpdates' release record 200 (its status line: "20 Volumes (Complete)"); our mapping reaches chapter 97

### Agent 12
- **My Hero Academia: Vigilantes** (slug `my-hero-academia-vigilantes`): stored total 133 (AniList's, 15 volumes); MangaUpdates' release record 126 (its status line: "15 Volumes (Complete)"); our mapping reaches chapter 66
- **JUJUTSU KAISEN** (slug `jujutsu-kaisen`): stored total 272 (AniList's, 30 volumes); MangaUpdates' release record 271 (its status line: "30 Volumes (Complete)"); our mapping reaches chapter 180

### Agent 13
- **Claymore** (slug `claymore`): stored total 159 (AniList's, 27 volumes); MangaUpdates' release record 155 (its status line: "27 Volumes (Complete)"); our mapping reaches chapter 59
- **Boruto: Naruto Next Generations** (slug `boruto-naruto-next-generations`): stored total 81 (AniList's, 20 volumes); MangaUpdates' release record 80 (its status line: "20 Volumes (Complete)"); our mapping reaches chapter 67

### Agent 14
- **Fairy Tail** (slug `fairy-tail`): stored total 549 (AniList's, 63 volumes); MangaUpdates' release record 545 (its status line: "63 Volumes (Complete)"); our mapping reaches chapter 545
- **Undead Unluck** (slug `undead-unluck`): stored total 244 (AniList's, 27 volumes); MangaUpdates' release record 239 (its status line: "27 Volumes (Complete)"); our mapping reaches chapter 53

### Agent 15
- **Boarding School Juliet** (slug `boarding-school-juliet`): stored total 121 (AniList's, 16 volumes); MangaUpdates' release record 119 (its status line: "16 Volumes (Complete)"); our mapping reaches chapter 19
- **Chrono Crusade** (slug `chrono-crusade`): stored total 59 (AniList's, 8 volumes); MangaUpdates' release record 56 (its status line: "8 Volumes (Complete)"); our mapping reaches chapter 30

### Agent 16
- **Prison School** (slug `prison-school`): stored total 279 (AniList's, 28 volumes); MangaUpdates' release record 277 (its status line: "28 Volumes (Complete)"); our mapping reaches chapter 82
- **MF GHOST** (slug `mf-ghost`): stored total 275 (AniList's, 23 volumes); MangaUpdates' release record 262 (its status line: "23 Volumes (Complete)"); our mapping reaches chapter 57

### Agent 17
- **Blade of the Immortal (ONA)** (slug `blade-of-the-immortal-ona`): stored total 219 (AniList's, 30 volumes); MangaUpdates' release record 206 (its status line: "30 Volumes (Complete)  "); our mapping reaches chapter 206
- **Yu Yu Hakusho: Ghostfiles** (slug `yu-yu-hakusho-ghostfiles`): stored total 176 (AniList's, 19 volumes); MangaUpdates' release record 175 (its status line: "19 Volumes (Complete)  "); our mapping reaches chapter 175

### Agent 18
- **Rave Master** (slug `rave-master`): stored total 298 (AniList's, 35 volumes); MangaUpdates' release record 289 (its status line: "35 Volumes (Complete)"); our mapping reaches chapter 95
- **Zatch Bell!** (slug `zatch-bell`): stored total 324 (AniList's, 33 volumes); MangaUpdates' release record 323 (its status line: "33 Tankoubon Volumes (Complete)  "); our mapping reaches chapter 212

### Agent 19
- **Hellsing** (slug `hellsing`): stored total 92 (AniList's, 10 volumes); MangaUpdates' release record 95 (its status line: "10 Volumes (Complete)"); our mapping reaches chapter 12
- **Cardcaptor Sakura** (slug `cardcaptor-sakura`): stored total 50 (AniList's, 12 volumes); MangaUpdates' release record 51 (its status line: "12 Volumes (Complete)  "); our mapping reaches chapter 50

### Agent 20
- **Elemental Gelade** (slug `elemental-gelade`): stored total 96 (AniList's, 18 volumes); MangaUpdates' release record 90 (its status line: "18 Volumes (Complete)"); our mapping reaches chapter None

## As it ran (2026-12-16, 01:3x to 03:0x UTC)

| piece | agents | calls | tokens | what came back |
|---|---|---|---|---|
| the research | 20 `research-agent` (Opus), two series each, all sent at once | 28 to 44 each | 0.10 to 0.17 M each, about 2.6 M in all | 39 verdicts: 30 corrections proposed, 2 keeps, 4 scope calls, 3 that cannot be settled |
| the verifying | 5 `verdict-verifier` on Sonnet (a second model, to spare Fable's share of the week), 4 to 9 verdicts each | 12 to 33 each | 0.07 to 0.12 M each, 0.45 M in all | every re-fetched quote matched its page; one call raised (Kamisama Kiss settled at 149), one keep's file found wrong (Cardcaptor Sakura), two notes wrong with the figure standing (Jujutsu Kaisen, Vigilantes) |

- **What the width met:** both Wikipedias answered 429 to most agents at least once. A wait and the same request, the same way, went through for most; three verdicts (Shugo Chara!, Kamisama Kiss, Cardcaptor Sakura) lost a source to it and the verifiers read it afterward. The next wave of this kind staggers its starts or halves its width
- **Never reached by anyone:** Shueisha's product pages (503, a maintenance notice, and 403 by country on its other site), Comic Natalie (405 and a human check), kodansha.us (403). No total rests on them
- **One convention the wave turned up:** on ten series the publisher prints the final chapter without a number (最終話, "Last Scene", "Final Act"). Every verdict counts it as the next number; put to me as one rule
- **Nothing written to the database.** Every correction below is a ruling for me

| series | stored | the research | proposed | the verifier | note |
|---|---|---|---|---|---|
| Komi Can’t Communicate | 537 | scope call | none | scope call | 499 (the magazine) or 500 (the volumes; the verifier leans 500) |
| Blood Blockade Battlefront | 33 | cannot be settled | none | agrees: cannot be settled | 30 by the wikis' numbers, 33 with three half-numbered stories; no publisher page read |
| You and I Are Polar Opposites | 76 | correct | 65 | APPLY |  |
| ReLIFE | 238 | correct | 222 | APPLY |  |
| Elfen Lied | 113 | correct | 107 | APPLY |  |
| Attack on Titan | 141 | correct | 139 | APPLY |  |
| My Dress-Up Darling | 119 | correct | 115 | APPLY | thin: the Japanese infobox line is uncited |
| Soul Eater | 117 | correct | 113 | APPLY | last printed number 112, the final chapter unnumbered |
| Akame ga Kill! | 80 | correct | 78 | APPLY | the final chapter unnumbered |
| Food Wars! | 324 | correct | 315 | APPLY |  |
| Vinland Saga | 224 | correct | 220 | APPLY |  |
| OSHI NO KO | 171 | correct | 166 | APPLY |  |
| Demon Slayer: Kimetsu no Yaiba | 207 | correct | 205 | APPLY |  |
| Dr. STONE | 236 | scope call | none | scope call | 232 (the 26-volume main story) or 236 (with volume 27's one-shot and three after-story parts) |
| A Certain Scientific Railgun | 180 | correct | 170 | APPLY | the Japanese Wikipedia not reached by the verifier; 171 installments if chapter 133 is two |
| Twin Star Exorcists | 142 | correct | 134 | APPLY |  |
| Shugo Chara! | 55 | scope call | none | scope call; 48 held | 48 (the main story, one fan wiki only) or 52 (with Encore!, which the publisher prints as volume 12) |
| Kamisama Kiss | 154 | cannot be settled | none | APPLY 149, where the author said cannot be settled | two weak lineages; our own mapping ends at 149 |
| Beelzebub | 252 | scope call | none | scope call | 240 (the main run) or 246 (with volume 28's six-part side story) |
| Deadman Wonderland | 58 | correct | 57 | APPLY | medium: no publisher contents read |
| To Love Ru | 167 | correct | 162 | APPLY |  |
| Call of the Night | 203 | correct | 200 | APPLY |  |
| My Hero Academia: Vigilantes | 133 | correct | 126 | APPLY | AniList's own note: "Includes seven extra chapters" |
| JUJUTSU KAISEN | 272 | correct | 271 | APPLY | the file's note on Viz's four decimal entries is wrong; the figure stands |
| Claymore | 159 | correct | 155 | APPLY | last printed number 154, then "Last Scene" |
| Boruto: Naruto Next Generations | 81 | correct | 80 | APPLY |  |
| Fairy Tail | 549 | correct | 545 | APPLY |  |
| Undead Unluck | 244 | correct | 239 | APPLY |  |
| Boarding School Juliet | 121 | correct | 119 | APPLY | last printed number 118, the Final Act unnumbered |
| Chrono Crusade | 59 | correct | 56 | APPLY | medium: two English-edition sources |
| Prison School | 279 | correct | 277 | APPLY | last printed number 276, the final chapter unnumbered |
| MF GHOST | 275 | keep | 275 | agrees: keep | last printed number 274, the final chapter unnumbered |
| Blade of the Immortal (ONA) | 219 | correct | 206 | APPLY 206 as a convention | last printed number 205, the Final Act unnumbered; 207 counting the prologue |
| Yu Yu Hakusho: Ghostfiles | 176 | correct | 175 | APPLY | our mapping is in the Japanese numbering |
| Rave Master | 298 | correct | 296 | APPLY | last printed number 295, the final chapter unnumbered |
| Zatch Bell! | 324 | correct | 323 | APPLY |  |
| Hellsing | 92 | correct | 89 | APPLY | a third lineage read by the verifier |
| Cardcaptor Sakura | 50 | keep | 50 | agrees: keep, the file to correct | the Japanese infobox says 49 + an extra; its lead says 50 |
| Elemental Gelade | 96 | cannot be settled | none | agrees: cannot be settled | one uncited lineage |

## Ruled and healed (2026-12-16, the third sitting)

My words: "I agree with all of your calls and recommendations", read back to me as calls 16 to 19 of the eighth
pass, each as recommended: 30 corrections, the reading behind every total (call 17), four scope rulings (Komi 500,
Dr. STONE 232, Beelzebub 240, Shugo Chara! 48) and Kamisama Kiss 149.

| Step | When (UTC) | Read back |
|---|---|---|
| Builder T (Opus, its own worktree): 35 entries in `CHAPTER_SPACE_OVERRIDES`, the reading as ledger rule `N36`, the research agent's definition | 04:3x | each of the 35 values compared by script with the ruling: 0 wrong, 0 duplicate; a test pins all 35 |
| A blind checker (Sonnet) over the 35 written reasons against the verdict and verify files | 04:4x | 34 clean; Kamisama Kiss's "our own mapping ends at 149" rests on this brief's table, not on its verdict file |
| No series shares a manga with one of the 35 (read from `series`) | 04:2x | 35 series, 35 manga |
| The merge, the bundles rebuilt (`6f2232bf`), the system census | 04:44 | OK; lib hash `8ea139673586…` current in every bundle |
| Deploy of the five functions | 04:45:43 to 04:46:01 | exit 0, clear of the hourly run at :40 |
| One real run (`invoke_edge_refresh('refresh-mu')`) | 04:46:03 | `ingest_runs` 4215: ok |
| Push of `main` | 04:47 | in sync with `origin/main` |
| `assert-overrides.ts --dry-run` | 04:4x | exactly the 35, each total as ruled, volumes untouched; one more value by the healer's own rule: Hellsing's latest-known chapter 95 → 89 (`heal-dry-2026-12-16.txt` beside this file) |
| `assert-overrides.ts` | 04:5x | "57 ruled, 35 asserted"; the dry run again: 0 asserted |
| The audit of the live data | 04:5x | none of the 35 series in a violation class; `anchor_beyond_display_total` 2 (Soul Eater Not!, my standing sign-off), `ruling_violation` 1 (Detective Conan 1223), both as before |

Found by the audit and not from this heal, for the next consolidate: `continue_offwalk_healer` 8 (Black Clover 172 to
180), `continue_source_without_kind` 4 (To Love Ru 32, We Never Learn 26, Blood Blockade Battlefront 12, Ouran 26),
`anchor_on_noncanon_row` 2 (My Dress-Up Darling 13, Blood Blockade Battlefront 12), `run_stuck` 2 (AFG runs 4150 and
4181).

Still held, with what would settle each: Blood Blockade Battlefront, Elemental Gelade, BTOOOM!, Girls' Last Tour.
The volumes' turn comes after.
