# verdict data, part 1 (g35 .. g313)
def P(what,frm,here,role,story,how,quote):
    return dict(what=what,**{"from":frm},here=here,role=role,story=story,how=how,quote=quote)
V=[]
def add(g,verdict,parts,adopted,aq,changed,hard):
    V.append(dict(g=g,verdict=verdict,parts=parts,adopted=adopted,adopted_quote=aq,changed=changed,hard=hard))

add("g35","corrected",[
 P("the first half, ch 50 with Saya added","source","here","carries","unknown","changed","First half = ch 50 with Saya added to the box scene (manga: Hotaru+Kokonotsu only, per bastek66)"),
 P("the station-farewell framing","anime","here","carries","unknown","unknown","Station half is anime-original framing (waiting for the train / farewell / missed train)"),
 P("chs 52 and 13 told as in-scene trivia inside the framing","source","here","moment","unknown","changed","carrying ch 52's Miyako Kombu origin story and ch 13's Ramune/Perry origin story as in-scene trivia ... chapters_adapted")],
 "none",None,
 ["Part 3 here: unknown -> here; the anchor lists 52 and 13 among this row's chapters_adapted and cites 'fandom ch13 -> Ep 11'.",
  "Part 3 role: scene -> moment; the notes call it trivia told inside a scene and 'small bit about Perry', not a scene of its own."],
 "role: 'in-scene trivia' sits between scene and moment; moment is the nearer word but the note never sizes it.")

add("g47","corrected",[
 P("segment 1: Roy Mustang's Observation Diary (vol 6 prose extra)","source","here","carries","unknown","unknown","the two extras ARE the plot of the episode's first two segments"),
 P("segment 2: The Second Lieutenant Goes to Battle! (vol 7 gaiden)","source","here","carries","unknown","as_written","SEGMENT 2 = the vol-7 gaiden, beat for beat"),
 P("segment 3: the Land of Sand bonus short (Inoue's novel)","other_work","here","unknown","unknown","unknown","was used as the source material for episodes 11, 12 and part of 37"),
 P("segment 3: the 2003-original Archer / Sheska / Reole thread","anime","here","carries","unknown","unknown","It is also the setup for eps 38-41 (Reole, Kimblee, Tucker), i.e. story-carrying rather than framing")],
 "refused","NO STANDING, NO ADOPTION (T26, the sitting of 2026-09-05): Inoue wrote it and Arakawa only illustrated the volume",
 ["adopted: none -> refused; the side_source note names Inoue and Arakawa and rules no adoption.",
  "Segments 1-2 story: turning -> unknown; the reason says 'weight significant, sole adaptation', which is not a turn.",
  "Segments 1-2 split: only segment 2 is 'beat for beat' (as_written); segment 1's fidelity is not stated.",
  "Segment 3 novel short here: unknown -> here (en-WP: the novel was the source for 'part of 37')."],
 "story: 'weight significant' is a weight in the episode, not a weight in the story; the list has no word for it.")

add("g48","corrected",[
 P("the two vol-3 / vol-4 gaiden: the title fight and the B-plot","source","here","carries","unknown","outcome_changed","the anime ends in a DRAW because Mustang freezes on an Ishbal flashback"),
 P("the premise and the outcome, replaced (the Marcoh wager, the draw)","anime","here","unknown","unknown","unknown","(a) THE PREMISE IS REPLACED. ... (b) THE OUTCOME IS REPLACED."),
 P("a full arc-launching act (Grand, Douglas / Sloth, Marcoh branded a deserter, Hughes' promotion, the bar scene)","anime","here","carries","unknown","unknown","it is (c) — a story-carrying original share — that makes the row mixed"),
 P("the four-panel omake The Ambitious Alchemist","source","here","scene","beside","unknown","weight: SLIVER for the four-panel omake — a single gag scene, no story weight")],
 "none",None,
 ["outcome_changed moved onto the gaiden part: the gaiden's own fight is given another outcome (a draw for Ed's defeat).",
  "The replaced premise and outcome: here unknown -> here; how outcome_changed -> unknown (it is the anime's material, not the source's event).",
  "Added the four-panel omake, a part the claim missed (43s, 'a single gag scene')."],
 "how: outcome_changed describes a source event, so it belongs to the source part; the claim had put it on the anime's replacement.")

add("g99","holds",[
 P("the Black Bulls after the exam, ch 133 p.6-9","source","here","carries","unknown","changed","The anime RELOCATES it from the base to a bathhouse"),
 P("Yami's story of meeting Vangeance","anime","here","carries","unknown","unknown","from 08:18 to the end (~13m30s) Yami tells the squad about an incident")],
 "none",None,[],
 "role: the note calls ch 133 p.6-9 'a scene that progresses the story'; carries and scene both fit.")

add("g101","silent",[
 P("the eve-of-battle original act","anime","here","carries","unknown","unknown","the first ~12 minutes (everything before 13:20, minus the OP) is an eve-of-battle act with no chapter behind it"),
 P("the whole of ch 135","source","here","carries","unknown","unknown","the whole of ch 135 in running order, from 13:20 to the end")],
 "none",None,
 ["ch 135 how: as_written -> unknown; 'in running order' speaks to order only, not to staging."],
 "how: 'in running order' is weaker than as_written and there is no word for order-kept-staging-unsaid.")

add("g109","corrected",[
 P("the outline's node: Goku and Vegeta as Whis's students, Pan's birth","outline","here","carries","unknown","unknown","the node — Goku and Vegeta as Whis's students, Pan's birth — is B and real"),
 P("anime-only padding: Bulma courting Whis in 16, the domestic slice-of-life in 17","anime","here","scene","beside","unknown","a significant share of each episode is anime-only padding outside the outline and the manga ... a self-contained D block beside the story")],
 "none",None,
 ["Padding role: carries -> scene, and story: unknown -> beside; the reason calls it padding 'beside the story'."],
 "role: a 'significant share' that is 'beside the story' fits neither carries nor scene cleanly.")

add("g122","holds",[
 P("the Jellal / Meredy / Oración Seis / Rustyrose story","anime","here","carries","unknown","unknown","~21 of ~22 minutes, entirely anime-original"),
 P("ch 380 pp.22-end, Mard Geer on his throne with the book of E.N.D.","source","here","scene","turning","unknown","the episode's closing scene ... the reveal that closes ch 380")],
 "none",None,[],None)

add("g123","corrected",[
 P("ch 165 p.1-16, the close of the Oración Seis arc","source","here","carries","turning","unknown","sixteen pages of ch 165 carry the whole close of the Oración Seis arc"),
 P("the opening of the anime-original Daphne arc","anime","here","carries","unknown","unknown","Roughly the back half of the episode opens the anime-original Daphne arc"),
 P("the cold open: Ultear reporting the Oración Seis' defeat to Hades","anime","here","scene","unknown","unknown","The episode's cold open — Ultear reporting the Oración Seis' defeat to Hades — is likewise not in ch 165")],
 "none",None,["Added the anime-made cold open, a part the claim missed."],None)

add("g168","corrected",[
 P("the sequel manga, Season II ch 1 + 3","chain","here","carries","unknown","changed","its ch 1 + 3 carry the episode's spine ... the anime reorders it into a whodunit that closes on the reveal"),
 P("the in-episode recap gag","earlier","elsewhere","moment","beside","unknown","its only season-one content is the in-episode recap gag (weightless, T28 recap clause)"),
 P("Gonzo's original Kokoa plot","anime","here","carries","unknown","unknown","The plot that actually drives the episode is Gonzo's own")],
 "none",None,
 ["Season II part story: beside -> unknown (it 'carries the episode's spine'); how: unknown -> changed (the anime reorders ch 3).",
  "Recap gag here: unknown -> elsewhere (season-one content shown again).",
  "Gonzo's plot story: beside -> unknown; it is the plot that drives the episode, not a gag."],
 "story: 'beside' was read as 'outside the source', a second sense of the word; it means outside the main line.")

add("g185","corrected",[
 P("the Froese/Midora flashback, Gourmet 251-253","source","here","carries","turning","unknown","ch 253 'The Tiger's Tears!!' = Froese's death"),
 P("Toriko and Starjun returning to fight Joie","anime","here","carries","unknown","unknown","half Toriko and Starjun returning to fight Joie (anime-original — in the manga Toriko is unconscious)"),
 P("the present-day Ichiryu vs Midora duel, chs 248-250, compressed","source","here","unknown","unknown","changed","248-253 (248-250 heavily compressed; the Hungry Space wound is replayed after the 251-253 flashback)")],
 "none",None,
 ["Flashback story: unknown -> turning (the anchor note: ch 253 = Froese's death).",
  "Joie fight how: outcome_changed -> unknown; it is anime-original, not a source event given another outcome.",
  "Added chs 248-250, compressed and reordered, a part the claim missed."],
 "how: 'compressed' has no word of its own; changed covers only the reordering.")

add("g209","corrected",[
 P("the maid cafe scene from ch 69","source","here","scene","unknown","unknown","weight: SIGNIFICANT — because it is a scene, it is FIRST-TIME, and it is adapted in this episode and no other"),
 P("the episode's original body","anime","here","carries","unknown","unknown","the episode's own plot is not in the manga")],
 "none",None,
 ["ch 69 role: carries -> scene; the note calls it 'a scene' inside an episode whose 'own plot is not in the manga'."],None)

add("g211","corrected",[
 P("the vol-10 extra chapter as first act","source","here","carries","unknown","unknown","it is the whole of the source work, animated as the episode's opening act"),
 P("everything after it","anime","here","carries","unknown","unknown","the body of the episode is the anime's own"),
 P("a recap of the preceding episodes","earlier","elsewhere","moment","unknown","unknown","re-shown/retold material that progresses nothing ... a short framing device")],
 "refused","Tamura's 原作 credit on the cover is a franchise credit, the blanket shape T26 rejects; no per-work authorial act is cited anywhere, so no adopted{author} is proposed",
 ["Extra story: turning -> unknown; 'weight significant', 'sole adaptation' is not a turn.",
  "Recap here: unknown -> elsewhere (the preceding episodes' events); how: retold -> unknown, the note says 're-shown/retold'."],
 "how: the recap note says 're-shown/retold' and leans to re-shown ('rather than a newly animated retrospective'), so neither word can be picked.")

add("g221","corrected",[
 P("ch 247 p.16-end, the closing minutes","source","here","scene","unknown","unknown","only the closing minutes (~20:36 to end per animefillerguide) adapt ch 247 p.16-end"),
 P("the rest of the episode, made for the anime","anime","here","carries","unknown","unknown","Mostly anime-original (Forest of Menos escape)")],
 "none",None,["ch 247 role: carries -> scene; it is the closing minutes of a 'mostly anime-original' episode."],None)

add("g224","corrected",[
 P("the Bount epilogue and present-day frame","anime","here","carries","unknown","unknown","the entire present-day frame: the Bount arc's epilogue, which has no chapter behind it at all"),
 P("prologue chapters 0.side-A / 0.side-B","source","here","carries","unknown","changed","The prologue chapters are cut into this as flashbacks rather than told straight; the anime also swaps 0.side-A's 'Bad Shield CD' for a DVD")],
 "none",None,
 ["Prologue story: turning -> unknown; the note says they carry 'the episode's thesis and its title', not a turn.",
  "Prologue how: as_written -> changed; they are cut in as flashbacks, and a prop is swapped."],None)

add("g232","corrected",[
 P("the studio storyline close, first ~8 minutes","anime","here","carries","unknown","unknown","roughly the first eight minutes (everything before AFG's 7:55) close out the studio-made storyline of eps 30-33"),
 P("chs 55-56","source","here","carries","unknown","changed","Two knock-on divergences inside the adapted half")],
 "none",None,
 ["chs 55-56 story: turning -> unknown (nothing says the story turns on them); how: as_written -> changed (Silver recognizes Goku; Black present from the start)."],None)

add("g237","corrected",[
 P("the original first ~18 minutes","anime","here","carries","unknown","unknown","roughly the first eighteen minutes have no chapter behind them"),
 P("ch 329 p.11-End, the arc-opening reveal","source","here","scene","turning","unknown","the source's own arc-opening reveal, adapted in order and first time ... roughly 18:37 to the end by AFG's own window (~3 minutes)")],
 "none",None,
 ["ch 329 how: as_written -> unknown ('adapted in order' says order only).",
  "ch 329 role: carries -> scene; ~3 closing minutes of an episode whose story the original act carries."],
 "role: the seam standing calls the ORIGINAL act story-carrying; whether a ~3-minute closing reveal 'carries' is not said.")

add("g241","corrected",[
 P("the studio's ending, the hospital-rooftop confrontation","anime","here","carries","unknown","loose","the hospital-rooftop confrontation is anime-invented start to finish ... The finale restages, without adapting, the beats the manga carries in ch 42-44"),
 P("ch 44's arc close as the closing scene","source","here","scene","turning","changed","the final line 「一緒に雪やどりしてもいいですか？」 verbatim, the same 高架下 in the same snow (the 相合傘 footprints / Sachiko's umbrella / the Re:Re: mail / 2012.01 are the manga's alone)")],
 "refused","The whole finale is the studio's own realization of an ending the author described but did not draw for it",
 ["Studio ending how: outcome_changed -> loose; the notes say it restages ch 42-44 without adapting, and that both 'realize the author's conveyed ending' (着地点は同じ), so the outcome is the same.",
  "ch 44 how: as_written -> changed; the line is verbatim but the footprints, umbrella, mail and date are 'the manga's alone'."],
 "adopted: no sentence rules the studio's or the author's hand out in words; refused rests on the type (mixed, the studio half non-source). how: loose describes a source thread, here worn by an anime part.")

add("g277","corrected",[
 P("ch 656's opening third","source","here","carries","unknown","unknown","ch 656's opening third adapted nowhere else — a sole, load-bearing canon share"),
 P("the newly animated Gaara retrospective","earlier","elsewhere","carries","unknown","retold","its ~15-minute Gaara retrospective is NEWLY ANIMATED (not recycled footage ...), retells Part I story already adapted from ch 129-131"),
 P("scenes the manga never drew and a studio framing beat","anime","here","unknown","unknown","unknown","carries scenes the manga never drew (the Temari/Kankurō childhood dinner) plus a studio framing beat")],
 "none",None,
 ["ch 656 story: turning -> unknown ('load-bearing' is not a turn); how: as_written -> unknown (nothing says as written).",
  "Original scenes here: unknown -> here."],
 "from: the retrospective is both 'earlier' (Part I retold) and anime-made (scenes the manga never drew); the claim's split into two parts is the honest reading.")

add("g293","corrected",[
 P("the anime-only Tenzen Daikoku plot","anime","here","carries","unknown","unknown","weight: SIGNIFICANT AND ORIGINAL — this is the segment that makes the row mixed, and it is roughly two thirds of the episode"),
 P("chs 346-347's Sasuke/Suigetsu thread","source","here","carries","unknown","unknown","this is a complete, story-carrying sequence with a resolution that progresses the source's own plot"),
 P("Part-I flashbacks re-shown","earlier","elsewhere","unknown","unknown","reshown","The episode also re-shows Part-I flashbacks")],
 "none",None,["Added the re-shown Part-I flashbacks, a part the claim missed (the stored note is cut before it says how long)."],None)

add("g303","holds",[
 P("a tankōbon bonus chapter as one segment (1B vol 8 / 7A vol 3 / 8A vol 10)","source","here","carries","unknown","unknown","Eps 1, 7 and 8 pair a confirmed tankōbon 描き下ろし bonus chapter (1B vol 8 / 7A vol 3 / 8A vol 10"),
 P("an original segment (1A, 7B, 8B)","anime","here","carries","unknown","unknown","with an original segment (1A, 7B チャンピオン, 8B)")],
 "none",None,[],
 "from: ep 8B 'at most its opening beat is shared with the vol-1 bonus'; too hedged to be a part.")

add("g311","corrected",[
 P("chs 172-176 and 178, compressed, the new promise relocated","source","here","carries","unknown","changed","is relocated into the finale's closing montage after the escape ... Finale adapts the manga's last volume in compressed form and stops at ch 178"),
 P("ch 177, Isabella's death replaced: she lives","source","here","unknown","turning","outcome_changed","Ch 177 (Isabella impaled and dying) is replaced - she is talked into leaving for the human world"),
 P("the rewritten epilogue montage in place of chs 179-181","anime","here","scene","unknown","unknown","the anime substitutes a montage in which Emma keeps her memories and Phil finds her years later")],
 "none",None,
 ["One part split into three: the adapted chapters (changed: compressed, the promise relocated), ch 177 (outcome_changed), and the anime's epilogue montage, a part the claim missed."],
 "here: ch 177 is 'not adapted' in the anchor yet its death is 'replaced' in this episode; here is the nearest word.")

add("g313","corrected",[
 P("ch 153, the episode's spine","source","here","carries","turning","unknown","Ch 153 'Coward' is the episode's spine ... it is the Imperial Capital arc's resolution"),
 P("ch 154's opening","source","here","unknown","unknown","unknown","A4 END = 154, the furthest mainline chapter adapted in running order"),
 P("the anime-original share (Vylk, the pen cap cure, the lure back, Vincent's call)","anime","here","carries","unknown","unknown","This share is story-carrying, which is why the row is mixed and not canon"),
 P("chs 155-159, the outcome only","source","unknown","moment","unknown","loose","weight: SLIVER -- because only the OUTCOME is carried"),
 P("ch 165's Ratri conversation pulled forward","source","here","scene","unknown","changed","it is one conversation pulled forward, not the chapter ... restaged with a demon superior instead of Isabella")],
 "none",None,
 ["Anime share how: outcome_changed -> unknown; the loose parallel says the opposite, 'only the OUTCOME is carried'.",
  "Added ch 154's opening (the anchor's END) and the chs 155-159 loose parallel, parts the claim missed.",
  "ch 165: here unknown -> here (played in ep 21, its first half never adapted); role moment -> scene (a whole conversation); story turning -> unknown (weight 'SLIVER')."],
 "here: a loose parallel to chapters 'never adapted' is neither here nor elsewhere.")
