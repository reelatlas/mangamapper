# ---------------- batch 4 ----------------
S = "kinnikuman"
G("e20", S, R(120, 137), "filler",
  [P("the two anime-original arcs", "nothing", "Eps 120-137 are the two anime-original arcs", amount="all", carries="yes")],
  "the canon-signal hunt came up empty → filler (were anime-only-canon; T9 discriminator)", "standing", rules=["T9"],
  standing=[("author", "author-COMMISSIONED but never author-declared canon")],
  sd="contradicts_later_story", sq="the 1991 sequel continuity-overwrites their timeline slot (ja-WP verbatim)")
G("e25", S, [41], "filler",
  [P("the Daisetsuzan winter training and the giant bear Gorota", "nothing",
     "41A/41B are the anime-original Daisetsuzan winter training and the giant bear Gorota, an anime-only character",
     mk="pages", mw="Zero source pages", amount="all", carries="yes"),
   P("the Kinniku Buster, first used here", "other",
     "the Buster's manga debut is ch 120 inside the final", chapters="120", treat="changed")],
  "Zero source pages → filler (A1: no anchor)", "adapts", rules=["R24", "A1"],
  afl="AFL + AFG's Manga Canon are one source", afg="AFL + AFG's Manga Canon are one source",
  other="Toei's synopsis; kinnikuman.fandom Gorota + Kinniku Buster pages; ja-WP 「アニメのみ登場」")

S = "my-hero-academia"
G("e129", S, [39], "filler",
  [P("ch 49.5's two-page premise, then subverted", "source",
     "the two pages are the episode's EXCUSE, not its story", chapters="49.5", mk="pages",
     mw="the two pages are the episode's EXCUSE, not its story", amount="moment", first="only_here",
     treat="changed", carries="no"),
   P("the recap of the previous seasons", "earlier_episode",
     "This is re-shown material of chapters already covered by eps 1-38", chapters="the series so far",
     first="also_elsewhere", elsewhere="eps 1-38", treat="reshown", carries="no"),
   P("the anime-original pool day", "nothing", "Everything else in the episode is studio-made", mk="other",
     mw="Everything else in the episode", amount="most")],
  "39 → filler confirmed (the 49.5 recap; graft sliver)", "source_weight", rules=["R24", "T6"],
  sw="no", swq="a two-page swimsuit gag is a trivial beat, not a major plot point of the source",
  other="settled by chapter accounting on two independent sources beyond AFL/AFG")

S = "saint-seiya-knights-of-the-zodiac"
G("e33", S, [64], "mixed",
  [P("ch 38's title beat", "source", "the JP title = ch 38's title", chapters="38", mk="scenes"),
   P("the Sagittarius trials", "nothing", "the Sagittarius trials are Toei's own", mk="scenes")],
  "but the Sagittarius trials are Toei's own → mixed", "adapts", rules=["N22"])
G("e107", S, [64], "mixed",
  [P("the Aiolos testament pages of ch 38", "source",
     "ep 64 carries the Aiolos testament pages of ch 38 (the chapter's title beat and reveal) and no other episode adapts them",
     chapters="38", mk="pages", mw="the Aiolos testament pages of ch 38", first="only_here"),
   P("the trial gauntlet between those beats", "nothing", "the trial gauntlet between those beats is anime-original",
     mk="scenes")],
  "T28's sole-adaptation exception: mixed", "first_time", rules=["R24", "T28", "P8"],
  sw="yes", swq="the chapter's title beat and reveal", afl="animefillerlist types the row FILLER")

S = "shugo-chara"
AFLS = "AFL's canon on all twelve is the same lie the resort exposed"
G("e29", S, [83, 86, 87, 88, 89, 90, 93, 94, 95, 96], "filler",
  [P("the Lulu ?-egg arc", "nothing", "the Lulu ?-egg arc is anime-original", mk="plot", mw="ほぼ全編アニメオリジナル",
     amount="most", carries="yes")],
  "the Lulu ?-egg arc is anime-original", "adapts", rules=["R24"], afl=AFLS,
  other="ja-WP 各話リスト's ☆ (ほぼ全編アニメオリジナル) on 81-90 and 93-96; Pony Canyon's official per-episode synopses; no chapter field on any of the 13 shugochara.fandom pages")
G("e29", S, [91], "filler",
  [P("ch 34's Rhythm-hatch pages, as a transplanted single beat", "source",
     "Ep 91 animates ch 34's Rhythm-hatch pages first-time but as a transplanted single beat inside an original plot",
     chapters="34", mk="scenes", mw="a transplanted single beat", amount="moment", treat="changed", carries="no"),
   P("the original plot", "nothing", "inside an original plot", mk="plot", carries="yes")],
  "T28's fragment branch: filler + graft {34}", "amount", rules=["R24", "T28"], afl=AFLS)
G("e29", S, [92], "filler",
  [P("an episode that opens with Rhythm already born", "other",
     "ep 92 (titled Beat Jumper) opens with Rhythm already born (loose_parallel {34})", chapters="34",
     treat="echoes")],
  "the Lulu ?-egg arc is anime-original ... ep 92 (titled Beat Jumper) opens with Rhythm already born (loose_parallel {34})",
  "adapts", rules=["R24"], afl=AFLS)

S = "slam-dunk"
G("e122", S, [92], "filler",
  [P("ch 194's opening beat, used as the punchline", "source",
     "the beat is not told as source narrative but repurposed as the punchline of the anime-original money story",
     chapters="194 (opening beat — the camp departs, Sakuragi is held back at Anzai's request)", mk="runtime",
     mw="it runs from 19:14 to the end of a ~23-minute episode", amount="moment", first="also_elsewhere",
     elsewhere="ep 93", treat="changed", carries="no"),
   P("the beach-house money story", "nothing", "Toei's official synopsis describes only the beach-house plot",
     mk="runtime", mw="whose other ~19 minutes have no source pages", amount="most", carries="yes")],
  "CONFIRMED AS STORED by chapter accounting on two independent sources", "confirmed_default", rules=["R24"],
  sw="no", swq="a camp-assignment setup beat is not a death, a reveal or an arc close",
  afg="animefillerguide's opposite claim on these rows was a viewing-guide class or a reading-position plateau")

S = "soul-eater"
G("e62", S, [37, 39, 40], "filler",
  [P("ep 37: a ch-38 sliver", "source", "37/39/40 → filler — a ch-38 sliver", chapters="38", mk="scenes",
     mw="a ch-38 sliver", amount="moment"),
   P("ep 39: the ch-40 opening scene", "source", "the ch-40 opening scene", chapters="40", mk="scenes",
     mw="the ch-40 opening scene", amount="moment"),
   P("ep 40: the grafted ch-44/45 deal", "source", "the grafted ch-44/45 deal", chapters="44-45", mk="scenes",
     mw="the grafted ch-44/45 deal", amount="moment", treat="changed"),
   P("Bones' original ending", "nothing", "each inside Bones' original ending", mk="plot", carries="yes")],
  "T28 (2026-08-26, Sean): 37/39/40 → filler — a ch-38 sliver, the ch-40 opening scene, the grafted ch-44/45 deal, each inside Bones' original ending",
  "amount", rules=["R24", "T28"], afg="AFG chapters []",
  other="fandom 'no corresponding chapters', ja-WP anime-original from 37")
G("e62", S, R(41, 51), "filler",
  [P("Bones' original ending", "nothing", "41-51 Bones' original ending with no Ohkubo credit", amount="all",
     carries="yes")],
  "41-51 Bones' original ending with no Ohkubo credit (archived TV Tokyo staff page; ja-WP) → filler", "adapts",
  rules=["R24"], standing=[("author", "with no Ohkubo credit"), ("studio", "Bones' original ending")],
  other="archived TV Tokyo staff page; ja-WP")
G("e134", S, [32], "canon",
  [P("the unnumbered vol-9 bonus chapter 聖剣伝説", "source",
     "32 canon confirmed (the unnumbered vol-9 bonus 「聖剣伝説」, A44 position-less)",
     chapters="the unnumbered vol-9 bonus 「聖剣伝説」", mk="plot",
     mw="the bonus chapter IS the episode's plot end to end", amount="all", first="only_here", carries="yes"),
   P("expansion of the bonus chapter's own material", "nothing",
     "The non-source share is EXPANSION of the bonus chapter's own material, not a second plot",
     treat="other", carries="no")],
  "32 canon confirmed", "confirmed_default", rules=["T6", "A44"],
  afg="rows whose AFG class is a column artefact")
G("e134", S, [36, 38], "canon",
  [P("the chapters adapted, altered at page level", "source",
     "36 / 38 canon confirmed with page-level divergence facts enriched", chapters="36-37 (ep 36); 38-39 (ep 38)",
     mk="pages", treat="changed"),
   P("ep 38: original segments", "nothing", "ORIGINAL segments, weight NOT story-carrying", carries="no")],
  "36 / 38 canon confirmed", "confirmed_default", rules=["T6"],
  afg="rows whose AFG class is a column artefact")

S = "steins-gate"
G("e76", S, [25], "filler",
  [P("Egoistic Poriomania, the unaired special set in America", "nothing",
     "'Egoistic Poriomania' — 'entirely anime-original' (wiki)", mw="entirely anime-original", amount="all")],
  "→ filler; the VN default (T27) holds", "adapts", rules=["T27"],
  sd="other", sq="only carry-forward is downstream (the movie novelisation)",
  other="'entirely anime-original' (wiki), BD-9 unaired special set in America (ja-WP)")
