# RM81 wave 2: curation (step 4: four of my five calls ruled, 2026-12-20)

The session's reading of every verdict in `out/` against its check in `verify/` (`WAVE2-RECOVERY.md`). What the rule
decides is curated here; what is mine is numbered under "My calls", each with the recommendation. Nothing lands before
my rulings; each series then goes as one package (kit B63: one script, one hash, `--dry-run`, then `--apply
--expect-plan H`), every new chapter list read through `lib/coverage.ts#spanReadings` and the walk before the dry run
(the trap of this wave), every derived continue left to the healer (C2, C6: the verdicts' "walk" values are dropped).

## My calls

Ruled 2026-12-20 (1, 3, 4, 5); 2 waits for the list I asked to see.

1. **FMA:B ep 1 stays filler, its note giving the author's check** (ruled). My words: "technically filler ... because
   it's not directly from source, it's called filler, but then we can give some context to ... where the oversight
   was." The divergence note names the check of the first episodes' scripts and storyboards (Irie, ANN 2017-11-30)
   as a check of the series' opening, canon episodes included.
2. **The Eri special's label `170+1.5`** (open: I asked for the rows in order before I rule). By rule (N35, A44) its
   record loses "ch 431.5" and volume 42: it adapts a 5-page unnumbered one-shot from the Ultra Age fan book
   (2025-05-02). `170+1` is the special's own title ("No. 170+1: More"); `170+1.5` was our invention of 2026-08-24.
   Recommendation now: no invented number on screen; its label is its title and kind; 171.5 stays a sort position.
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
5. **A first-time part page counts toward A10's five pages; a replayed page never does** (ruled). Naruto ep 94 START
   165 stays (not 166); Naruto ep 114 START 189 stays (not 190); My Hero Academia ep 61 START 118 stays (p.10 replayed
   as the cold open). My words add: an episode that replays a scene and then goes on into more of the same chapter
   starts in that chapter, which is A10 as written once the new pages pass five. I also asked whether five pages is
   too severe a scrap; A10 (my ruling of 2026-08-23) is unchanged unless I rule again.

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
