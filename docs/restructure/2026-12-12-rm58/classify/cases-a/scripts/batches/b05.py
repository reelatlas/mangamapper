# ---------------- batch 5 ----------------
S = "tokyo-mew-mew"
G("e27", S, [44], "filler",
  [P("the forest, echoing ch 18", "source", "the forest echoes ch 18 already animated at ep 40", chapters="18",
     mk="scenes", first="also_elsewhere", elsewhere="ep 40", treat="echoes"),
   P("the 'Ryou isn't the Blue Knight' beat, echoing ch 22", "source",
     "the 'Ryou isn't the Blue Knight' beat echoes ch 22 delivered at ep 45", chapters="22", mk="scenes",
     first="also_elsewhere", elsewhere="ep 45", treat="echoes")],
  "restaged beats, T28 → filler with the loose_parallel tie", "first_time", rules=["R24", "T28"],
  other="ja-WP's 太字 marker is unreliable both ways on this series")
G("e102", S, [19], "filler",
  [P("the porpoise-fin debut, a loose parallel of ch 21", "other",
     "the porpoise-fin debut is a loose parallel of ch 21 with no ch-21 scene shown, and ch 21's own version is at ep 41",
     chapters="21", first="also_elsewhere", elsewhere="ep 41", treat="echoes"),
   P("the wholly invented beach plot", "nothing", "the same wholly invented beach plot", mk="plot",
     mw="wholly invented", amount="all", carries="yes")],
  "Zero standing in the source", "adapts", rules=["R24", "T27", "T28"],
  other="en-WP's episode summary and the fandom's independently written (dub-based) summary")
G("e104", S, [37], "filler",
  [P("the invented Christmas set-up", "nothing", "en-WP's ep-37 summary is entirely the invented Christmas set-up",
     mk="plot", mw="entirely the invented Christmas set-up", amount="all", carries="yes"),
   P("ch 19's content, replaced", "other",
     "ch 19's content as the lunch-date attack and forced transformation, which the anime replaces", chapters="19",
     first="also_elsewhere", elsewhere="ep 38", treat="contradicts")],
  "No page of ch 19 is in this row", "adapts", rules=["R24", "T27", "T28", "A44"], other="en-WP")

S = "twin-star-exorcists"
G("e16", S, [20], "mixed",
  [P("the canon stretch to ~14:05", "source", "Ep 20 is canon to ~14:05", mk="runtime", mw="canon to ~14:05"),
   P("the departure after ~14:05", "nothing", "then departs (mixed)", mk="runtime", mw="then departs")],
  "Ep 20 is canon to ~14:05 then departs (mixed)", "amount")
G("e16", S, R(21, 50), "filler",
  [P("the anime's own serialized finale", "nothing",
     "21-50 are the anime's own serialized finale that never returns to the manga and contradicts it (Yuto dies here, survives there)",
     amount="all", treat="contradicts", carries="yes")],
  "anime-only-canon → filler (adheres to no source", "adapts", rules=["T4.3", "T27"],
  sd="contradicts_later_story", sq="contradicts it (Yuto dies here, survives there)")

S = "world-trigger"
G("e17", S, [48], "filler",
  [P("an anime-original breather inside the canon arc", "nothing", "Ep 48 is an anime-original breather inside the canon arc",
     amount="all")],
  "Ep 48 is an anime-original breather inside the canon arc", "adapts")
G("e17", S, R(49, 63), "filler",
  [P("the Fugitive Arc", "nothing", "49-63 is the Fugitive Arc, RETCONNED by S2", amount="all", carries="yes")],
  "49-63 is the Fugitive Arc, RETCONNED by S2 → filler, not canon", "story_depends", rules=["T4.3", "T27"],
  standing=[("studio", "RETCONNED by S2")], sd="contradicts_later_story", sq="RETCONNED by S2")

S = "x"
G("e4", S, [21, 22, 23, 24], "filler",
  [P("the anime-original ending", "nothing", "The anime-original ending (manga on indefinite hiatus at broadcast)",
     amount="all", carries="yes")],
  "RE-RULED filler: the studio ending is technically filler", "adapts",
  standing=[("community", "the community accepts it only because no true ending exists and prefers it over the movie's alternative")],
  afl="AFL classes 21-24 manga-canon", other="research (xtvclamp.fandom, Wikipedia, cbr.com) says original")
G("e26", S, [17], "mixed",
  [P("the recap", "earlier_episode", "ep 17 'Wish' is a recap episode", mk="other",
     mw="13 of 21 roster names flashback-marked on the fandom page", treat="reshown"),
   P("first-time vol-14 material: Kakyō enters Kamui's dream, the Sacred Sword answer", "source",
     "also carries FIRST-TIME vol-14 material as its own plot (Kakyō enters Kamui's dream; the Sacred Sword answer — en-WP's vol-14 summary; animated on no other row)",
     chapters="vol-14", mk="plot", mw="as its own plot", first="only_here", carries="yes"),
   P("an anime-original climax: Kotori in the dream", "nothing", "an anime-original climax (Kotori in the dream)",
     mk="scenes", mw="an anime-original climax")],
  "Source + non-source in one episode → mixed (T28: the vol-14 dream is the episode's plot, not a quoted fragment)",
  "carries_plot", rules=["R24", "T28", "A44"],
  other="en-WP 'recapped'; TheTVDB's broadcaster texts DE/FR/PT")

S = "zatch-bell"
ZOK = "all carry real canon → mixed"
G("e19", S, [13, 108, 118, 123], "filler",
  [P("the whole episode", "nothing", "13/108/118/119/123 zero canon", mw="zero canon", amount="all")],
  "13/108/118/119/123 zero canon", "adapts", rules=["T7"],
  other="konjikinogash.fandom per-episode manga_chapter fields + en-WP")
G("e19", S, [119], "filler",
  [P("a re-staged rehash of the ch 35-36 flashback", "earlier_episode",
     "119 = a re-staged REHASH of the ch 35-36 flashback already animated at eps 14-15", chapters="35-36",
     first="also_elsewhere", elsewhere="eps 14-15", treat="retold"),
   P("anime-original expansion", "nothing", "Ep 119 adds only anime-original expansion")],
  "119 = a re-staged REHASH of the ch 35-36 flashback already animated at eps 14-15 — the overlap rule's discount case, T8",
  "first_time", rules=["T7", "T8"], other="konjikinogash.fandom per-episode manga_chapter fields + en-WP")
G("e19", S, [51], "mixed",
  [P("the Germany half of ch 22, held back 41 episodes", "source", "51 (ch 22 Germany half, held back 41 eps)",
     chapters="22 (Germany half)", mk="other", mw="ch 22 Germany half", amount="not_said", first="only_here",
     treat="changed")],
  ZOK, "adapts", rules=["T7"])
G("e19", S, [57], "mixed",
  [P("chs 109-110, reworked", "source", "57 (chs 109-110 reworked)", chapters="109-110", mk="chapters",
     mw="both partial; 109 shared with ep 56, 110 shared with ep 58", amount="part", first="also_elsewhere",
     elsewhere="eps 56, 58", treat="changed"),
   P("the Silent Rulers replacing the manga's trio", "nothing",
     "with the manga's trio (Isojin, Zakson, one unnamed) replaced by the anime-original Silent Rulers",
     treat="contradicts")],
  ZOK, "adapts", rules=["T7"])
G("e19", S, [103], "mixed",
  [P("the opening of ch 173", "source", "103 (ch 173 opening)", chapters="173", mk="scenes", mw="ch 173 opening",
     amount="moment", first="also_elsewhere", elsewhere="ep 109"),
   P("everything after the motorcycle breakdown", "nothing",
     "everything after the motorcycle breakdown is anime-original", mk="plot", amount="most")],
  ZOK, "adapts", rules=["T7"])
G("e19", S, [117], "mixed",
  [P("the closing scene of ch 183", "source", "117 (ch 183 closing scene)", chapters="183", mk="scenes",
     mw="ch 183 closing scene", amount="moment", first="also_elsewhere", elsewhere="ep 116 (the rest of ch 183)"),
   P("the Wonrei/Li-en street-fight body", "nothing", "The Wonrei/Li-en street-fight body is anime-original",
     mk="plot", carries="yes")],
  ZOK, "adapts", rules=["T7"])
G("e19", S, [122], "mixed",
  [P("the tail of ch 186", "source", "122 (ch 186 tail)", chapters="186", mk="scenes", mw="ch 186 tail")],
  ZOK, "adapts", rules=["T7"])
G("e19", S, [139], "mixed",
  [P("ch 212 pp. 2-10, first-time pages", "source",
     "ep 139's first act is ch 212 pp. 2-10 of 18 — about a third of the episode, first-time pages (not a rewind, not a sliver)",
     chapters="212 (pp. 2-10 of 18)", mk="runtime", mw="about a third of the episode", amount="part",
     treat="changed"),
   P("the studio ending after p. 10", "nothing", "before the anime leaves the manga for its ending")],
  "a substantial share of canon in an episode that then diverges = MIXED", "amount")
G("e106", S, [122], "filler",
  [P("the ch 186 framing beat, a duplicate", "source",
     "the stored 'mixed' rests on the single `partial{186}` framing beat, and that beat is a duplicate of a chapter adapted in full at ep 121",
     chapters="186", mk="scenes", mw="the single `partial{186}` framing beat", amount="moment",
     first="also_elsewhere", elsewhere="ep 121", carries="no"),
   P("the Kaguya festival story", "nothing", "The remainder (the entire Kaguya festival story) is anime-original",
     mk="plot", mw="the entire Kaguya festival story", amount="most", carries="yes")],
  "a sliver with no weight. The remainder (the entire Kaguya festival story) is anime-original, so the row is filler",
  "first_time", rules=["R24", "T27", "T28", "T6"],
  afl="AFL still prints 'Canon' for 122")
