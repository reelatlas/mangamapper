# ---------------- batch 2 ----------------
S = "boruto-naruto-next-generations"
AFLC = "AFL's 'anime canon' on Boruto is a claim about the manga, not adoption"
G("e57", S, R(128, 136), "canon",
  [P("the Time Slip arc, Kishimoto's own story", "nothing", "128-136 Time Slip (Kishimoto's own story, 20th-anniversary project; high)")],
  "Adopted on a SPECIFIC act by the source's author: 128-136 Time Slip", "standing", rules=["R24"],
  standing=[("author", "Kishimoto's own story, 20th-anniversary project")], afl=AFLC)
G("e57", S, [8, 9], "canon",
  [P("one episode expanded into two", "nothing", "8-9 (Kishimoto and Kodachi expanded one episode into two; medium)")],
  "Adopted on a SPECIFIC act by the source's author: ... 8-9 (Kishimoto and Kodachi expanded one episode into two; medium)",
  "standing", rules=["R24"], standing=[("author", "Kishimoto and Kodachi expanded one episode into two")], afl=AFLC)
G("e57", S, [67, 68, 69], "canon",
  [P("the Chocho arc", "nothing", "67-69 Chocho (Kishimoto 原案 + dialogue; repair of stored filler)")],
  "Adopted on a SPECIFIC act by the source's author: ... 67-69 Chocho (Kishimoto 原案 + dialogue; repair of stored filler)",
  "standing", rules=["R24"], standing=[("author", "Kishimoto 原案 + dialogue")], afl=AFLC)
G("e57", S, [34], "filler",
  [P("the whole episode", "nothing", "Ep 34 (Kodachi co-script) declined.")],
  "Ep 34 (Kodachi co-script) declined.", "standing", rules=["R24"],
  standing=[("other", "Kodachi co-script")], afl=AFLC)
G("e57", S, [93, 94, 95] + R(106, 111) + R(282, 286), "canon",
  [P("a licensed novel (93-95 親子の日, 106-111 湯煙忍法帖, 282-286 Sasuke Retsuden)", "other_work",
     "93-95 (親子の日 novel), 106-111 (湯煙忍法帖 novel) and 282-286 (Sasuke Retsuden) adapt licensed novels",
     work="親子の日; 湯煙忍法帖; Sasuke Retsuden")],
  "adapt licensed novels → canon + side_source (Shippuden 452-457 precedent)", "adapts", rules=["R24"],
  standing=[("publisher", "adapt licensed novels")], afl=AFLC)
G("e57", S, R(221, 281), "canon",
  [P("the post-Kawaki anime-canon arcs", "not_said",
     "221-281 stay canon + adopted{community} — a DIFFERENT basis from a staff credit")],
  "221-281 stay canon + adopted{community}", "standing", rules=["R24"],
  standing=[("community", "the community and the manga-era story treat the stretch as having happened")],
  sd="other", sq="the community and the manga-era story treat the stretch as having happened", afl=AFLC)
_rest = ([2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 25, 26, 27, 28, 29, 30, 31, 32, 33, 35, 36, 37, 38, 42, 43,
          44, 45, 46, 47, 51, 52, 60] + R(70, 92) + R(98, 105) + R(120, 126) + [137] + R(141, 147) +
         [155] + R(158, 180) + [190, 191, 209])
G("e57", S, _rest, "filler",
  [P("anime material that adheres to no source", "nothing",
     "Everything else AFL calls anime canon in 2-105 / 120-209 → filler (adheres to no source).",
     mw="adheres to no source", amount="all")],
  "Everything else AFL calls anime canon in 2-105 / 120-209 → filler (adheres to no source).", "adapts",
  rules=["R24"],
  standing=[("studio", "Kodachi's blanket ストーリー監修 (eps 1-216) is a show-runner credit that also covers rows every list calls filler — REJECTED as an adoption basis")],
  afl="AFL calls anime canon")

S = "chrono-crusade"
G("e10", S, [5, 7, 8, 11, 12], "mixed",
  [P("original bridge episodes", "nothing", "5/7/8/11/12 are original bridges on canon continuity")],
  "5/7/8/11/12 are original bridges on canon continuity", "other", fits=False,
  unseen="An anime-original episode typed mixed because it sits on the source's continuity (a 'bridge'), not because any part adapts the source. The fields have no slot for 'set inside canon continuity without adapting a scene'; a description would need a relation to the surrounding canon (between which chapters, whether it changes any state the source relies on).")
G("e10", S, [14, 17, 18, 19, 20, 21], "mixed",
  [P("the primarily original stretch", "nothing", 'the "primarily original" stretch', mk="plot", mw="primarily original",
     amount="most"),
   P("manga beats it still pulls", "source", "that still pulls manga beats", mk="scenes", mw="still pulls manga beats")],
  '14-21 the "primarily original" stretch that still pulls manga beats', "amount",
  other="Wikipedia lead + MU + ja-WP")
G("e10", S, [15], "filler",
  [P("the Order/Pursuers alliance and the Magdalene-reincarnation premise", "nothing",
     "ep 15 is the anime-only Order/Pursuers alliance + the Magdalene-reincarnation premise (ja-WP: the manga's Pursuers HUNT the party; Fuji TV synopsis)",
     treat="contradicts", carries="yes"),
   P("the v4 block it parallels", "other", "the v4 block coherence is the loose_parallel{22-26} annotation",
     chapters="22-26", treat="echoes")],
  "15-16 carved out to FILLER under T28", "adapts", rules=["R24", "T28"],
  other="ja-WP: the manga's Pursuers HUNT the party; Fuji TV synopsis")
G("e10", S, [16], "filler",
  [P("the Eliza Brown case", "nothing", "ep 16 the anime-exclusive Eliza Brown case", carries="yes"),
   P("the v4 block it parallels", "other", "the v4 block coherence is the loose_parallel{22-26} annotation",
     chapters="22-26", treat="echoes")],
  "15-16 carved out to FILLER under T28", "adapts", rules=["R24", "T28"])
G("e10", S, [22, 23, 24], "filler",
  [P("the original ending", "nothing", "22-24 the original ending", amount="all")],
  "anime-only-canon → filler (adheres to no source", "adapts", rules=["T4.3", "T27"])
G("e92", S, [8], "filler",
  [P("the Grand Central Rizelle story", "nothing", "the Grand Central Rizelle story is anime-original", mk="plot",
     mw="Remainder is 100% original", amount="all", carries="yes"),
   P("the spider/puppet concept of Acts 19-21", "source",
     "the only tie is the spider/puppet CONCEPT of Acts 19-21, which ep 13 adapts properly and in full",
     chapters="19-21 (concept only)", mk="other", mw="the only tie is the spider/puppet CONCEPT", amount="other",
     first="also_elsewhere", elsewhere="ep 13", treat="echoes", carries="no")],
  "no source segment at all ... Remainder is 100% original -> filler", "adapts", rules=["R24", "T28", "A1", "A7"])
G("e93", S, [14], "filler",
  [P("the fever, the fortune teller's remedy and the kiss", "nothing",
     "Its three defining beats (the fever, the fortune teller's remedy, the kiss) are tropedia ANIME ONLY entries",
     mk="scenes", mw="Its three defining beats", carries="yes"),
   P("the source's slot (Acts 22-26), paralleled", "other", "it merely parallels the source's SLOT",
     chapters="22-26", treat="echoes")],
  "the row adapts no source scene — it merely parallels the source's SLOT", "adapts", rules=["R24", "T28", "A1"],
  other="tropedia ANIME ONLY entries")
G("e94", S, [17], "filler",
  [P("the San Francisco battle, Viede's and Carv's deaths, Rosette's stigmata", "nothing",
     "The San Francisco battle, Viede's and Carv's deaths and Rosette's stigmata are anime constructs",
     treat="contradicts", carries="yes"),
   P("the v4 Pursuers thread it echoes", "other",
     "The v4 Pursuers thread it echoes (Acts 23-24) is set in Chicago and inverts the alliance, and is never adapted",
     chapters="23-24", treat="echoes")],
  "the row adapts no source scene", "adapts", rules=["R24", "T28", "A1"],
  other="the fandom places Viede's death at the Eden crusade (v7-v8); ja-WP records the sanctified Rosette as anime-only")

S = "clannad-after-story"
G("e56", S, [25], "canon",
  [P("the visual novel's Kyou route", "source",
     "adapts the visual novel's Kyou route (Clannad Wiki: 'based on the events of Kyou's route'; en-WP: alternate timeline)")],
  "→ canon relative to the VN", "adapts", rules=["T4.3"],
  other="Clannad Wiki: 'based on the events of Kyou's route'; en-WP: alternate timeline")
G("e56", S, [23], "filler",
  [P("an extra set a year before the story", "nothing", "an anime-original extra set a year before the story",
     amount="all")],
  "an anime-original extra set a year before the story (Clannad Wiki + en-WP) → filler", "adapts", rules=["T4.3"],
  afl="the afl_anime_canon_unruled queue", other="Clannad Wiki + en-WP")

S = "dagashi-kashi"
G("e52", S, [10], "mixed",
  [P("the sick-Hotaru story", "nothing", "anime-original sick-Hotaru story", mk="plot", carries="yes"),
   P("gag fragments from the manga", "source", "with gag fragments only", chapters="6, 26, 31, 16", mk="scenes",
     mw="gag fragments only", amount="moment")],
  "anime-original sick-Hotaru story with gag fragments only", "adapts", sw="no", swq="gag fragments only",
  other="MAL reader posts, Inquisitr, WDTALO list, fandom")
G("e52", S, [11], "mixed",
  [P("the first half, ch 50 with Saya added", "source", "First half = ch 50 with Saya added to the box scene",
     chapters="50", mk="runtime", mw="First half", amount="part", treat="changed"),
   P("the station-farewell framing", "nothing", "second half is anime-original station-farewell framing",
     mk="runtime", mw="second half", amount="part"),
   P("chs 52 and 13 told as in-scene trivia inside the framing", "source",
     "carrying ch 52's Miyako Kombu origin story and ch 13's Ramune/Perry origin story as in-scene trivia",
     chapters="52, 13", mk="scenes", amount="moment", treat="changed")],
  "ep 11: second half is anime-original station-farewell framing around chs 50/52/13", "adapts")

S = "detective-school-q"
G("e34", S, [35], "filler",
  [P("the whole episode", "nothing", "Ep 35 zero canon.", mw="zero canon", amount="all")],
  "Ep 35 zero canon.", "adapts")
G("e34", S, [44, 45], "filler",
  [P("the studio's padded finale", "nothing", "the anime outran the manga and the studio padded a finale",
     amount="all", carries="yes")],
  'the "caught up, padded out" class — the anime outran the manga and the studio padded a finale: pure filler',
  "adapts", standing=[("studio", "the studio padded a finale")])
G("e95", S, [1], "filler",
  [P("the bank-note misunderstanding and the first meeting of Kyu/Megu/Kinta", "nothing",
     "the episode's own plot (the bank-note misunderstanding, the first meeting of Kyu/Megu/Kinta before the DDS exam) is anime-original",
     mk="plot", carries="yes"),
   P("the loose parallel of ch 45-46", "other",
     "no scene, panel or beat of ch 45-46 is animated, the victim, investigator and timeline all differ",
     chapters="45-46", treat="echoes", carries="no")],
  "A parallel is not source content ... The remainder decides → filler.", "adapts",
  rules=["R24", "T27", "T28", "T11", "T6"], afl="AFL's 'Mixed Canon/Filler'")
