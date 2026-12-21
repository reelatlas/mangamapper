# RM81 wave 2: curation (APPLIED 2026-12-20, `docs/changelog.md` §12.202; my five calls ruled that day)

The session's reading of every verdict in `out/` against its check in `verify/` (`WAVE2-RECOVERY.md`). What the rule
decides is curated here; what is mine is numbered under "My calls", each with the recommendation. Nothing lands before
my rulings; each series then goes as one package (kit B63: one script, one hash, `--dry-run`, then `--apply
--expect-plan H`), every new chapter list read through `lib/coverage.ts#spanReadings` and the walk before the dry run
(the trap of this wave), every derived continue left to the healer (C2, C6: the verdicts' "walk" values are dropped).

## My calls

All five ruled 2026-12-20; call 5 opened RM101 (the rules of August read again).

1. **FMA:B ep 1 stays filler, its note giving the author's check** (ruled). My words: "technically filler ... because
   it's not directly from source, it's called filler, but then we can give some context to ... where the oversight
   was." The divergence note names the check of the first episodes' scripts and storyboards (Irie, ANN 2017-11-30)
   as a check of the series' opening, canon episodes included.
2. **A special's label is its makers' number, else its kind** (ruled 2026-12-20). "No. 170+1: More" is the makers'
   own title (animeanime.jp 2026-05-02, Dengeki Online 2026-04), so it shows `170+1`; the Eri special has no number
   from its makers and shows "Special"; `170+1.5` (ours, 2026-08-24) retires, and its record loses "ch 431.5" and
   volume 42 by N35 (the one-shot is named). 171.5 stays its sort position, never shown. The same logic covers every
   OVA and film when surfacing is built (RM86). My words: "let's get the data set mapped out really accurately, how
   people expect it and how our logic fits, and then ... at a later time figure out if ... we want to change it."
   Queued for wave 3: whether the manga numbers "More" (drawn new for volume 42) as chapter 431.
3. **An END is where the episode's storyline leaves off (A8), not the highest chapter touched** (ruled). My words:
   "if it takes chapters from ... further down the road and just has some scenes here and there ... but the main
   story continuity ... goes back to a previous chapter, and that's ... where the episode leaves off ... that's ...
   where the end would be." Jujutsu Kaisen ep 32 END 88 → 87; My Hero Academia ep 35 stays 64; Demon Slayer ep 25
   END 53 → 51 with graft {53 (p.1-4)}. The pulled-forward scenes are named on the row (graft or partial). Made
   mechanical in the `/add-rule` piece below, so a list's order never decides an END.
4. **A `graft` with no chapters on a wholly original episode** (ruled, my recommendation taken). A note stays only
   where it says what "filler" cannot: My Hero Academia ep 58's graft becomes `divergence` {"a tie-in for the film
   Two Heroes; adapts nothing"}, as ep 104 holds ("movie prologue"); eps 32 (MHA) and 97 (Naruto) have the graft
   retired (A45) with nothing in its place.
5. **START and END are decided by story order and a first showing, never by pages** (ruled 2026-12-20, my A10 of
   2026-08-23 and A47 of 2026-09-02 read again; RM101's first case). START is the first chapter the episode shows for
   the first time in story order, any size; END is the chapter its storyline leaves off in, any size; a replay, a
   recap, a flashback, a far-earlier piece moved to the opening (A12) and a later piece pulled forward (call 3) never
   count; one floor stays, by weight (T28): a glimpse never sets a START or an END. A chapter split between two
   episodes sits in both, its page in the list and the continue point. Measured 2026-12-20: A10 holds 282 STARTs in
   50 series one chapter late (168 of them on a piece of no stated size), A47 two ENDs; 512 list rows in 79 series
   carry the part kind `few_pages`. In this wave: My Hero Academia ep 61 START 118 → 117; Naruto eps 94 and 114
   unchanged. Built as one `/add-rule` piece before the wave's packages, the words for it put to me first (S70).
   My words: "That's how we should judge the start and end logic ... rethink if scrap is the most appropriate word,
   and if we need it at all, or if we need to restructure." APPLIED catalog-wide 2026-12-20 (changelog §12.199): the
   packages of this wave are built on the edges as they now stand, every `old` read after that repair.

## Read again under RM101 (2026-12-20, after the edges were applied catalog-wide)

"Curated by rule, by series" below was written before call 5 was ruled and before the edges of §12.199 landed. Where a
line there rests on the five pages (an A10 "scrap", an A47 "tail", a `partial {X}` added only to name a held tail), it
is read again by these rules, which the writer enforces on the package's own rows (`w2-package.ts`):

1. **START and END are read from the rows the package writes** (`lib/episode-edges.ts`). A share shown for the first
   time, in story order, sets the edge at any size. No `partial` annotation is added for a share at an edge: the row
   holds the part and its pages.
2. **A share is not a story row only where the verdict's finding, as its check corrected it, says so**: pages an
   earlier episode already adapted (a replay, a recap, a flashback) are `reshown`, naming that episode; a far-earlier
   piece moved to the opening (A12) or a later piece pulled forward (call 3) is a `moved_scene`; a single panel or a
   cameo is a `glimpse`. Nothing else is taken out of an edge by its size.
3. **Every `old` is the database's today** (`stored.ts`), never a verdict's `value_stored`.
4. **A package lists each position where rules 1 and 2 give another edge than the line below**, with the page facts.

What changes from the lines below, by these rules (each stays as stored on the edge, and the list lands page by page):

- Hunter x Hunter ep 82: END 194 stays (five first-time story pages of 194); no partial. Ep 111: START 262 stays (one
  page of 262, its closing narration, first adapted here).
- Demon Slayer eps 31, 32, 45: the ENDs stay 62, 64, 102 (the next chapter's first two pages close each episode);
  no partials. Ep 26: START 51, END 54 stays (54 p.1-4, first-time pages). Eps 25/26 are still one write (call 3).
- Jujutsu Kaisen ep 37: START 100 stays (100's last five pages, first shown here); its sentence still gains "the
  rest" so chapter 100 is finished there.
- My Hero Academia ep 22: END 38 stays (38 p.1-2); no partial. Ep 60: START 113 stays (113 p.17, first shown here).
  Eps 37, 51, 52: the START is the chapter of the opening share (61, 97, 99) where its pages are first shown there.
  Ep 62: START 121 as curated (115 p.1-14 is a moved scene). Ep 109: START 224 as curated (218 p.9-11 a moved scene).
- Naruto: every START and END by rule 1 on its page-split list (eps 38, 47, 54 open on a closing share of the
  chapter before; ep 57 on 95 p.6-12; ep 100 on 179 p.11-19), each named in the package's report.

## Watches (the run sheet, section V)

- The Promised Neverland ep 16, 18:25-19:31: who is under the demon, what becomes of the shelter (END 106, 112, or no
  END past what is proven). START 72 holds; the row stays as stored until then.
- Naruto ep 99: any shot of ch 177 (the stored partial {177 (175, 176, 178 skipped)}).
- Naruto ep 114, 01:51-03:10 against ch 189 pp.14-19 (call 5's case).
- My Hero Academia ep 160: whether the recap half reuses ep 159's footage (20 s).

## Curated by rule, by series

**Fullmetal Alchemist: Brotherhood.** Ask 1 lands with the check's wording (an anime-original story; the two
attributions split; the Episode 2 page cited for "the manga starts at ep 2"; ja-WP's own line on the manga's Isaac).
Ask 2's reason the same. Asks 3, 4 kept. Queued (RM, not this wave): I17's why-line, the reverse auto row beside a
ruled remake (`scripts/ingest/relations.ts:57-59`, six pairs).

**My Hero Academia (a).**
- Ep 61: END 121 lands; START 118 stays (call 5), list `117 (p.11-15; p.10 replayed as the cold open), 118, 119, 120,
  121 (p.1-9)`.
- Ep 60 START 114; ep 59 at the manual tier with `111, 112, 113 (p.1-16)` so its continue stays 113/open (the check's
  note 3, chosen).
- Ep 62 START 121 (A12); its moved-back lead as `graft {115 (p.1-14)}` (the ep 126 shape), and `rearranged` retired on
  eps 60 and 62 (no anchor jumps after the STARTs move). The verdict's `rearranged {115}` is not taken.
- Ep 37's list with `67 (closing pages, p.18-19)` so the walk reads 68; its note says p.17 is also ep 36's.
- The eight START/list repairs (eps 18, 21, 25, 29, 33, 38, 63) and eps 22 (END 37 + partial {38}), 51, 52.
- Asks 7, 25 retire (records); ask 73 keepFrom false with ask 75's reason naming the graft {49.5}.
- Eps 32, 58: call 4. Ep 35: call 3.

**My Hero Academia (b).**
- Ep 109 START 224; asks 61, 12, 36, 64 are records equal to the stored rows.
- Ep 83 (ask 5) with the scene corrected: ch 174 p.9 matches Gentle's Royal Flush video closing ep 82, not the
  wind-pressure training. With it, ep 82: END 174 → 172, `171-172, 174 (p.9)`, manual (today a reader stopping after ep
  82 is sent to 175, told to skip 173).
- Ep 88 (asks 9, 35): graft narrowed to the after-credits dream, START 187; its continue becomes 190/open, "Ch 190
  partially adapted" (true on the track: Dabi's arrival is not in ep 88).
- The season 5 reorder (ask 16): `rearranged {220-240, aired after 241-255}` on eps 108-112, which both readings of
  "the anchors that jump" accept (A41's pairwise census, A25's running maximum in the writers); retired on 101-107. The
  verdict's [101, 108] is not taken.
- Ep 113 (ask 18): graft {246 (p.4-8)}; the walk then stores a note on the season 5 finale ("Skips ch 241-245,
  247-255 …"). Ask 39's arc note retired.
- Ep 103's hand-set continue released to the healer (ask 30, `planContinueRulings`).
- Queued for wave 3: ep 89 (mixed, no anchor).

**My Hero Academia (c).** The Eri special as one package in five places (the applied record, `watch-order-labels.ts`,
the chain's `ruledExtent` and comment, the watch-order row, its stored note, read before the write): call 2. Asks 55,
56 through the corrections path (two rows each for 55). Ep 160's abridged retired (A45), its title warning kept. The
chapter total 432 → 431 as a chapter-space entry (N35, N36), volume 42 closing at 431.

**Jujutsu Kaisen (held).** Eps 26, 27 in one plan (first positions) with graft {74 (p.11)} on 26. Ep 32: call 3; the
list in chapter order, bare 84 kept and the note's ch 84 remark dropped, rearranged {84-88}. Ep 37 with `100 (the
rest, p.17-21)` character for character. Ep 44's note corrected.

**Hunter x Hunter (held).** Ep 82 END 193 + partial (five pages, A47's letter). Ep 96 END 227. Ep 111 START 263.

**Demon Slayer (held).** Eps 31, 32, 45 back one chapter each with a partial (ep 32's list and partial name the
after-credits half-minute). Eps 25/26 as one write of four (call 3).

**The Promised Neverland (held).** Ep 16: a watch; nothing lands.

**Naruto (a).**
- Ep 87 `{151, 152}` END 152, ch 152 whole (the scan's last story page airs). Ep 67 `{113, 114}` START 113.
- Ep 94 START 165 stays (call 5); its list's 165 share as `p.14-19`.
- Ep 57 `{95 (p.6-12: …), 96 (its opening: …)}` START 95, no rearranged (A10 in chapter order).
- Eps 62 (END 104), 80 (END 139, the note naming ep 83's share of 139), 37, 38, 47, 100 (folios cited), 52-55 (anchors;
  partial {91} on 53-54; partial retired on 52, 55 by A45).
- Ep 98's list, then its hand-set continue released to the walk (ask 7).
- Volumes in the asks' values: 1 (16 → 17), 6 (19 → 20), 17 (10 → 9).
- Ep 97: call 4. Ep 99: a watch.
- Queued for wave 3: eps 92-93 (ep 94's "Skips ch 161-164" is false until they hold anchors), ep 74 (asks 22, 3 lean
  on it).

**Naruto (b).**
- Ep 114: START 189 stays (call 5), list `189 (p.14-19), 190, 191 (opening: Jirōbō's death and Chōji's collapse)`.
- Ep 107 `172 (p.11-12), 173 (Team 10's lunch …), 174, 175, 184 (a part: Tsunade and Lee's surgery scene)`, START 173
  kept (its size unread).
- Ep 117 `196, 197, 198 (opening: Kidōmaru's last words and Neji's collapse)`.
- Eps 134/135 as one cluster: ep 134's anchor 232-234 and its partial retired; ep 135 START 235, its list and partial
  {238}.
- The five A10 retires with wave 1's sentence. Ask 29's volume 25 → 24; ask 15's null → 27.
- The Gelel note: the models are for four of the eight (R33).

## Rule questions (one `/add-rule` piece, offered)

- A list's order decides `sliverEnd` (it reads the last segment): END follows A8, whatever order the list is written in.
- `coverage.ts` CLOSING and `sliver.ts` WORDY disagree on "the rest" / "rest of".
- "The anchors that jump" read pairwise (A41) and against the running maximum (A25).
- `sliverStart` never sizes a lead equal to START (`lead-is-start`).
- `statedPages` drops single pages once a range is present.

## Applied (2026-12-20), and what it left

Each series went as one package through `w2-package.ts` (the dry runs: `dry/w2-<series>-2026-12-20.txt`; the maps:
`rulings-w2-<series>.ts`, each header saying item by item what landed). The record of the 138 asks:
`lib/rulings/applied/rm81-w2.ts`.

### My calls from the apply

1. **Fist of the North Star 144's continue point**, set by hand at 195 (my ruling of 2026-09-02). Its END is 196 since
   §12.199 and the next episode opens on 195 again. The session's recommendation: keep 195, and have wave 3 read
   episode 144's rows (they hold 195 whole at both 144 and 145, which cannot both be true).
2. **My Hero Academia's chapter total, 432 → 431.** Three sources give 431 (programming-cafe "全431話", the fan wiki's
   Chapter 431 in volume 42, en-WP's volume 42 running 423 to 431); 432 is AniList's, which counts the fan book's
   one-shot. No publisher page was read. The session's recommendation: 431, as a chapter-space entry (N35, N36).
3. **Demon Slayer 31 and 45: the END on the next chapter's first two pages.** The fan wiki's field and the caption
   track against the pages show the share; programming-cafe's rows end a chapter earlier (60-61, 98-101). The session
   kept the stored ENDs (62, 102), reading the track as a second source for the share. Say if the existence clause
   should hold them at 61 and 101 until a second written source credits the pages.
4. **Naruto 107: START 173 → 172.** Two pages of 172 (Asuma's toast, the lunch's opening) are first shown there, nine
   episodes after episode 98 adapted the rest of 172. By the rule as ruled it is the START; it is the one edge this
   wave moved that the curation's own line had kept.

**Answered 2026-12-20, the twelfth sitting** (`docs/FINDINGS.md` ▸ Thirteenth pass; `docs/changelog.md` §12.204): call 1, the
continue stays 195 ("the earliest chapter left open" was agreed and reversed by me the same day: the rule stays as it is, and 195 against the rule's 196 is put to me in `docs/restructure/2026-12-20-rm78-step4/RECORD.md`); call 2, 431, applied; call 3, the
two pages are a glimpse and the ENDs are 61, 63 (episode 32 with them) and 101, applied
(`rulings-w2-demon-slayer-glimpses.ts`); call 4, START 172 stays, the row reads 172 to 175.

### Wave 3's list

- Watches (the run sheet, section V): The Promised Neverland 16 (18:25-19:31), Naruto 99 (any shot of ch 177),
  Naruto 114 (01:51-03:10 against ch 189 p.14-19), My Hero Academia 160 (the recap half against ep 159).
- Positions: My Hero Academia 89 (mixed, no position); My Hero Academia 113 (are its three pages of 258 a teaser
  pulled forward, END 257; do its 240 pages continue ep 112 in order); Naruto 92-93 and 74; Naruto 67 (is the line at
  01:56 ch 112's last page); Hunter x Hunter 97 (START 225 or 227), 110 (does it reach p.19 of 262) and 112 (264 p.1,
  265 from p.15); Naruto 98 (its bare 172 against ep 107's p.11-12).
- Re-shown rows no source was read for again: Yowamushi Pedal 28 (89, 91, 93), D.Gray-man 99 (143), Naruto
  Shippuden 72 (312, 314), World Trigger 74 (124).
- From §12.199: the 88 positions of `edge_beyond_rows`; Haikyu 27, Cardcaptor Sakura 9, The Seven Deadly Sins 37
  (a converter's guess); Fist of the North Star 144's rows.
- Whether the manga numbers "More" (drawn new for volume 42) as chapter 431: ruled 431 on three sources and the second read (changelog §12.204); what is left for a wave is a publisher's page, which none of them is.
- Register records owed: heroaca.com (its archived page), listfist, animestoryguide, the My Hero Academia fandom's 402.
- From my yes of 2026-12-20 to the tidy's two calls (`docs/FINDINGS.md` ▸ Tidy pass, 2026-12-20): tokyo-mew-mew 38 and
  one-piece 195, the two sliver sign-offs that left my queue, read under the rules as they stand; and the rulings
  that held a piece weightless because a later episode adapts its chapter properly (T28 as amended that day: no
  reason by itself), listed by script from `lib/rulings/` before the wave.
- From the dry run of RM78 step 4 (2026-12-20; my answers to its calls 2, 4 and 6): the lists in `w3-lists/` beside this
  file (`README.md` there: 498 chapters where an annotation and a row disagree, 29 hand-set continue points that
  differ from the rule, 5 standing by a ruling, 88 neighbors sharing a chapter left by the repair), and
  mashle-magic-and-muscles 24, whose stored START stands above its END.
