# ---------------- batch 3 ----------------
S = "fullmetal-alchemist"
G("e59", S, [8, 21, 29, 30, 32], "mixed",
  [P("manga content", "source", "manga content continues through ep 34")],
  "8/21/24/29/30/32/40/41 mixed ... coverage stays on 8/21/29/30/32", "adapts", rules=["R24", "T28"])
G("e59", S, [16, 22], "canon",
  [P("manga content", "source", "16/22 canon (fma.fandom 'adapted from' fields verified verbatim)")],
  "16/22 canon (fma.fandom 'adapted from' fields verified verbatim)", "sources", rules=["R24"],
  other="fma.fandom 'adapted from' fields verified verbatim")
G("e59", S, [24, 40, 41], "filler",
  [P("ep 24: a ch-15 fragment", "source", "24/40/41 → filler — a ch-15 fragment", chapters="15",
     mk="scenes", mw="a ch-15 fragment", amount="moment"),
   P("eps 40-41: ch 30's Martel beat, as a closer (40) and a recall (41)", "source",
     "ch 30's Martel beat as a closer and a recall inside Bones' Lior/Dante plot", chapters="30", mk="scenes",
     mw="ch 30's Martel beat as a closer and a recall", amount="moment"),
   P("Bones' Lior/Dante plot", "nothing", "inside Bones' Lior/Dante plot", mk="plot", carries="yes")],
  "T28 (2026-08-26, Sean): 24/40/41 → filler — a ch-15 fragment; ch 30's Martel beat as a closer and a recall inside Bones' Lior/Dante plot",
  "amount", rules=["R24", "T28"])
G("e59", S, [11, 12], "canon",
  [P("the first light novel The Land of Sand", "other_work",
     "eps 11-12 adapt the first light novel The Land of Sand", work="The Land of Sand")],
  "eps 11-12 adapt the first light novel The Land of Sand → canon + side_source (Itachi Shinden precedent)", "adapts",
  rules=["R24"])
G("e59", S, [31, 35, 36, 38, 39], "filler",
  [P("anime-original connective episodes", "nothing", "31/35-36/38-39 anime-original connective → filler")],
  "31/35-36/38-39 anime-original connective → filler", "adapts", rules=["R24"])
G("e59", S, R(42, 51), "filler",
  [P("Bones' original finale", "nothing", "42-51 Bones' original finale", amount="all", carries="yes")],
  "42-51 Bones' original finale → FILLER for manga standing", "standing", rules=["R24"],
  standing=[("author", "Arakawa ORDERED a different ending (Asahi 2005-07-25, her own words), holds no 監修 credit, 'did not write for the television series'"),
            ("studio", "Bones' original finale")],
  other="authorised parallel continuity is a divergence annotation, never adopted{author} (the kinnikuman rule)")
G("e59", S, [37], "canon",
  [P("Arakawa's bonus chapters", "source", "adapts Arakawa's bonus chapters", chapters="Arakawa's bonus chapters"),
   P("a novel story", "other_work", "+ a novel story", work="not named in the reason")],
  "Ep 37 repair filler → canon: adapts Arakawa's bonus chapters + a novel story, the same basis ep 13 is stored canon on",
  "adapts", rules=["R24"])
G("e144", S, [11, 12], "filler",
  [P("the licensed light novel The Land of Sand", "other_work",
     "11-12 adapt the licensed light novel The Land of Sand (Inoue; Arakawa illustrated)", work="The Land of Sand",
     amount="all", mw="whose only source tie is a licensed prose novel")],
  "a canon / mixed row whose only source tie is a licensed prose novel (side_source, no adopted{basis}, no weight-bearing tie) is FILLER + side_source",
  "adapts", rules=["T26", "T14", "D7"],
  standing=[("author", "Arakawa illustrated"), ("publisher", "the licensed light novel")])
G("e146", S, [37], "mixed",
  [P("segments 1-2: Arakawa's own extras, whole", "source",
     "segments 1-2 are Arakawa's own extras whole (Roy Mustang's Observation Diary, vol 6 prose; The Second Lieutenant Goes to Battle!, vol 7",
     chapters="Roy Mustang's Observation Diary, vol 6 prose; The Second Lieutenant Goes to Battle!, vol 7",
     mk="other", mw="segments 1-2", amount="part", first="only_here", treat="as_written"),
   P("segment 3: the Land of Sand bonus short", "other_work", "segment 3 = the Land of Sand bonus short (non-source)",
     work="The Land of Sand", mk="other", mw="segment 3"),
   P("segment 3: the 2003-original Archer / Sheska / Reole thread", "nothing",
     "the 2003-original Archer / Sheska / Reole thread (Archer is anime-exclusive, cameo ep 25; the novel is 2003-02-28) that sets up eps 38-41",
     mk="plot", mw="a substantial original share", amount="part", carries="yes")],
  "both canon → MIXED under T28 with the novel segment stripped of standing (T26)", "amount",
  rules=["R24", "T28", "T26"], sw="yes", swq="weight significant, sole adaptation",
  sd="later_story_needs_it", sq="that sets up eps 38-41")
G("e146", S, [13], "mixed",
  [P("the two vol-3 / vol-4 gaiden: the title fight and the B-plot", "source",
     "the two vol-3 / vol-4 gaiden (The Military Festival, Dog of the Military?) carry the title fight and the B-plot",
     chapters="vol-3 / vol-4 gaiden (The Military Festival, Dog of the Military?)", mk="plot", carries="yes"),
   P("the premise and the outcome, replaced", "nothing",
     "the premise (the Marcoh WAGER, replacing a barracks argument), the outcome (a DRAW on an Ishbal flashback, replacing Ed's defeat)",
     treat="contradicts"),
   P("a full arc-launching act", "nothing",
     "a full arc-launching act (Grand, Douglas / Sloth, Marcoh branded a deserter, Hughes' promotion, the bar scene) are the 2003 series' own and eps 14-15 run on them",
     mk="other", mw="a full arc-launching act", carries="yes")],
  "Sean took the mixed reading over T28's faithfulness clause (the Marcoh thread is arc-launching, not connective)",
  "story_depends", rules=["R24", "T28", "A44"], sd="later_story_needs_it", sq="eps 14-15 run on them")

S = "ghost-in-the-shell-2026"
G("e153", S, [1, 2, 3, 4, 5, 6, 7, 9], "canon",
  [P("the manga's chapters, in printed order", "source",
     "every episode title is the manga's chapter title(s) in printed order, i/ii/iii marking the cuts",
     mk="chapters", treat="as_written")],
  "rows 1-7 and 9 CONFIRMED CANON", "confirmed_default", rules=["T28", "A1"],
  afl="No AFL page exists for this series", other="the licensor's own STORY page")
G("e153", S, [8], "mixed",
  [P("the INTERMISSION segment: the Project 2501 prequel", "nothing",
     "the segment the licensor titles 'INTERMISSION' (the Project 2501 prequel, ~half the episode, newly drawn) is anime-original",
     mk="runtime", mw="~half the episode", amount="part", carries="yes"),
   P("BRAIN DRAIN i", "source", "'BRAIN DRAIN i' supplies the canon share",
     chapters="9 (closing pages), 10 (opening)", mw="the canon share")],
  "story-carrying under T28, while 'BRAIN DRAIN i' supplies the canon share", "carries_plot", rules=["T28", "A1"],
  afl="No AFL page exists for this series",
  other="four lineages incl. Science SARU's own 「第08話はオリジナル要素が含まれた話数になっております」")

S = "ghost-in-the-shell-arise-alternative-architecture"
G("e78", S, [9, 10], "canon",
  [P("PYROPHORIC CULT, new episodes of the same production", "source",
     "under `original` the anime IS the source, and eps 9-10 PYROPHORIC CULT are 完全新作エピソード of the same production",
     amount="all", carries="yes")],
  "story episodes of the source → canon, the outlaw-star shape", "adapts", rules=["T25", "P8", "T26"],
  standing=[("studio", "完全新作エピソード of the same production")],
  sd="other", sq="lead into 新劇場版", afl="AFL classes them plain Filler")

S = "hajime-no-ippo-the-fighting"
G("e98", S, [76], "filler",
  [P("the two-panel Round 383 graft", "source",
     "the two-panel Round 383 graft carries no weight (duplicate — ep 97 adapts the chapter in full)",
     chapters="Round 383", mk="pages", mw="the two-panel Round 383 graft", amount="moment", first="also_elsewhere",
     elsewhere="ep 97", carries="no"),
   P("how Takamura started boxing", "nothing", "the remainder is anime-original throughout", mk="plot",
     mw="the remainder is anime-original throughout", carries="yes")],
  "the two-panel Round 383 graft carries no weight (duplicate — ep 97 adapts the chapter in full), so the remainder decides",
  "first_time", rules=["T28"],
  afl="animefillerlist prints 'Mixed Canon/Fille",
  other="ippo.fandom: 'While this episode is considered filler, a small amount of panels from Round 383 were adapted'; AniList: SPECIAL, 23 min")

S = "hellsing"
G("e18", S, [7], "mixed",
  [P("ch 11-12 material at the close", "source", "Ep 7 closes with ch 11-12 material", chapters="11-12", mk="scenes"),
   P("the anime-original back half", "nothing", "back half (Underground battle + full Anderson duel) is anime-original",
     mk="runtime", mw="back half", amount="part")],
  "both mixed", "adapts")
G("e18", S, [10], "mixed",
  [P("ch 2 as a rearranged flashback", "source", "ep 10 adapts ch 2 as a rearranged flashback", chapters="2",
     mk="scenes", treat="changed"),
   P("the original back half", "nothing", "inside the original back half", mk="runtime", mw="the original back half",
     amount="part"),
   P("the Order 19 prologue in the flashback", "source", "the 1-2 page prologue of Order 19", chapters="19 (prologue)",
     mk="pages", mw="the 1-2 page prologue", amount="moment", treat="changed")],
  "both mixed", "adapts")

S = "hunter-x-hunter"
G("e48", S, [7], "mixed",
  [P("pages of ch 7 and ch 8", "source", "adapting ch 7 p.3-9,12-19 + ch 8 p.2-4",
     chapters="ch 7 p.3-9,12-19 + ch 8 p.2-4", mk="pages", mw="ch 7 p.3-9,12-19 + ch 8 p.2-4")],
  "Hunterpedia's page-level 'Adapted' field has it adapting ch 7 p.3-9,12-19 + ch 8 p.2-4", "sources",
  afl="AFL types it filler", other="Hunterpedia's page-level 'Adapted' field; Wikipedia's summary + AniB's phase ranges agree")

S = "kamisama-kiss"
G("e7", S, [10], "mixed",
  [P("ch-25 beats reworked into a Christmas mixer", "source", "ch-25 beats reworked into an anime-only Christmas mixer",
     chapters="25, 50", mk="scenes", mw="ch-25 beats", treat="changed"),
   P("the anime-only Christmas mixer setting", "nothing", "an anime-only Christmas mixer"),
   P("a past-arc graft", "source", "plus a past-arc graft", chapters="~chs 96-101", mk="scenes",
     mw="flashback half", amount="part")],
  "canon and original in one episode", "adapts")
