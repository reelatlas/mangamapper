exec(open('/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/lib.py').read())
S='a-certain-scientific-railgun'
ORIG="S1's back half (Big Spider / Poltergeist, 13 + 15-24) and S's Silent Party (41-48) are anime-original (director-confirmed)"
G('e46',S,[13],'filler',[P('the anime-original episode, outside every arc','nothing',"except 13 (filler, outside every arc)",amount='all')],
  "except 13 (filler, outside every arc)",'standing',standing=[('studio','director-confirmed')],rules=['T4.3','T27'],ns=['why 13 sits outside the arcs'])
G('e46',S,list(range(15,25)),'canon',[P('the Big Spider / Poltergeist anime-original arc','nothing',ORIG,amount='all',treat='contradicts' if False else 'not_said')],
  "Ruled canon + adopted{author} by INCORPORATION (batch 18 wave 2)",'standing',
  standing=[('studio','director-confirmed'),('author',"the source's author wrote the arc's events into the source line")],
  rules=['T4.3','T27'],ns=['the reason itself says anime-only-canon → filler; the canon pin rests on the stored note'])
G('e46',S,[41],'mixed',[P('anime-original Silent Party material','nothing',ORIG),
  P("the vol-7 special chapter after ch 39",'source',"material from the vol-7 special chapter after ch 39, 'The Iron Bridge is a Sign of Love'",ch='39 special',mk='scenes'),
  P("ch 40's rat-buying scene",'source',"ch 40's rat-buying scene ('slightly altered' per the ch-40 page)",ch='40',mk='scenes',mw="ch 40's rat-buying scene",amount='moment',treat='changed'),
  P('a vol-5 omake 4-koma','source',"a volume-5 omake 4-koma staged as the Kuroko/Frenda argument",ch='vol-5 omake',mk='scenes',treat='changed')],
  "and 41 (mixed)",'other',sw='no',swq="a gag special and a single scene do not advance the reading position",
  standing=[('studio','director-confirmed')],rules=['T4.3','T27'],ns=['what decides mixed is not said in words'])
G('e46',S,list(range(42,49)),'canon',[P('the Silent Party anime-original arc','nothing',ORIG,amount='all'),
  P('single scenes lifted from ch 43 / ch 44 (eps 46, 47)','source',"borrows only the Item swimming-pool scene from manga ch 43",ch='43, 44',mk='scenes',mw="borrows a single scene from manga ch 44",amount='moment',first='also_elsewhere',elsewhere='ch 43 at ep 49, ch 44 at ep 50',treat='changed')],
  "Ruled canon + adopted{author} by INCORPORATION (batch 18 wave 2)",'standing',
  standing=[('studio','director-confirmed'),('author',"the 2022 Railgun novel (Kamachi's own prose) has Saten say")],rules=['T4.3','T27'],
  ns=['the reason itself says anime-only-canon → filler; the canon pin rests on the stored note'])

S='ajin-demi-human'
SEASON="S2 (14-26) is anime-original from the start with a non-canon ending"
G('e47',S,[14,15,16],'canon',[P('the adapted chapters (23-24, 25, 26)','source','virtually one for one',ch='23-26',treat='as_written'),
  P('anime-original cold opens','nothing','anime-original helicopter cold open',mk='scenes',amount='moment'),
  P("the airliner assassination and ch 28's opening pulled forward",'source',"Ep 16 closes by pulling ch 28's opening scene forward",ch='19-20, 28',mk='scenes',amount='moment',treat='changed')],
  'virtually one for one','adapts',sd='contradicts_later_story',sq=SEASON,rules=['A10','A13'],
  ns=['the reason calls all of 14-26 anime-original; the canon types rest on the anchor notes'])
G('e47',S,[17],'mixed',[P('ch 28, ahead of ch 27/27.5','source',"the anime jumps over chapters 27 and 27.5. Instead we open with content from Chapter 28",ch='28',treat='changed')],
  "A documented reorder (rearranged annotation stands)",'other',sd='contradicts_later_story',sq=SEASON,rules=['A10','A13','A4'],
  ns=['what in ep 17 is not from ch 28, and how much','what decides mixed'])
G('e47',S,[18],'filler',[P('the whole episode, anime-original','nothing',SEASON,amount='all')],
  "anime-only-canon → filler (adheres to no source",'adapts',sd='contradicts_later_story',sq=SEASON,rules=['T4.3','T27'])
G('e47',S,[19],'mixed',[P('the Shimomura flashback, ch 27 framing then 27.5','source',"The episode's A-story is the Shimomura flashback: it opens on ch 27's hospital framing scene then plays 27.5",ch='27, 27.5',mk='plot',mw="The episode's A-story",treat='changed',plot='yes'),
  P("ch 27's body, cut",'source',"ch 27's body (job, stepfather, money, assault) is cut",ch='27',treat='changed')],
  "The episode's A-story is the Shimomura flashback",'carries_plot',sd='contradicts_later_story',sq=SEASON,rules=['A10'],ns=['what the rest of the episode is'])
G('e47',S,[20,21],'filler',[P('anime-original plot','nothing',"Anime-original episodes that touch a source beat without adapting it."),
  P("a riff on ch 29's meeting with the outcome inverted (ep 20)",'source',"'a riff on the same meeting presented in the manga' (ch 29) with the outcome inverted",ch='29',mk='scenes',treat='echoes'),
  P("ch 31/31.5's place in the run, no scene (ep 21)",'source',"Story position only: the episode sits at ch 31/31.5's place in the run without adapting a scene",ch='31, 31.5',treat='echoes')],
  "None of these carry source standing on their own.",'treatment',sd='contradicts_later_story',sq=SEASON,rules=['T28'])
G('e47',S,[22],'mixed',[P('very loose reworking of the second wave','source',"Very loose reworking of the second wave: Hirasawa's death (ch 38), Suzumura/Manabe's deaths (ch 40), the tranquiliser / IBM-revival twist (ch 41-42)",ch='38-42',treat='changed'),
  P('a separable anime-original tail','nothing',"plus a separable anime-original tail (VX theft, Hashiguchi, Sokabe)",mk='other',mw='a separable anime-original tail',amount='part')],
  "Mixed on the same standard as ep 17.",'other',sw='yes',swq="Hirasawa's death (ch 38), Suzumura/Manabe's deaths (ch 40)",sd='contradicts_later_story',sq=SEASON)
G('e47',S,[23,24,25,26],'filler',[P('the studio ending','nothing',"The genuine studio ending: the SDF seizure, the VX missiles and the tunnel burial have no manga counterpart",amount='all'),
  P('echoes of ch 43/44','source',"Nagai's reaction and an Okuyama conversation echo ch 43/44 with different portrayals",ch='43, 44',mk='scenes',treat='echoes')],
  "No Sakurai credit beyond 原作 (Polygon Pictures page, ja-WP staff) → filler, the A-7 class",'standing',sd='contradicts_later_story',sq=SEASON,rules=['T28','T4.3','T27'])

S='akame-ga-kill'
G('e64',S,[20],'mixed',[P('the ch 50-52 outline','source',"the ch 50-52 outline: Budo beats Tatsumi, Lubbock kills Syura and dies, execution announced",ch='50-52',mk='plot',mw='the ch 50-52 outline',treat='changed'),
  P('the anime-original story after ep 19','nothing',"From ep 19 the anime runs a story the manga does not tell")],
  "20 mixed (MEDIUM — the ch 50-52 outline: Budo beats Tatsumi, Lubbock kills Syura and dies, execution announced; ch 46 unverifiable)",'adapts',
  sw='yes',swq="Lubbock kills Syura and dies",sd='contradicts_later_story',sq="every major outcome in this block is contradicted by the source Takahiro went on to finish two years later",rules=['A44'],ns=['how much of ep 20 each part is'])
G('e64',S,[21],'mixed',[P('Esdeath vs Najenda/Susanoo, ch 42-43','source',"ch 42-43 Esdeath vs Najenda/Susanoo never adapted elsewhere",ch='42-43',mk='scenes',first='only_here',treat='changed'),
  P('ch 51-53','source','ch 51-53',ch='51-53'),
  P('the ch-56 Budo kill, published after broadcast','source',"the ch-56 Budo kill, published AFTER broadcast",ch='56',mk='scenes',treat='changed')],
  "21 mixed (HIGH — ch 42-43 Esdeath vs Najenda/Susanoo never adapted elsewhere; ch 51-53; the ch-56 Budo kill, published AFTER broadcast)",'first_time',
  sd='contradicts_later_story',sq="every major outcome in this block is contradicted by the source Takahiro went on to finish two years later",rules=['A44'],ns=['how much of ep 21 is original'])
G('e64',S,[22],'filler',[P("the anime-original story with Kurome's death",'nothing',"Kurome's death is not in the director's account",treat='contradicts')],
  "22 filler + divergence (Kurome's death is not in the director's account)",'standing',sd='contradicts_later_story',sq="Kurome dies in ep 22 (survives and starts over with Wave)")
G('e64',S,[23,24],'filler',[P("the anime ending from the author's planned outline",'other',"the anime ending — Tatsumi dies vs the Emperor's Teigu, Akame vs Esdeath — was Takahiro's own planned outline",amount='all',treat='contradicts')],
  "standing is relative to the source AS FINISHED (the world-trigger 49-63 shape), never canon + adopted",'story_depends',
  standing=[('author',"was Takahiro's own planned outline, him on site"),('studio',"director Kobayashi (animeanime.jp 2015-01) states the anime ending"),('author','the manga later changed it')],
  sd='contradicts_later_story',sq='the manga later changed it',fits=False,unseen="The material adapts the author's own unpublished plan, which the published source later replaced: neither 'source' nor 'nothing'. A description needs a value for 'adapts an author's plan the source did not keep'.")

S='beelzebub'
G('e133',S,[49],'canon',[P('the unnumbered vol-10 extra','source',"the unnumbered vol-10 extra",ch='vol-10 extra (unnumbered)'),
  P('the light novel','other_work',"the light novel",work='Beelzebub light novel (BeelBeel Journey to the West)')],
  "49 canon confirmed (the unnumbered vol-10 extra + the light novel, A44 position-less",'adapts',afg="AFG's filler is its column's blindness to unnumbered chapters",rules=['T6','A44'])
G('e138',S,[17],'filler',[P('the ch 12 / 23 shares','source',"the ch 12 / 23 shares are slivers restaging pages ep 6 / ep 18 carries",ch='12, 23',mk='scenes',mw='slivers',amount='moment',first='also_elsewhere',elsewhere='ep 6, ep 18',treat='retold')],
  "the ch 12 / 23 shares are slivers restaging pages ep 6 / ep 18 carries",'amount',
  afl="AFL lied by block-typing 'Manga Canon 29-51'",afg="AFG's old-format page prints chapters with '*Filler' in the title cell",rules=['A1','T6'],ns=['what the rest of ep 17 is'])
G('e138',S,[34],'mixed',[P('the maid cafe scene from ch 69','source',"a continuous first-time ch-69 scene — the maid cafe — adapted nowhere else",ch='69',mk='scenes',mw='a continuous first-time ch-69 scene',amount='part',first='only_here'),
  P("the episode's original body",'nothing',"inside a mostly original episode",mk='plot',mw='a mostly original episode',amount='most')],
  "a continuous first-time ch-69 scene — the maid cafe — adapted nowhere else inside a mostly original episode",'first_time',
  standing=[],afl="AFL lied by block-typing 'Manga Canon 29-51'",afg="AFG's old-format page prints chapters with '*Filler' in the title cell",rules=['T6'],ns=['the seam-episode standing is named, not described'])
G('e138',S,[39],'filler',[P('chs 82-83','source',"chs 82-83 are slivers",ch='82-83',mk='scenes',mw='slivers',amount='moment'),
  P('the Ishiyama Land outing','nothing',"石矢魔ランド 初出はアニメ版")],
  "chs 82-83 are slivers",'amount',afl="AFL lied by block-typing 'Manga Canon 29-51'",afg="AFG's old-format page prints chapters with '*Filler' in the title cell",
  other="ja-WP: 石矢魔ランド 初出はアニメ版",rules=['A1','T6'])
G('e145',S,[49],'mixed',[P('the vol-10 extra chapter as first act','source',"the vol-10 extra chapter (Tamura's own, unnumbered, 5 story pages read on two MangaDex uploads) is the episode's first act, first-time and sole",ch='vol-10 extra, 5 story pages',mk='plot',mw="the episode's first act",amount='part',first='only_here'),
  P('everything after it','nothing',"everything after it is outside the source",mk='plot',mw='everything after it',amount='part'),
  P('a recap of the preceding episodes','earlier_episode',"re-shown/retold material that progresses nothing",mk='scenes',mw='a short framing device',amount='moment',treat='retold',plot='no')],
  "is the episode's first act, first-time and sole (weight significant), and everything after it is outside the source",'first_time',
  sw='yes',swq='weight significant',standing=[('other','the novel confers no standing — T26'),('author',"Tamura's own")],afl="an unpinned row takes AFL's canon",rules=['T26'])
G('e145',S,[15],'filler',[P('the ch-23 beach tableau','source',"the ch-23 beach tableau is ep 15's own staging with the reveal withheld",ch='23',mk='scenes',mw='the ch-23 beach tableau',amount='moment',first='also_elsewhere',elsewhere='ep 18',treat='changed')],
  "THE FORK (mixed + rearranged if the tableau were read as a first-time climax) was Sean's and he took filler",'first_time',
  sw='no',swq="ch 23's load-bearing beat is ep 18's",afg='the afg anchor 23 [23] comes out',rules=['A1','A44'],ns=['what the rest of ep 15 is'])
G('e145',S,[16],'canon',[P('chs 21-22','source',"the NEW anchor 22 [21]",ch='21-22')],
  "16 canon CONFIRMED (ja-WP unbold, Bandai 016, en-WP)",'sources',other='ja-WP unbold, Bandai 016, en-WP')
G('e145',S,[26],'mixed',[P('the original second half','nothing',"the second half (the fake secret technique, Azusa's abduction, the bald man) is in no chapter",mk='runtime',mw='the second half',amount='part'),
  P('the ch-51 Kido summons','source',"beside the ch-51 Kido summons",ch='51',mk='scenes',treat='as_written')],
  "the second half (the fake secret technique, Azusa's abduction, the bald man) is in no chapter",'amount',other='Bandai 026, the arc page chs 48-76',rules=['A47'])
G('e145',S,[51],'mixed',[P('the anime-original half','nothing',"ja-WP's own footnote sizes it (エピソードの半分はアニメオリジナル)",mk='plot',mw='エピソードの半分はアニメオリジナル',amount='part'),
  P('the Koma-chan origin, ch 114-115','source',"the first-time Koma-chan origin (ch 114-115)",ch='114-115',mk='scenes',first='only_here')],
  "ja-WP's own footnote sizes it (エピソードの半分はアニメオリジナル) beside the first-time Koma-chan origin (ch 114-115)",'amount',other="ja-WP's own footnote sizes it")
G('e145',S,[27,28],'filler',[P('the whole episode, made for the anime','not_said')],
  "27 / 28 filler CONFIRMED (fandom N/A + Category:Filler; Bandai; ja-WP bold)",'sources',other='fandom N/A + Category:Filler; Bandai; ja-WP bold',ns=['what the episodes are made of'])
G('e151',S,[48,50,58],'canon',[P("each episode's own chapters (106-110, 110-113, 116-118)",'source',"48 / 50 / 58 CONFIRMED canon and given their own exact records (48 → 110 [106], 50 → 113 [110], 58 → 118 [116]",ch='106-110, 110-113, 116-118'),
  P('ch 110 split between 48 and 50','source',"the ch-110 split is one-source",ch='110')],
  "48 / 50 / 58 CONFIRMED canon",'confirmed_default',rules=['A18'])
G('e151',S,[46,47],'canon',[P("the episodes' own chapters (97-101, 102-105)",'source',"46 → END 101 [98], 47 → END 105 [102]",ch='98-101, 102-105'),
  P('the ch-115 Koma-origin flashback, relocated forward','source',"the ch-115 GRAFT (the Koma-origin flashback, pp 8-19)",ch='115 pp 8-19',mk='pages',mw='pp 8-19',first='also_elsewhere',elsewhere='ep 51',treat='changed')],
  "46 / 47 pinned canon (unchanged types) so the T6 assert reads them",'confirmed_default',rules=['A13','P8','A45','T6'])

S='beyblade-metal-fusion'
G('e58',S,[4,5,6,7,8,9,10,11,15,16,18,20,21,22,23,24,25,26,27,29,31,33,34,35,36,38,39,40,41,42,44,45],'filler',
  [P('the whole episode, adhering to no source','nothing',"all 32 AFL 'anime canon' rows adhere to no source",amount='all')],
  "the 原作 credit is a media-mix credit, no 監修 → no adoption",'standing',
  standing=[('other','documents parallel production with settings flowing anime → manga')],afl="AFL 'anime canon'",
  other="ja.wikipedia (概要 / 作中用語 / アニメオリジナルキャラクター, cited to Adachi's own blog)",rules=['R24'])
G('e58',S,[3],'filler',[P('Doji/Dark Wolf/Kenta content','nothing',"Doji/Dark Wolf/Kenta content absent from ch 1-3"),
  P("the Blader's Spirit line",'not_said',"the Blader's Spirit line is a rehash",mk='scenes',mw="the Blader's Spirit line",amount='moment',treat='retold')],
  "Ep 3 repair mixed → filler (Doji/Dark Wolf/Kenta content absent from ch 1-3; the Blader's Spirit line is a rehash)",'adapts')
write()
