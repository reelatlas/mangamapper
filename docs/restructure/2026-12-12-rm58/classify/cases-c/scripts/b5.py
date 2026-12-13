exec(open('/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/lib.py').read())
G('e67','noragami',[11,12],'filler',[P("the studio's Rabo finale",'nothing',"the S1 Rabo finale is the studio's arc, written to Adachitoka's brief 原作の未来を奪わない形で",amount='all',plot='yes')],
  "character canon, not story adoption → filler + divergence",'standing',
  standing=[('studio',"the S1 Rabo finale is the studio's arc"),('author',"Adachitoka gave 原案 for the CHARACTER only"),('author','Rabo entered the manga in 2021 as a prequel gaiden')],
  other='official site 2014-02-06 via ja-WP')
S='outlaw-star'
OWN="With the anime as its own source every story episode is canon"
UNSEEN="The series is a studio original: the episode is itself the source, so it adapts nothing and is not 'made for the anime' against a source either. A description needs a value for 'this episode is the source'."
G('e61',S,[13,14,16,18,19,20],'canon',[P('the story episode, itself the source','other',"With the anime as its own source every story episode is canon",amount='all',plot='yes')],
  OWN,'other',standing=[('studio',"Sunrise's official page credits 原作 矢立肇・伊東岳彦 on the anime"),('author',"ep 19 = Ito's own screenplay")],
  afl="AFL's plain 'Filler' rows 13/14/16/18/19/20",other="none are recaps — Sunrise's episode list",rules=['A40','G3','R24'],fits=False,unseen=UNSEEN)
G('e61',S,[1,2],'canon',[P('the story episode, itself the source','other',OWN,amount='all'),
  P('the overlap with manga vol 1, a sibling telling','other_work',"Eps 1-2's overlap with manga vol 1 is a divergence annotation, not a mapping.",work='Outlaw Star manga (a sibling telling)',ch='vol 1 (ch 1-4)')],
  "Eps 1-2's overlap with manga vol 1 is a divergence annotation, not a mapping.",'other',standing=[('studio',"Sunrise's official page credits 原作 矢立肇・伊東岳彦 on the anime")],
  rules=['A40','G3'],fits=False,unseen=UNSEEN)
G('e61',S,[3,4,5,6,7,8,9,10,11,12,15,17,21,22,23,24,25,26],'canon',[P('the story episode, itself the source','other',OWN,amount='all')],
  OWN,'other',standing=[('studio',"Sunrise's official page credits 原作 矢立肇・伊東岳彦 on the anime")],rules=['A40','G3'],fits=False,unseen=UNSEEN)
S='ranking-of-kings-the-treasure-chest-of-courage'
G('e84',S,[3,5],'filler',[P('original segments','nothing',"ep 3 (both segments original; ドドン) and ep 5 (all three segments original",mk='scenes',mw='both segments original ... all three segments original',amount='all')],
  "are wholly anime-original → filler (T28, two sources)",'adapts',afl='no AFL page',other="dic.pixiv.net's segment-by-segment article in full and ja-WP's アニメオリジナルのキャラクター list",rules=['T28','A44'])
G('e84',S,[1,7,8],'mixed',[P('a tankōbon bonus chapter as one segment','source',"a confirmed tankōbon 描き下ろし bonus chapter (1B vol 8 / 7A vol 3 / 8A vol 10",ch='vol 8 / vol 3 / vol 10 bonus chapters',mk='scenes',mw='1B vol 8 / 7A vol 3 / 8A vol 10',amount='part'),
  P('an original segment','nothing',"with an original segment (1A, 7B チャンピオン, 8B)",mk='scenes',mw='1A, 7B チャンピオン, 8B',amount='part')],
  "→ mixed (T27: source and non-source in one episode)",'adapts',afl='no AFL page',other='pixiv volume numbers + MangaDex placement + es-la titles',rules=['T27','A44'])
G('e79','ranma-1-2',[130],'mixed',[P('the Miyakoji-school kidnapping plot','nothing',"ep 130 is an anime-original Miyakoji-school kidnapping plot",plot='yes'),
  P("ch 58's closing pages, first-time",'source',"ch 58's CLOSING pages (the real Satsuki's reveal, the honeymoon letter and photo, the horse at the Tendo Dojo) — is FIRST-TIME coverage",ch='58 (closing pages)',mk='pages',mw="ch 58's CLOSING pages",amount='moment',first='only_here',treat='as_written')],
  "New pages airing first-time are real → MIXED",'first_time',afl='AFL mixed',afg="AFG row 124 '58' un-struck",other="ja-WP attaches no アニメオリジナル footnote to 第112話",rules=['T28','A44','R24'],
  ns=["a first-time sliver inside an original plot: amount says sliver while first_time decides"])
G('e12','rave-master',[41],'mixed',[P('ch 74: Let joins / Silver Knights','source',"its core IS ch 74 (Let joins / Silver Knights)",ch='74',mk='other',mw='its core',amount='most',plot='yes'),
  P('an original frame','nothing','in an original frame',mk='other',mw='frame')],
  "chapter overlap in an original frame = mixed",'adapts',other='filler sites say filler')
S='sgt-frog'
G('e68',S,[180],'filler',[P('a segment with no ● in the index','not_said',"gives no ● to either row")],
  "ja-WP's アニメエピソード一覧 ● index (原作に沿った内容, segment grain, matched stored typing 10/10 on neighbours) gives no ● to either row",'sources',
  other="ja-WP's アニメエピソード一覧 ● index (原作に沿った内容, segment grain, matched stored typing 10/10 on neighbours) gives no ● to either row",ns=['what the episode is made of'])
G('e68',S,[357],'filler',[P("the anime's originally-planned finale",'nothing',"357 is the anime's originally-planned finale (studio ending, no adoption)",amount='all')],
  "357 is the anime's originally-planned finale (studio ending, no adoption) → filler.",'standing',standing=[('studio','studio ending, no adoption')],
  other="ja-WP's アニメエピソード一覧 ● index (原作に沿った内容, segment grain, matched stored typing 10/10 on neighbours) gives no ● to either row")
G('e77','sword-art-online',[50],'canon',[P('the Ordinal Scale movie, written by the author','other',"Kawahara wrote story + screenplay",amount='all',plot='yes')],
  "→ canon + adopted{author} by AUTHORSHIP (not side_source — it adapts no book",'standing',
  standing=[('author','Kawahara wrote story + screenplay'),('author','two OS-continuity prose stories (Hopeful Chant, Cordial Chords)')],
  afl='AFL #50',other="official site 脚本 川原礫・伊藤智彦; ja-WP 川原書き下ろしの完全オリジナル作",rules=['R24','N7'],fits=False,
  unseen="A movie the source's author wrote that adapts no book: its type rests on who wrote it, not what it adapts. A description needs an 'author-written for the screen' value for adapts.")
S='the-beginning-after-the-end'
G('e23',S,[24],'filler',[P('the anime-original finale','nothing',"the finale is ≈ ¾ anime-original (Shiun, the church duel, the city rampage",mk='other',mw='≈ ¾ anime-original',amount='most'),
  P("a half-sentence coda of ch 86's opening ceremony",'source',"a half-sentence coda of the Xyrus opening ceremony (ch 86)",ch='86',mk='scenes',mw='a half-sentence coda',amount='moment'),
  P('a restaged reunion','source',"~30 s of a restaged reunion",mk='runtime',mw='~30 s',amount='moment',treat='changed')],
  "T28's 'restaged closing scene / transplanted single beat' branch → filler + graft {86}",'amount',afg='AFG types it Filler',other='no source-side synopsis carries them, Shiun has no wiki page',rules=['T28','A1'])
G('e28',S,[13,14,15,16,21],'filler',[P("the 'adventuring' arc the webcomic lacks",'nothing',"the 'adventuring' arc the webcomic lacks",plot='yes'),
  P('loose ties to chs 57, 58, 74-75','source',"loose_parallel {57} on 13-16, {58} on 16, {74-75} on 21; rows 14/15 carry none",ch='57, 58, 74-75',treat='echoes',plot='no')],
  "no story-carrying source share → filler with the ties",'carries_plot',sd='contradicts_later_story',sq="the source's own account of Tessia's two years has her at Xyrus, no adventuring",
  afg='AFG filler',other="the official site's per-episode synopses; the JP scene-level recap; ≥ 4 sources each",rules=['R24'],ns=['the reason says rows 14/15 carry no tie; both are stored with loose_parallel{57}'])
S='the-promised-neverland'
G('e41',S,[23],'mixed',[P('chs 172-178 with ruled substitutions','source',"Ep 23 adapts chs 172-178 beat-for-beat with ruled substitutions (Isabella lives, Emma keeps memories)",ch='172-178',mk='other',mw='beat-for-beat',amount='all',treat='contradicts')],
  "Ep 23 adapts chs 172-178 beat-for-beat with ruled substitutions (Isabella lives, Emma keeps memories) → mixed.",'treatment',
  fits=False,unseen="The whole episode adapts the source, but with changed outcomes: it is mixed for what it changes, not for any share it adds. A description needs the outcome changes as their own measured part (how much of the episode the substitutions are).")
C='e132'; SEAM="a page-verified source share beside a story-carrying original act is MIXED"
G(C,S,[20],'filler',[P('a newly animated Lambda flashback, first act','nothing',"The episode's first act is a newly animated Lambda 7214 flashback",mk='plot',mw="The episode's first act",amount='part',treat='other'),
  P("ch 154's reveal",'source',"weight: SLIVER -- because it is one reveal inside an otherwise original episode",ch='154',mk='scenes',mw='one reveal',amount='moment'),
  P('the shape of chs 151-152','source',"weight: SLIVER -- because only the SHAPE survives",ch='151, 152',treat='echoes')],
  "20 → filler confirmed",'confirmed_default',rules=['T6','R24'])
G(C,S,[21],'mixed',[P("ch 153, the episode's spine",'source',"Ch 153 'Coward' is the episode's spine and its weight is SIGNIFICANT",ch='153, 154 (opening)',mk='other',mw="the episode's spine",plot='yes'),
  P('the anime-original share (Vylk, the pen cap cure)','nothing',"The episode's anime-original share, named so the mixed typing is auditable",plot='yes',treat='contradicts'),
  P("ch 165's Ratri conversation pulled forward",'source',"weight: SLIVER -- because it is one conversation pulled forward, not the chapter",ch='165',mk='scenes',mw='one conversation',amount='moment',treat='changed')],
  SEAM,'carries_plot',sw='yes',swq="it is the Imperial Capital arc's resolution",rules=['T6','R24'],ns=['the seam clause calls the original act story-carrying; the anchor note calls ch 153 the spine'])
G(C,S,[22],'mixed',[P('chs 166-170, compressed','source',"five chapters are compressed into the episode's whole spine",ch='166-170',mk='chapters',mw="the five chapters ARE the episode's plot from end to end",amount='most',treat='changed',plot='yes'),
  P('ch 165, not adapted; the anime simply shows the fact','nothing',"Ch 165 is NOT adapted.",ch='165',treat='contradicts')],
  SEAM,'carries_plot',sw='yes',swq='weight: SIGNIFICANT',rules=['T6','R24'],ns=['the original act the seam clause names is not described for ep 22'])
write()
