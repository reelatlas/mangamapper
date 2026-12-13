def P(what,f,h,r,s,hw,q): return dict(what=what,**{"from":f},here=h,role=r,story=s,how=hw,quote=q)
V=[]
def add(g,verdict,parts,adopted,aq,changed,hard): V.append(dict(g=g,verdict=verdict,parts=parts,adopted=adopted,adopted_quote=aq,changed=changed,hard=hard))

add("g6","corrected",[
 P("Naruto ch 700 (the epilogue): the episode's frame and closing beat","chain","here","carries","unknown","loose","ch 700 — weight: SIGNIFICANT: it is the episode's frame and its closing beat ... The adaptation is LOOSE"),
 P("Naruto Gaiden ch 700+5: the Kage Summit discussion, relocated into the present Konoha summit","chain","here","unknown","unknown","changed","the discussion on the Five Kage Summit about the impending threat is mostly taken from chapter 700+5 ... the 700+5 material is RELOCATED from a flashback to an earlier meeting into the present Konoha summit, with Sasuke absent")],
 "none",None,["The two works are two parts, stored and weighed apart: ch 700 the frame, 700+5 the summit discussion.","ch 700's how is loose, the note's own word ('The adaptation is LOOSE'); only 700+5 is relocated, which is changed."],
 "loose: the note says LOOSE, yet a few of ch 700's scenes are 'adapted closely'; the list has no word for a loose pass that keeps a few scenes.")

add("g11","holds",[
 P("the first half: Kishimoto's omake The Day Naruto Became Hokage, re-staged","other_work","here","carries","unknown","changed","18 the first half is the Kishimoto omake ナルトが火影になった日 from 秘伝・在の書 (side_source, A44 no number) ... The adaptation of the omake is a RE-TELLING, not a page-faithful pass"),
 P("the original half","anime","here","carries","unknown","unknown","beside an original half → mixed")],
 "accepted","adopted{author} — Masashi Kishimoto wrote and drew the omake the first half of ep 18 adapts",[],
 "other_work vs author_unpublished: the omake is the author's own, published in a movie book, so it is a different work; the OVA's prior animation (cuts reused or redrawn, not determined) is left out as unknown.")

add("g15","holds",[
 P("the Jump capture (ch 1's opening video), relocated to Penguin Park","source","unknown","moment","unknown","changed","only the Jump capture is manga-derived (ch 1 flashback video) ... Jump capture relocated from Tokyo Tower (ch 1 video) to Penguin Park"),
 P("the Twin Bells/Maki plot","anime","here","carries","unknown","unknown","Twin Bells/Maki plot anime-original")],
 "none",None,[],
 "moment vs scene: a card capture reads as a scene, but the stored kind is graft and the reason says 'ch-1 flashback video only'; nothing sizes it.")

add("g24","holds",[
 P("original bridge episodes","anime","here","carries","unknown","unknown","5/7/8/11/12 are original bridges on canon continuity")],
 "none",None,[],None)

add("g34","silent",[
 P("the sick-Hotaru story","anime","here","carries","unknown","unknown","Anime-original episode (sick Hotaru at the mansion) extending ep 9's ulcer"),
 P("gag fragments from the manga (chs 6, 26, 31, 16)","source","unknown","moment","beside","unknown","only gag fragments come from the manga")],
 "none",None,["The sick-Hotaru story's story weight is not stated anywhere (beside → unknown); only the fragments are called gags."],None)

add("g39","corrected",[
 P("manga content","source","here","carries","unknown","unknown","manga content continues through ep 34 ... coverage stays on 8/21/29/30/32"),
 P("ep 8: ch 24 pulled forward as the closing scene","source","here","scene","unknown","changed","Chapter 24 (vol 6, Mustang recruiting the Elrics / Ed receiving the name 'Fullmetal') is pulled forward out of serialized order and used as this episode's closing scene"),
 P("ep 21: Scar, Greed and Kimbley grafted into the Laboratory 5 story","anime","here","unknown","unknown","unknown","expanded the manga's Laboratory 5 story by grafting Scar, Greed and Kimbley into it")],
 "none",None,["Added ep 8's pulled-forward ch 24 closing scene (a stored rearranged fact).","Added ep 21's grafted Scar/Greed/Kimbley threads, the screenwriter's addition over the intact ch 12-13 material."],
 "adopted: screenwriter Sho Aikawa's hand is named for ep 21's graft but no ruling on it is stated; none is kept because no adoption question was put. The group spans five episodes and the extra parts hold for one episode each.")

add("g55","corrected",[
 P("most of ch 7 (Leorio's doctor motive), pages 3-9 and 12-19, in an anime-original hallucination framing","source","here","carries","unknown","changed","adapts most of ch 7 (Leorio's doctor motive) + ch 8 p.2-4 sliver (impostor examiner); hallucination framing anime-original"),
 P("ch 8 p.2-4 (impostor examiner)","source","here","moment","unknown","unknown","ch 8 p.2-4 sliver (impostor examiner)"),
 P("the hallucinogenic-sap trap on Leorio, replacing Tonpa's laxative gag","anime","here","unknown","unknown","unknown","Tonpa's laxative gag replaced by an original hallucinogenic-sap trap on Leorio")],
 "none",None,["Split ch 8 p.2-4 off as a moment: the note calls it a sliver.","Added the anime-original part (the sap trap, the hallucination framing) the claim left out.","ch 7's how is changed: its framing is anime-original."],None)

add("g69","corrected",[
 P("ep 36: chs 36-37 (ch 37 through ~p.30), with the Mosquito fight's outcome altered","source","here","carries","unknown","outcome_changed","substituting an anime-original outcome for the chapter's closing"),
 P("ep 38: the ch 38-39 segments, the episode's spine and centerpiece, recast","source","here","carries","unknown","changed","SOURCE segments, weight SIGNIFICANT because together they are the episode's spine and its centrepiece ... all heavily altered"),
 P("ep 38: original segments (Kid's underground confrontation with Joe, the Secret Vault)","anime","here","scene","unknown","unknown","ORIGINAL segments, weight NOT story-carrying: Kid's underground confrontation with Joe and Joe reaching the Secret Vault")],
 "none",None,["The adapted chapters carry both episodes ('the episode's spine and its centrepiece'), not a moment; and the anchors store them as adapted here.","Ep 36's how is outcome_changed (an anime-original outcome substituted); ep 38's is changed (recast).","The original segments are here and are scenes ('NOT story-carrying')."],
 "outcome_changed vs changed: the note calls both episodes' changes 'ALTERATIONS OF THE SOURCE'S OWN EVENTS'; only ep 36 names a substituted outcome.")

add("g71","corrected",[
 P("the episode's own story, with no counterpart in vol 6","anime","here","carries","unknown","unknown","ep 44 has no counterpart in vol 6"),
 P("the forest, echoing ch 18 (animated at ep 40)","source","elsewhere","unknown","unknown","loose","the forest echoes ch 18 already animated at ep 40"),
 P("the 'Ryou isn't the Blue Knight' beat, echoing ch 22 (delivered at ep 45)","source","elsewhere","unknown","unknown","loose","the 'Ryou isn't the Blue Knight' beat echoes ch 22 delivered at ep 45")],
 "none",None,["Added the part that carries the episode: the reason says ep 44 has no counterpart in vol 6, and neither echo is adapted here."],
 "from for the carrying part: 'no counterpart in vol 6' says it is not the source's; it does not say anime-original in those words.")

add("g82","holds",[
 P("the Germany half of ch 22, held back 41 episodes","source","here","carries","unknown","changed","22 (Germany half — Brago vs Furigaro; first and only adaptation, held back 41 episodes from the S1 Germany arc)")],
 "none",None,[],
 "changed: the episode's order in the run is changed (a backfill), not the staging inside it; the list has no word for order alone at the series level.")

add("g83","corrected",[
 P("ch 109 (the ambush, ending with the Milordo-Z deduction) and the front of ch 110 (the Kiyo/tile-research and Ponygon B-plot)","source","here","carries","unknown","changed","Ep 57 adapts ch 109 'The Identity of Milordo-Z' ... with the manga's trio (Isojin, Zakson, one unnamed) replaced by the anime-original Silent Rulers; the Kiyo/tile-research and Ponygon B-plot is the front of ch 110 'The Letter'"),
 P("the Silent Rulers, replacing the manga's trio","anime","here","unknown","unknown","unknown","replaced by the anime-original Silent Rulers")],
 "none",None,["chs 109-110 are adapted here: they are shared with eps 56 and 58 by number, and nothing says the same scenes appear in both.","The Silent Rulers are anime-made and here; their how is not outcome_changed (the ambush still ends on the same deduction), so unknown."],None)

add("g84","corrected",[
 P("the opening of ch 173 (breakfast with Ted and Gide, their departure)","source","here","moment","unknown","unknown","first-time partial adaptation anchors truthfully ... 173 (opening beat only — partial)"),
 P("everything after the motorcycle breakdown","anime","here","carries","unknown","unknown","everything after the motorcycle breakdown is anime-original")],
 "none",None,["The ch 173 opening is here: my C3 ruling calls it a first-time partial adaptation, and nothing says ep 109 shows the same breakfast."],
 "moment vs scene: the anchor says 'opening beat', yet a breakfast and a departure read as a scene.")

add("g85","corrected",[
 P("the closing scene of ch 183 (Riou and Rodeux)","source","here","scene","unknown","unknown","ep 116 takes the Kyle/Jill resolution, ep 117 takes the chapter's closing Riou/Rodeux scene"),
 P("the Wonrei/Li-en street-fight body","anime","here","carries","unknown","unknown","The Wonrei/Li-en street-fight body is anime-original")],
 "none",None,["The closing scene is adapted here, not elsewhere: ch 183 is split, and ep 116 has a different part of it."],None)

add("g119","corrected",[
 P("the birthday-party visit, the film's own sequence (ch 3 narrates it)","other_work","here","carries","unknown","changed","the FILM stages the visit with Vegeta's bingo song (ja-WP あらすじ); the ANIME substitutes the octopus/wasabi-takoyaki business"),
 P("the octopus/wasabi-takoyaki business","anime","here","unknown","unknown","unknown","the ANIME substitutes the octopus/wasabi-takoyaki business (Kanzenshuu ep 6 Episode Notes)"),
 P("the King Vegeta flashback (ch 3 p5), moved to Beerus's arrival","source","unknown","unknown","unknown","changed","the King Vegeta flashback is staged in the manga (mid-fight, p5) and in the anime in eps 6 (at arrival) AND 7")],
 "refused","NO adopted{author} (the bar is 脚本; this film's 脚本 is 渡辺雄介)",["The visit's how is changed: the anime swaps the film's bingo song for its own takoyaki business, which is added as an anime part.","Added the King Vegeta flashback, a staged source scene relocated to the arrival (and shown again in ep 7)."],
 "from: the visit is the film's sequence and ch 3 narrates it in two sentences, so other_work and source both hold; outline (Toriyama's story credit) also brushes it.")

add("g121","corrected",[
 P("the closing act: ch 398 p.12-end (~9 pages, the control-room half)","source","here","scene","unknown","as_written","the closing act adapts ch 398 p.12-end (~9 pages, past the sliver line) ... Closing act adapts ch 398's control-room half beat for beat"),
 P("the full-episode Laxus vs Tempester fight, in place of ch 398 p.6-11","anime","here","carries","unknown","unknown","Anime replaces Gray's single-strike kill on Tempester (ch 398 p.6-11) with a full-episode Laxus vs Tempester fight")],
 "none",None,["The closing act is adapted here (the anchor) and beat for beat (as_written); past the sliver line, ~9 pages: a scene, not a moment.","The Laxus fight is here and carries ('a full-episode ... fight'); its outcome is not stated, so how is unknown, not outcome_changed."],
 "scene vs carries for the closing act: 'act' and ~9 pages say more than a moment; nothing says it carries.")

add("g137","corrected",[
 P("ch 794's first half (Kyros' house, Sabo's reveal, CP0, the backstory)","source","here","carries","unknown","unknown","Ep 737 takes the first half (Kyros' house, Sabo's reveal, CP0, the childhood-to-Dragon-rescue backstory); ep 738 takes the memory return")],
 "none",None,["Ch 794 is adapted here (its first half), not elsewhere: the chapter is split with ep 738."],None)

add("g138","corrected",[
 P("Oda's cover-page side story, the Straw Hat's Separation Serial","source","here","carries","beside","unknown","they animate Oda's cover-page side story (the Straw Hat's Separation Serial, ch 543-560 covers ... the side story IS the plot"),
 P("anime-original antics padding the serial","anime","here","unknown","unknown","unknown","each episode's plot is the serial, padded with anime-original antics")],
 "refused","No adoption (the Canon page files 'Oda's Involvement' under Non-Canon)",["Added the anime-original padding the note names.","Story weight: the reason and note call it a side story (beside)."],
 "beside: a side story outside the main line, yet it 'IS the plot' of the episode; story and role pull apart, which is what the two words are for.")

add("g189","corrected",[
 P("the Ylva cutaway, vol-3 gaiden ch 21.5, transplanted ~5 volumes early","source","here","scene","unknown","changed","only the Ylva cutaway is manga (vol-3 gaiden ch 21.5, transplanted ~5 volumes early)"),
 P("everything but the Ylva scenes","anime","here","carries","unknown","unknown","the entirety of this episode excluding the scenes with Ylva is anime original")],
 "none",None,["The Ylva cutaway is scenes inside an otherwise anime-original episode, so its role is scene, not carries."],None)

add("g197","corrected",[
 P("ch 28's body, adapted ahead of ch 27/27.5","source","here","carries","unknown","changed","ep 17 adapts ch 28's body, and only ep 19 doubles back for ch 27/27.5"),
 P("Kai and Li written off in a news report","anime","here","moment","unknown","unknown","Kai and Li are written off in a news report at ep 17 (原作 9巻41話)")],
 "none",None,["Added the one ep-17 item of the season-wide divergence: Kai and Li written off in a news report."],
 "from for the news report: it is the anime's change to source characters (9巻41話); anime fits the line, source fits the characters.")

add("g199","corrected",[
 P("the Shimomura flashback: ch 27's hospital framing scene, then 27.5, severely truncated","source","here","carries","unknown","changed","The episode's A-story is the Shimomura flashback: it opens on ch 27's hospital framing scene then plays 27.5")],
 "none",None,["Removed 'ch 27's body, cut': the anchor says it is cut, so it is not a stretch of this episode."],None)

add("g206","corrected",[
 P("the anime ending, Takahiro's own planned outline (Tatsumi dies vs the Emperor's Teigu; Akame vs Esdeath)","outline","here","carries","turning","outcome_changed","The anime ending — Tatsumi dies fighting the Emperor's Teigu (23), the final battle is Akame vs Esdeath (24) — was TAKAHIRO'S OWN planned outline")],
 "refused","standing is relative to the source AS FINISHED (the world-trigger 49-63 shape), never canon + adopted",["Story weight is turning: it is the ending, and Tatsumi's death."],
 "outline: the outline was the author's, but the manga later changed it, so the story is told in parallel only in its set-pieces; outcome_changed holds against the source as finished, not against the outline the anime follows.")

add("g208","corrected",[
 P("the ch 12 / 23 shares, restaging pages eps 6 / 18 carry","source","elsewhere","moment","unknown","retold","the ch 12 / 23 shares are slivers restaging pages ep 6 / ep 18 carries"),
 P("the rest of the episode","unknown","here","carries","unknown","unknown","17 → filler")],
 "none",None,["Added the part that carries the episode: the shares are slivers, so something else carries it; the reason names no source for it, so from is unknown."],
 "The ruling sizes the shares but never names what the rest of ep 17 is; a carrying part with an unknown from is the honest form.")

add("g212","corrected",[
 P("the ch-23 beach tableau, ep 15's own staging with the reveal withheld (a tease of ep 18's scene)","source","elsewhere","moment","unknown","changed","the BEACH TABLEAU (Tōjō on the slab, the 200 m of thugs, Aizawa, Jinno) is ep 15's OWN staging with the reveal withheld"),
 P("the remainder: Himekawa's investigation, the beach trip, the yakisoba mix-up, the challenge letter","anime","here","carries","unknown","unknown","the remainder of the episode — Himekawa investigating where Tōjō works, the trip to the beach, the yakisoba-stand mix-up, the letter of challenge routed through Aoi — is anime-original with no manga counterpart")],
 "none",None,["Added the anime-original remainder that carries the episode.","The tableau's story weight (beside) is not stated: unknown."],None)

add("g223","corrected",[
 P("ch 292 p.9-19 and ch 293, a faithful adaptation","source","here","carries","unknown","as_written","a faithful adaptation of 292-293"),
 P("padding: extended banter and drawn-out exchanges","anime","here","moment","unknown","unknown","the padding is extended banter and drawn-out exchanges around a faithful adaptation of 292-293 (Sean: 'the filler parts are very insignificant and the main brunt is canon')"),
 P("the ~1-minute 'Arrancar Encyclopedia' gag corner","anime","here","scene","beside","unknown","every row in the block closes with a ~1-minute anime-original gag corner")],
 "none",None,["The padding does not carry: my words were 'very insignificant'; moment.","Added the ~1-minute anime-original gag corner, 'not a story-carrying share'."],
 "moment for padding: banter spread through the episode is neither a scene nor a stretch; moment is the nearest word.")

add("g229","corrected",[
 P("the anime-original ending","anime","here","carries","unknown","unknown","Eps 24-26: fully anime-original ending"),
 P("ep 24: the opening section of Scene 60 (Rigaldo's corpse, Clare's plea, Deneve taking Undine's sword)","source","here","unknown","unknown","unknown","its opening (Rigaldo's corpse, Clare's plea to Helen, Deneve taking Undine's sword) is here"),
 P("ep 26: Jean's sacrifice from Scene 60, grafted into the volcano finale","source","here","moment","turning","changed","Scene 60's Jean-sacrifice beat is grafted out of sequence into the anime-original volcano finale ... exactly as in ch 60, but two episodes later, in a location and with a trigger (Raki) that do not exist in the manga")],
 "refused","no author / studio / community basis on any A-7 ending",["The Scene 60 opening's role (carries) and how (changed) are not stated: unknown.","Jean's sacrifice is adapted here (displaced to ep 26, the only place it plays), and it is Jean's death: turning."],
 "moment for Jean's sacrifice: the note says 'beat', but a sacrifice and a death read as a scene.")

add("g231","holds",[
 P("re-staged files already animated (13-16 at ep 13; 62-67 at ep 11)","earlier","elsewhere","carries","unknown","retold","Eps 128/1000/1001 are chapter re-runs — re-staged canon content")],
 "none",None,[],
 "earlier vs source: ep 128 restores the Black Organization that ep 13 wrote out, so it retells the files, not ep 13; both words fit.")

add("g265","corrected",[
 P("the closing ch-78 sequence: Dagar killing his men, Yuda killing Dagar","source","elsewhere","scene","unknown","unknown","quoting one manga sequence at the end: Dagar losing his mind and killing his own men, then the real Yuda killing him with Nanto Kokakuken"),
 P("the anime-original episode (Nova, the Buldan/Blue Town raid, the decoy Yuda)","anime","here","carries","unknown","unknown","Anime-original episode (Nova, the Buldan/Blue Town raid, the decoy Yuda)")],
 "none",None,["The ch-78 material is a sequence (hokutosite names two シーン), a scene not a moment.","Added the anime-original part that carries the episode."],
 "scene vs moment: the reason calls it a 'fragment', the note a 'sequence'.")

add("g266","corrected",[
 P("chs 78-79: the Shinreidai sequence and Komaku's report","source","here","carries","unknown","unknown","Half the episode is the manga's Shinreidai sequence (Toki's offer, the poison as the alternative, Rei's agony and white-haired revival) and Komaku's report to Yuda"),
 P("the anime-original half (Nova's jeep, Komaku's raid, Gogyan and Shikaba)","anime","here","carries","unknown","unknown","the other half — Nova's jeep, Komaku's raid on the village, Gogyan and Shikaba, Mamiya learning of the death star from Rei instead of Yuda — is anime-original")],
 "none",None,["Added the anime-original half the claim left out."],None)

add("g267","corrected",[
 P("the clip show","earlier","elsewhere","unknown","unknown","reshown","Clip show until Rei's death at the end ... everything before the tail is recap"),
 P("ch 82's closing pages, Rei's death","source","here","carries","turning","unknown","the clip show's tail is the ONLY adaptation of ch 82's closing pages (Rei's death")],
 "none",None,["The clip show is elsewhere: it is recap of what earlier episodes adapted."],
 "carries for Rei's death: it is the tail of a clip show, the episode's only new material and load-bearing, yet only a few pages; role measures share, and the recap is the bulk.")

add("g273","corrected",[
 P("the author-original scenario (largely author-original framing)","author_unpublished","here","carries","unknown","unknown","Ep 51 (OAD 1) is an author-original scenario (ja-WP 原作者オリジナルの書き下ろし) on canon continuity ... largely author-original framing (ja.wiki) around the Yami-declares-war opening"),
 P("elements of chs 144-145","source","here","unknown","unknown","unknown","144, 145 (elements only; bulk of 145 in ep 53)")],
 "unknown",None,["Both parts are here: the scenario was written for this OAD, and chs 144-145 are used here; ep 53 shares ch 145 by number, but nothing says it shows the same scenes.","The scenario carries the episode ('largely author-original framing').","Adopted: the author's hand is named, but no ruling that it counts or does not count is stated: unknown, not refused."],
 "author_unpublished: 書き下ろし says written fresh by the author; that it appears in no published work is not said.")

add("g279","corrected",[
 P("ch 451's opening pages: Konoha's reconstruction and the Tazuna/Inari arrival, a two-minute framing scene","source","here","scene","unknown","unknown","weight: SLIVER — because it is a two-minute framing scene (AFG's window 0:00-2:12 of a ~20-minute episode) with no resolution of its own"),
 P("the anime-original remainder (~18 minutes: Inari kidnapped by Zori and Waraji)","anime","here","carries","unknown","unknown","The remainder of the episode (~18 minutes) is a wholly anime-original story with no manga or 2002-anime source")],
 "none",None,["The ch 451 pages are a two-minute framing scene, not what carries the episode.","Added the ~18-minute anime-original story that carries it."],None)

add("g282","corrected",[
 P("chs 317-318's Akatsuki thread, held back 56 episodes: the episode's climax and the arc's conclusion","source","here","carries","turning","changed","it is this episode's climax and the anime-original arc's actual conclusion ... deferred the Akatsuki half by 56 episodes"),
 P("the anime-original Three-Tails arc the episode concludes","anime","here","carries","unknown","unknown","deferred the Akatsuki half by 56 episodes so that the anime-original Three-Tails arc could end on the manga's own capture scene")],
 "none",None,["Added the anime-original part: the source share is ~5.5 of ~21 minutes, the rest the anime's own arc."],
 "turning: 'the arc close' is the anime-original arc's close, though the capture also 'progresses the source's own story'.")

add("g283","corrected",[
 P("ch 450's Akatsuki/Kumo thread, a 2:10 opening bookend of two setup beats","source","here","scene","unknown","unknown","weight: SLIVER — because it is a 2:10 opening bookend (AFG 1:48-3:58) of a ~21-minute episode, made of two setup beats with no resolution"),
 P("the ~18-minute anime-original Academy retrospective","anime","here","carries","unknown","unknown","The remainder, ~18 minutes of newly drawn anime-original Academy retrospective, is the episode's job")],
 "none",None,["The ch 450 thread is a bookend; the anime-original retrospective is 'the episode's job' and is added as the carrying part."],
 "scene vs moment: a 2:10 bookend of two beats sits between the two words.")

add("g285","corrected",[
 P("ch 451's Naruto/Tazuna/Inari thread, the framing bracket (~3 of ~21 minutes)","source","here","scene","unknown","unknown","weight: SLIVER — because it is the episode's FRAMING bracket"),
 P("the anime-original three-years-ago story","anime","here","carries","unknown","unknown","the reunion opens the episode as the trigger for an anime-original three-years-ago story")],
 "none",None,["The ch 451 thread is the framing bracket; the anime-original flashback carries the episode and is added."],None)

add("g286","corrected",[
 P("ch 666's closing third, a complete story-carrying sequence (~4.5 minutes)","source","here","carries","unknown","unknown","weight: SIGNIFICANT — because it is a complete, story-carrying sequence with its own resolution"),
 P("the first ~17 minutes: the anime-original Team Minato decoy-scroll mission","anime","here","carries","unknown","unknown","The first ~17 minutes are the second half of the anime-original Team Minato decoy-scroll mission begun in ep 416")],
 "none",None,["Added the first ~17 minutes, anime-original, the claim left out."],None)

add("g288","corrected",[
 P("Black Zetsu's ch-681 narration frame","source","elsewhere","moment","unknown","unknown","the only source-tied material in either episode is the cut-back framing of Black Zetsu narrating to Naruto and Sasuke ... It is a DUPLICATE"),
 P("Kaguya's past (Tenji, Aino, the Land of Ancestors, the border war)","anime","here","carries","unknown","unknown","Everything these two episodes actually dramatise — Tenji, Aino, the Land of Ancestors, the border war, Gamamaru, Haori, the God-Tree ritual, the Memory Stone — is anime-original"),
 P("the closing beat: Hagoromo's ch 670-671 account, restaged","source","elsewhere","moment","unknown","retold","Ep 460's closing beat (the chakra fruit, the Rinne Sharingan, the Infinite Tsukuyomi) restages Hagoromo's ch 670-671 account already animated in eps 420-421 — also a duplicate")],
 "none",None,["Added the anime-original story that carries the episode.","Added ep 460's closing beat, a restaging of ch 670-671 already animated at eps 420-421."],None)

add("g289","corrected",[
 P("Black Zetsu's ch-681 narration frame","source","elsewhere","moment","unknown","unknown","the only source-tied material in either episode is the cut-back framing of Black Zetsu narrating to Naruto and Sasuke ... It is a DUPLICATE"),
 P("the Hagoromo and Hamura story (the God-Tree ritual, the Memory Stone)","anime","here","carries","unknown","unknown","Everything these two episodes actually dramatise — Tenji, Aino, the Land of Ancestors, the border war, Gamamaru, Haori, the God-Tree ritual, the Memory Stone — is anime-original")],
 "none",None,["Added the anime-original story that carries the episode."],None)

add("g304","silent",[
 P("the Miyakoji-school kidnapping plot","anime","here","carries","unknown","unknown","ep 130 is an anime-original Miyakoji-school kidnapping plot"),
 P("ch 58's closing pages, first-time","source","here","moment","unknown","unknown","A first-time sliver inside an original plot")],
 "none",None,["Nothing says how faithfully ch 58's closing pages are staged: as_written → unknown."],
 "moment: the ruling says 'sliver', yet the closing section holds an arrival, a letter and a visit to the dojo.")

add("g1","corrected",[
 P("the anime-original plots (Dorin's death, Haru's suspicion; the interspecies-murder plot, Haru's pinky-swear)","anime","here","carries","unknown","unknown","eps 37/42 mix anime-original plots with chs 141 / 155"),
 P("ch 141 in part (ep 37) and ch 155 (ep 42), the shark rescue changed and the Bill/chick chapter relocated","source","here","unknown","unknown","changed","141 (part) + anime-original ... Bill/chick chapter relocated")],
 "none",None,["Both chapters are adapted here (the anchors: '141 (part)', '155').","how is changed: ep 37's shark rescue differs from the manga's, ep 42's chapter is relocated."],None)

add("g16","corrected",[
 P("the premise of ch 33 (sick Sakura, Mirror substitutes)","source","here","carries","unknown","changed","the anime never shows Mirror's transformation ... ep page trivia states the basic plot IS manga ch 33"),
 P("the Cloud card and its capture","anime","here","unknown","unknown","unknown","Cloud capture anime-only")],
 "none",None,["The Cloud capture is anime-only material in this episode: here, not unknown."],None)

add("g26","corrected",[
 P("the Order/Pursuers alliance and the Magdalene-reincarnation premise","anime","here","carries","unknown","outcome_changed","ep 15 is the anime-only Order/Pursuers alliance + the Magdalene-reincarnation premise (ja-WP: the manga's Pursuers HUNT the party"),
 P("the v4 interval's furniture (Jack Guilliam, the Sinners monologue), borrowed without adapting its events","source","unknown","unknown","unknown","loose","it borrows that interval's furniture without adapting its events")],
 "none",None,["The borrowed v4 furniture is the source's (a real manga character, Act 22's revelation restated): from is source, not unknown."],
 "outcome_changed for an anime-only part: the manga's Pursuers hunt the party where the anime allies them, a relation turned, not a source event's ending.")

add("g30","corrected",[
 P("the fever, the fortune teller's remedy and the kiss: the entire plot","anime","here","carries","unknown","unknown","Ep 14's entire plot (Satella's limousine, the desert villa, Chrono's demon fever, the pharmacy run, the fortune teller's folk remedy, Azmaria's dinner, Rosette kissing the sleeping Chrono) is listed by tropedia under ANIME ONLY")],
 "none",None,["Removed 'the source's slot (Acts 22-26), paralleled': the episode 'adapts no source scene whatever; the tie is shape-only', so no stretch of it comes from Acts 22-26."],
 "loose: a tie that is 'shape-only' is a slot in the run, not a part of the episode; the list has no word for a parallel with no content.")

add("g50","corrected",[
 P("the INTERMISSION segment: the Project 2501 prequel, ~half the episode, newly drawn","anime","here","carries","unknown","unknown","the segment the licensor titles 'INTERMISSION' (the Project 2501 prequel, ~half the episode, newly drawn) is anime-original"),
 P("the retelling of earlier episodes from the Puppet Master's view, inside INTERMISSION","earlier","elsewhere","unknown","unknown","retold","人形使いの視点から、これまでの話が分かりやすく再話されている」, but it is NEWLY DRAWN"),
 P("ch 9's closing pages (the case's wrap), inside the INTERMISSION frame","source","here","unknown","unknown","unknown","the ch-9 closing pages (the case's wrap: Batou pulling Kusanagi's ghost out of the dying Puppet Master; Nakamura arrested; the loose ends) are in the episode on three lineages"),
 P("BRAIN DRAIN i: ch 10's opening, the whole B-part","source","here","carries","unknown","unknown","weight: SIGNIFICANT for the ch-10 opening (the whole B-part: the shipboard raid, the misfire, the exposure)"),
 P("Lee and the Poseidon references, a cameo from Ghost in the Shell 2","other_work","unknown","moment","unknown","unknown","the Poseidon/Lee elements are a cameo and a reference to Ghost in the Shell 2: Man-Machine Interface, not an adaptation of it")],
 "none",None,["BRAIN DRAIN i is ch 10's opening, adapted here, the whole B-part: here and carries.","Added the ch-9 closing pages (unsized), the newly drawn retelling inside INTERMISSION, and the GitS 2 cameo."],
 "here for the ch-9 pages: ANN says ep 7 adapts 'most of' ch 9, and the wrap is inferred to sit here; unsized, so role stays unknown.")

add("g54","corrected",[
 P("ch 2 (Order 02), relocated to ep 10 as Integra's flashback","source","here","unknown","unknown","changed","Order 02 'Master of Monster' skipped at its running-order slot (between eps 1-2) and relocated to ep 10 as Integra's flashback"),
 P("the original back half (the surgery framing)","anime","here","carries","unknown","unknown","ep 10 adapts ch 2 as a rearranged flashback inside the original back half"),
 P("the Order 19 prologue (1-2 pages), transplanted into the flashback","source","unknown","moment","unknown","changed","the 1-2 page prologue of Order 19 'Elevator Action (6)' — is transplanted into ep 10's flashback (the anime adds Integra's mother's photo on the desk)")],
 "none",None,["Ch 2 is adapted here: skipped at its slot, relocated to ep 10."],None)

add("g58","corrected",[
 P("the Daisetsuzan winter training and the giant bear Gorota","anime","here","carries","unknown","unknown","41A/41B are the anime-original Daisetsuzan winter training and the giant bear Gorota, an anime-only character"),
 P("the Kinniku Buster, shown before its manga debut in ch 120","source","elsewhere","unknown","unknown","unknown","the Buster's manga debut is ch 120 inside the final. Zero source pages")],
 "none",None,["The Buster is the source's move (its manga debut is ch 120, adapted at 47B): from source, here elsewhere.","Nothing says how it is changed: 'Zero source pages'; how unknown."],None)

add("g64","corrected",[
 P("the episode's own plot: Rhythm's unauthorized character changes, Amu's street meeting with the boy later revealed as Hikaru","anime","here","carries","unknown","unknown","the Lulu ?-egg arc is anime-original ... the episode's own plot is Rhythm's unauthorised character changes and Amu's first street meeting with the boy who will be revealed as Hikaru"),
 P("Rhythm, re-used from ch 34 a week after the ep-91 graft","source","elsewhere","unknown","unknown","loose","Beat Jumper / Rhythm re-used a week after the ep-91 graft, with no first-time ch-34 pages"),
 P("Hikaru, the anime's altered handling of the manga's Gozen","source","unknown","unknown","unknown","changed","the anime's own altered handling of the manga's Gozen (ja-WP: 原作での御前であるひかるの存在が大幅に改変されている)")],
 "none",None,["The episode's plot is anime-original (the arc is, and the note says 'the episode's own plot'): from anime, not unknown.","Split out the ch-34 tie (Rhythm re-used, elsewhere at ep 91) and the altered Gozen/Hikaru."],None)

add("g72","holds",[
 P("the porpoise-fin debut, a loose parallel of ch 21","unknown","elsewhere","unknown","unknown","loose","the porpoise-fin debut is a loose parallel of ch 21 with no ch-21 scene shown, and ch 21's own version is at ep 41"),
 P("the wholly invented beach plot","anime","here","carries","unknown","unknown","the same wholly invented beach plot")],
 "none",None,[],
 "from for the fin: a power of the source, yet 'nothing of the source'; unknown is the honest word.")

add("g74","corrected",[
 P("the canon stretch to ~14:05 (ch 14-15)","source","here","carries","unknown","unknown","Canon only to ~14:05 (ch 14-15)"),
 P("the back half after ~14:05 (Benio's legs lost, Kamui's Kegare limbs, timeskip setup)","anime","here","carries","unknown","unknown","back half (Benio's legs lost, Kamui's Kegare limbs, timeskip setup) is anime-original")],
 "none",None,["Both halves are here and each carries its half of the episode (canon to ~14:05, then an anime-original back half)."],None)

add("g87","corrected",[
 P("ch 212 pp. 2-10, first-time: the episode's first act","source","here","carries","unknown","unknown","ep 139's first act restages ch 212 pp. 2-10 for the first time"),
 P("the departure after p. 10, the studio ending's start","anime","here","unknown","unknown","unknown","ep 139 animates ch 212 pp. 2-10 (the re-entry into Faudo) before diverging permanently at p. 10")],
 "none",None,["Nothing says the pages are staged differently ('restages' only says animated): how unknown, not changed.","The material after p. 10 is the anime's own and is here."],
 "adopted: Toei is named as the studio ending's maker, with no ruling on it; none kept.")

add("g93","holds",[
 P("the episode, with no chapter named","unknown","here","carries","unknown","unknown","13 filler (empty chapter field, AFG Filler)")],
 "none",None,[],None)

add("g112","corrected",[
 P("the Zeno Expo node, told by the anime as three one-on-one matches","outline","here","carries","unknown","unknown","dragon-ball-super is a PARALLEL telling (I40) — standing is from-the-outline-or-not ... 79-81 canon B (the Zeno Expo — manga ch 30 opens on its outcome)")],
 "refused","Toriyama's outline is commissioned text expanded by Toei screenwriters (ja.wikipedia verbatim; no 鳥山 in the 脚本 table) → no author adoption",["from is outline: the ruling reads this series as a parallel telling whose standing is from the outline.","adopted is refused: Toriyama's hand is named and ruled no author adoption (in the earlier ruling the reason keeps for the record)."],
 "how: the manga stages the node as a battle royal and the anime as three matches, but the outline's own staging is unknown, so how against the outline cannot be said.")

add("g114","corrected",[
 P("the gathering: the anime's telling of the node ch 31 is titled for","outline","here","carries","unknown","unknown","the rest is the anime's telling of the gathering ch 31 is titled for ('The Super Warriors Gather!')"),
 P("Buu's hibernation, ch 31's closing beat, one restaged scene","source","here","scene","unknown","unknown","the counterpart pages for this episode are ch 31's closing beat (Buu's two-month hibernation — Mr. Satan finds Buu asleep and phones Bulma)")],
 "refused","Toriyama's outline is commissioned text expanded by Toei screenwriters (ja.wikipedia verbatim; no 鳥山 in the 脚本 table) → no author adoption",["The gathering comes from the outline (a parallel telling); the hibernation's pages are this episode's counterpart (here), one restaged scene.","adopted is refused, as on eps 79-81."],
 "story for the hibernation: 'causes eps 92-95 in both tellings' says load-bearing, not a turn.")

add("g124","corrected",[
 P("the Nahash/Genesis branch, aired ahead of the ReGenesis comic","unknown","here","carries","unknown","unknown","ep 12 is the Nahash/Genesis branch aired ahead of the ReGenesis comic (ja-WP 「コミック版に先駆けて」) and exists in NO chapter of the instrument"),
 P("the payoff: Simeon Nagit as Guise's killer, replacing the manga's version","source","unknown","unknown","turning","outcome_changed","Ep 12's payoff (Simeon Nagit was Guise's killer) REPLACES the manga's version")],
 "none",None,["Added the payoff that gives Guise's death another killer: a source event with another outcome, a reveal."],
 "here for the payoff: 'No manga pages are adapted', and the manga's chapter is unpinned.")

add("g126","corrected",[
 P("the Nahash/Genesis branch, Hara's anime-first continuation","anime","here","carries","unknown","unknown","内容は原作版の途中から分岐してアニメオリジナルストーリーに繋がる形となっており")],
 "refused","adopted{author} does not fire because Hara wrote none of it into 31148",["The branch is anime-original by ja-WP's words and the anime came first: from anime, not unknown."],
 "anime vs other_work: the ruling calls it 'a NEW WORK', made for the anime by the author's hand, later partly in the ReGenesis manga; neither word holds all of that.")

add("g133","corrected",[
 P("canon material","source","unknown","unknown","unknown","unknown","ep 19: canon + original mix"),
 P("original material","anime","here","unknown","unknown","unknown","ep 19: canon + original mix")],
 "none",None,["Original material in this episode is here by what it is."],
 "here on anime-made material is true by definition; the claim left it unknown.")

add("g143","corrected",[
 P("ch 158 p.2-3 and p.14-16: Nanohana, Mr. 3's ship, the perfume shop, Vivi's destination, Luffy missing","source","here","carries","unknown","changed","SEGMENT 1 (significant): ch 158 p.2-3 and p.14-16 ... Ch 158 is un-cross-cut across two episodes"),
 P("the Dance Powder, Chopper's truck ride, early debuts of Koza and Matsuge","anime","here","carries","unknown","unknown","the remainder (Luffy burning the Dance Powder with Kamonegi, Chopper's truck ride, the early introduction of Koza and Matsuge — Matsuge debuts in ch 162 in the manga) is anime-original")],
 "none",None,["Nothing says the story turns on these pages ('story-carrying' is about the episode): story unknown, not turning.","Ch 158 is un-cross-cut across eps 93 and 94: how changed.","The anime-original remainder (~two thirds) is here and carries."],None)

add("g151","corrected",[
 P("where each pair of the crew landed: ch 523 p.14-19 and ch 524, un-cross-cut one pair per episode","source","here","carries","turning","changed","the source's own reveal of where Nami and Franky landed after Kuma scattered the crew ... both load-bearing for the two-year timeskip ... Toei re-pairs them one couple per episode"),
 P("anime-original elaboration (the Soran subplot, the officers' torture)","anime","here","unknown","unknown","unknown","The Soran subplot and the officers' torture are invented around them")],
 "none",None,["Ch 524 is un-cross-cut, re-paired one couple per episode: how changed.","The note names it the source's own reveal, load-bearing: story turning.","The anime elaboration is here."],
 "turning: a reveal of where the crew landed, 'load-bearing for the two-year timeskip', is a reveal, but not a death or an arc's close.")

add("g167","corrected",[
 P("the clip-show montage (S1-S2 footage, ch 54 beats ep 27 animated)","earlier","elsewhere","unknown","unknown","reshown","the clip-show montage counts for nothing ... S3 opener largely recap"),
 P("ch 55 pp.1-18, the Nostradamus block ep 27 skipped","source","here","carries","unknown","as_written","the remainder, ch 55 pp.1-18, is a straight adaptation ... Those eighteen pages are the ONLY first-time source content in ep 28")],
 "none",None,["The montage is 'largely recap' of the episode, not a moment, and its footage is from earlier episodes: elsewhere; its story weight (beside) is unstated.","Ch 55 pp.1-18 is first-time here and the remainder that carries the episode; story beside is unstated."],
 "role for the recap: it fills most of the episode, yet my recap clause makes it weightless; carries and moment both mislead.")

add("g182","corrected",[
 P("ch 167 (Saaya's confession), the finale","source","here","carries","unknown","unknown","final episode: adapts ch 167 (Saaya's confession)"),
 P("an anime-original bookend (Teppei's basketball request)","anime","here","unknown","unknown","unknown","wraps it in an anime-original bookend that brings back Teppei, the ch-1 client, for a basketball request")],
 "none",None,["Ch 167 is adapted here and carries the finale; the bookend is here."],None)

add("g187","corrected",[
 P("ch 16's E.G. Mine confrontation, relocated mid-episode","source","here","scene","unknown","changed","relocates ch 16's E.G. Mine confrontation into this episode ... the E.G. Mine fragment is a relocated mid-episode block after three anime-original blocks"),
 P("ch 20's Angel Arm / Fifth Moon climax, without ch 20's middle","source","here","unknown","unknown","changed","the anime restages the activation without ch 20's middle (Knives' resurrection, the brothers' confrontation, Wolfwood's reassignment)"),
 P("the anime-original blocks around them","anime","here","unknown","unknown","unknown","after three anime-original blocks")],
 "none",None,["Both chapters are adapted here (ep 16 finishes ch 20; ch 16's duel is relocated into it).","ch 16 is a relocated mid-episode block (scene, changed); ch 20 drops its middle (changed)."],None)

add("g196","corrected",[
 P("the adapted chapters (23-24 at ep 14, 25, 26), inside a season-wide divergence","source","here","carries","unknown","changed","ch 24 (committee, call, hospital confrontation) \"virtually one for one\" ... Season-wide, systematic divergence inside otherwise adapted episodes"),
 P("anime-original cold opens (the helicopter cold open)","anime","here","moment","unknown","unknown","anime-original helicopter cold open"),
 P("the airliner assassination (manga ch 19-20, skipped in S1) and ch 28's opening pulled forward","source","here","scene","unknown","changed","The airliner assassination re-uses manga material the anime had skipped ... Ep 16 closes by pulling ch 28's opening scene forward"),
 P("Wakai's death moved forward to ep 14 and Kishi's to ep 16","source","here","unknown","turning","changed","Wakai's death (7巻29話) is moved forward to ep 14 and Kishi's (5巻24話) to ep 16")],
 "none",None,["The adapted chapters are here (the anchors) and carry the episodes; how is changed, not as_written, under a 'season-wide, systematic divergence'.","The airliner and ch 28's opening are here: first-time use of skipped material, and ch 28's opening is pulled into ep 16.","Added the two deaths moved forward."],
 "moment for a cold open: unsized in the note.")

add("g203","corrected",[
 P("the ch 50-52 outline: Budo beats Tatsumi, Lubbock kills Syura and dies, execution announced","source","here","unknown","turning","changed","the ch 50-52 outline: Budo beats Tatsumi, Lubbock kills Syura and dies, execution announced ... Lubbock dies in both (ch 52 — cut in half by Izou after strangling Syura; the manner differs)"),
 P("the anime-original story after ep 19","anime","here","unknown","unknown","unknown","From ep 19 the anime runs a story the manga does not tell")],
 "none",None,["Both parts are here: the chapters are pulled forward into this episode, and the anime story is its own."],
 "outline: here 'the ch 50-52 outline' is a summary of published chapters, not the brief's sense of an author's outline told in parallel; source is right.")

add("g214","corrected",[
 P("the original second half (the fake secret technique, Azusa's abduction, the bald man)","anime","here","carries","unknown","unknown","weight: SIGNIFICANT (this is the ORIGINAL half, recorded so the mixed typing is auditable) — the episode's second half is not in the manga"),
 P("the ch-51 Kido summons (the expulsion warning), first-time","source","here","scene","unknown","unknown","weight: SIGNIFICANT — because it is a scene, it is FIRST-TIME in this episode, and it sets the arc's expulsion stakes")],
 "none",None,["The Kido summons is here (first-time; ep 29 has the other half of the split scene) and is a scene.","Nothing says it is staged as written: 'no source says which pages ep 26 animates'; how unknown."],None)

add("g216","corrected",[
 P("the whole episode, made for the anime","anime","here","carries","unknown","unknown","27 / 28 filler CONFIRMED (fandom N/A + Category:Filler; Bandai; ja-WP bold)")],
 "none",None,["ja-WP's bold subtitle is its legend for an anime-original story (stated in the same ruling's ep-26 note): from anime, not unknown."],
 "from: the anime-original reading rests on ja-WP's bold legend, which is quoted on ep 26's note, not on these episodes'.")

add("g228","silent",[
 P("anime-original episodes","anime","here","carries","unknown","unknown","Meiling episodes and the viewing-party/earthquake are anime-original"),
 P("Mirage (ep 14), whose real debut is a wholly different story in ch 46","source","unknown","unknown","unknown","unknown","Mirage genuinely debuts and is captured in CC ch 46 (vol 10, Aug 2020) ... a wholly different story from ep 14's zoo illusion, animated two years earlier")],
 "none",None,["'A wholly different story' is not an outcome change of a source event: how unknown, not outcome_changed."],
 "how: the card is the source's, the story is not; no word fits a source element used in a story the source never told.")

add("g234","corrected",[
 P("ch 246's last five pages: Kewi's revelation, Vegeta launching for Namek","source","here","unknown","turning","unknown","a major plot point of the source — the reveal that sets up the Namek race"),
 P("the anime-original rest (the ice cave, the illusion reveal, Raiti/Zaacro)","anime","here","carries","unknown","unknown","The rest of the episode (the ice cave, the illusion reveal, Raiti/Zaacro) is anime-original")],
 "none",None,["Nothing says the pages are staged as written (they are interleaved with filler): how unknown.","The anime-original rest is here and is half the episode ('Half Filler'): carries."],None)

add("g240","corrected",[
 P("ch 33-35, abridged: the episode's first part","source","here","carries","unknown","changed","ep 11 adapts ch 33-35 (abridged) AND carries an original half"),
 P("the original half: Yashiro re-enters as 西園 at the hospital, the memory reveal on the roof","anime","here","carries","turning","changed","Yashiro re-enters as 西園 at Satoru's hospital in autumn 2003 and the memory reveal happens on the roof, where the manga keeps him away until ch 37")],
 "none",None,["Ch 33-35 are adapted here (the anchor) and carry the first part.","The memory reveal keeps its outcome and changes its time and place: changed, not outcome_changed; a reveal, turning."],
 "how on an anime part: the original half restages a source event (the memory return) earlier and elsewhere, so changed describes it, yet the part is made for the anime.")

add("g253","corrected",[
 P("ch-100 4-koma intervals, first-time, 45 episodes out of order, some changed","source","here","unknown","beside","changed","First-time coverage of a chapter the anime had skipped, 45 episodes out of order ... a chibi gag interlude that advances no plot"),
 P("the original school-day framing (the plot outline)","anime","here","carries","unknown","unknown","While the plot outline is original in the anime")],
 "none",None,["Ch 100 is first-time here.","Story weight: 'a chibi gag interlude that advances no plot' is beside.","The original plot outline carries the episode."],None)

import json
P_="/private/tmp/claude-501/s/222588466362/scratchpad/classify/check-1/verdicts.jsonl"
with open(P_,"w") as f:
    for v in V: f.write(json.dumps(v,ensure_ascii=False)+"\n")
print(len(V))
