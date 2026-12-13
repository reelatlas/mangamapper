S = "beastars"
G("e49", S, [37, 42], "mixed",
  [P("the anime-original plots", "nothing", "eps 37/42 mix anime-original plots", mk="plot", carries="yes"),
   P("the manga material of chs 141 / 155", "source", "with chs 141 / 155", chapters="141 / 155")],
  "eps 37/42 mix anime-original plots with chs 141 / 155", "adapts")
G("e49", S, [44], "canon",
  [P("the frame-up / rat-base / kiss-deferral story", "nothing",
     "the frame-up / rat-base / kiss-deferral content matches no chapter in 161-179",
     mk="chapters", mw="Ep 44 adapts no chapter", amount="all")],
  "SEAN-RULED anime-only-canon 2026-08-24 on positive evidence ... T4.3 (T26/T27, 2026-08-26): anime-only-canon → canon",
  "standing", rules=["T4.3", "T26", "T27"],
  standing=[("studio", "BASIS RULED studio (batch 18 wave 3): Orange's own bridge, carried forward by eps 45-48")],
  sd="later_story_needs_it", sq="Orange's own bridge, carried forward by eps 45-48")

S = "black-butler"
G("e5", S, [3], "mixed",
  [P("the Grelle subplot", "nothing", "the Grelle subplot is anime-original inside a canon episode",
     mk="plot", mw="the Grelle subplot", amount="part"),
   P("ch 2, Elizabeth's visit, played after chs 3-4", "source",
     "ep 3 = ch 2 (Elizabeth's visit) with the anime-original Grelle subplot interwoven", chapters="2",
     mk="chapters", treat="changed")],
  "the Grelle subplot is anime-original inside a canon episode", "adapts",
  afl="AFL dissents", other="ScreenRant explicit + fandom differences page")
G("e91", S, [37], "filler",
  [P("the Cedric Brandel story", "nothing",
     "the episode's own plot is 100% anime-original (Cedric Brandel — no manga debut)",
     mk="plot", mw="100% anime-original", amount="all", carries="yes"),
   P("page-level manga slivers used as framing or gags", "source",
     "every manga tie is a page-level sliver (ch 5 p.2/pp.9-11/pp.18-20, ch 22 pp.30-34, ch 23 p.2) restaged as framing or a gag",
     chapters="ch 5 p.2/pp.9-11/pp.18-20, ch 22 pp.30-34, ch 23 p.2", mk="pages", mw="a page-level sliver",
     amount="moment", treat="changed", carries="no")],
  "so the REMAINDER decides and the remainder is original", "amount", rules=["R24", "T27", "T28"],
  sw="no", swq="a single advertisement panel is not a major plot point of the source (no death, no reveal, no arc close)",
  standing=[("author", "Yana Toboso wrote the script (official Kuroshitsuji anime account, 2014-07-11)")],
  afl="AFL's 'Mixed Canon/Filler'")

S = "boruto-naruto-next-generations"
G("e139", S, [1], "filler",
  [P("the Kawaki flash-forward cold open", "source",
     "the Kawaki flash-forward cold open is Boruto ch 1's first page-set, first-time but a tease never returned to — a sliver",
     chapters="Boruto ch 1's first page-set", mk="pages", mw="a sliver", amount="moment", carries="no"),
   P("the anime's Academy prequel", "nothing", "the remainder is the anime's Academy prequel")],
  "a tease never returned to — a sliver; the remainder is the anime's Academy prequel", "source_weight",
  rules=["R24", "T6"], sw="no", swq="Sean: significance not episode number, black-clover 3 is the precedent",
  afl="AFL's Mixed bucket is loose on this series")
G("e139", S, [24], "mixed",
  [P("Naruto ch 700 and Naruto Gaiden 700+5", "chain", "adapts Naruto ch 700 + Naruto Gaiden 700+5 — another chapter space, chain_source per I41",
     chapters="Naruto ch 700 + Naruto Gaiden 700+5", work="Naruto; Naruto Gaiden", treat="changed")],
  "24 mixed confirmed", "confirmed_default", rules=["R24", "T6", "I41", "A44"],
  afl="AFL's Mixed bucket is loose on this series")
G("e139", S, [127], "filler",
  [P("the whole episode", "nothing", "127 → filler (zero source content)", mw="zero source content", amount="all")],
  "127 → filler (zero source content)", "adapts", rules=["R24", "T6"],
  afl="AFL's Mixed bucket is loose on this series")
G("e139", S, [157], "filler",
  [P("the Katasuke-report coda, restaged with Ino for Ibiki", "source",
     "the Katasuke-report coda restaged with Ino for Ibiki is a status report ep 148 skipped — a sliver",
     chapters="11", mk="scenes", mw="the Katasuke-report coda", amount="moment", treat="changed", carries="no"),
   P("the Amegakure investigation", "nothing", "the Amegakure investigation is anime-only", carries="yes")],
  "a sliver; the Amegakure investigation is anime-only", "amount", rules=["R24", "T6"],
  afl="AFL's Mixed bucket is loose on this series")

AFLB = "the loose AFL bucket"
G("e140", S, R(19, 23), "canon",
  [P("the Naruto Gaiden, in order", "chain",
     "19-23 adapt the Naruto Gaiden in order (chain_source in the 700+N space, position-less by another chapter space)",
     chapters="the 700+N space", work="Naruto Gaiden", mk="chapters", treat="as_written")],
  "CONFIRMED AS STORED", "confirmed_default", rules=["R24", "T6"], afl=AFLB)
G("e140", S, [39], "canon",
  [P("the unnumbered one-shot collected in Boruto vol 1", "source",
     "39 the unnumbered one-shot 満ちた月が照らす道 collected in Boruto vol 1 (side_story, A44 no number)",
     chapters="the unnumbered one-shot 満ちた月が照らす道", mk="chapters")],
  "CONFIRMED AS STORED", "confirmed_default", rules=["R24", "T6", "A44"], afl=AFLB)
G("e140", S, [18], "mixed",
  [P("the Kishimoto omake The Day Naruto Became Hokage", "other_work",
     "18 the first half is the Kishimoto omake ナルトが火影になった日 from 秘伝・在の書 (side_source, A44 no number)",
     work="ナルトが火影になった日 (秘伝・在の書)", mk="runtime", mw="the first half", amount="part", treat="changed",
     carries="yes"),
   P("the original half", "nothing", "beside an original half → mixed", mk="runtime", mw="an original half",
     amount="part")],
  "beside an original half → mixed", "adapts", rules=["R24", "T6", "A44"],
  standing=[("author", "Masashi Kishimoto wrote and drew the omake the first half of ep 18 adapts")], afl=AFLB)
G("e140", S, [93, 94, 95], "canon",
  [P("the novel 親子の日, in order", "other_work", "93-95 the novel 親子の日 in order", work="親子の日 (novel)",
     treat="as_written")],
  "the T26 adoption sitting keeps the stored canon until ruled as a block", "confirmed_default",
  rules=["R24", "T6", "T26"], afl=AFLB)

G("e142", S, [93, 94, 95] + R(106, 111) + R(282, 286), "filler",
  [P("a licensed prose novel (93-95 Parent and Child Day, 106-111 Steam Ninja Scrolls, 282-286 Sasuke Retsuden)",
     "other_work",
     "93-95 Naruto Shinden: Parent and Child Day (Miyamoto; Kishimoto illustrated), 106-111 Steam Ninja Scrolls (湯煙忍法帖), 282-286 Sasuke Retsuden — all licensed prose",
     work="Naruto Shinden: Parent and Child Day; Steam Ninja Scrolls; Sasuke Retsuden", amount="all",
     mw="whose only source tie is a licensed prose novel")],
  "a canon / mixed row whose only source tie is a licensed prose novel (side_source, no adopted{basis}, no weight-bearing tie) is FILLER + side_source",
  "adapts", rules=["T26", "T14"],
  standing=[("author", "Kishimoto illustrated"), ("publisher", "all licensed prose"),
            ("other", "Kodachi's blanket credit was already rejected, batch 18"),
            ("other", "all side_source with no adoption act on record")])

S = "cardcaptor-sakura"
G("e50", S, [4, 7], "filler",
  [P("anime-only cards with anime-original plots", "nothing",
     "Wood/Rain (4) and Silent (7) are anime-only cards with anime-original plots", mk="plot", carries="yes"),
   P("ep 7 only: Syaoran's cameo tag, ch 7's final page", "source",
     "closing tag = Syaoran's debut cameo atop the museum sensing a Clow Card, ch 7's final page",
     chapters="7 (final page)", mk="pages", mw="ch 7's final page", amount="moment", treat="changed")],
  "anime-only cards with anime-original plots → filler", "adapts")
G("e50", S, [5], "mixed",
  [P("the Jump capture, ch 1's flashback video", "source", "5 (ch-1 flashback video only)", chapters="1",
     mk="scenes", mw="ch-1 flashback video only", amount="moment", treat="changed"),
   P("the Twin Bells/Maki plot", "nothing", "the Twin Bells/Maki plot is anime-original", mk="plot", carries="yes")],
  "5 (ch-1 flashback video only) and 39 (Cloud, on the premise of ch 33) → mixed", "adapts")
G("e50", S, [39], "mixed",
  [P("the premise of ch 33", "source", "39 (Cloud, on the premise of ch 33)", chapters="33", mk="plot",
     mw="on the premise of ch 33", treat="changed", carries="yes"),
   P("the Cloud card", "nothing", "Cloud itself is anime")],
  "5 (ch-1 flashback video only) and 39 (Cloud, on the premise of ch 33) → mixed", "adapts")

