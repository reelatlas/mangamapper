exec(open('/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/lib.py').read())
S='bleach'
G('e6',S,[149],'mixed',[P('ch 247 p.16-end','source',"Ep 149 adapts ch 247 p.16-end in its closing minutes",ch='247 p.16-end',mk='runtime',mw='in its closing minutes',amount='part'),
  P('the rest of the episode, made for the anime','nothing',"inside an otherwise-filler episode",mk='plot',mw='an otherwise-filler episode',amount='most')],
  "Ep 149 adapts ch 247 p.16-end in its closing minutes inside an otherwise-filler episode",'adapts',afl='AFL dissents',afg="AFG 'Mixed'",other='fandom page-level')
G('e87',S,[190],'canon',[P('a clip-show recap of ch 178 onward','earlier_episode',"its only non-source share is a 15:08 clip-show RECAP of ch 178 onward",ch='178 onward',mk='runtime',mw='a 15:08 clip-show RECAP',amount='part',treat='reshown',plot='no'),
  P('ch 286 p.9-21 + 287','source',"the remainder is a full adaptation of ch 286 p.9-21 + 287",ch='286 p.9-21, 287',mk='other',mw='the remainder',amount='part',treat='as_written')],
  "the recap counts for nothing and the remainder is a full adaptation of ch 286 p.9-21 + 287 → canon + divergence",'treatment',
  afl="AFL's 'Mixed' (bleachfiller.com is the same list) is the only dissent",afg="AFG's own timestamp note",other='bleach.fandom Trivia',rules=['T28','R24'])
G('e87',S,[193],'canon',[P('ch 292-293','source',"a faithful adaptation of 292-293",ch='292-293',mk='other',mw='the main brunt is canon',amount='most',treat='as_written',plot='yes'),
  P('padding: extended banter and drawn-out exchanges','nothing',"the padding is extended banter and drawn-out exchanges",mk='other',mw='the filler parts are very insignificant',amount='other')],
  "the filler parts are very insignificant and the main brunt is canon",'amount',standing=[],
  afl="AFL's 'Mixed' (bleachfiller.com is the same list) is the only dissent",afg='AFG canon',other="TV Tokyo's 第193話 synopsis = ch 292-293; the fandom summary",rules=['T28','R24'])
G('e135',S,[109],'mixed',[P('the Bount epilogue and present-day frame','nothing',"The non-source share, roughly twelve of the fandom summary's twenty beats and the entire present-day frame",mk='plot',mw="roughly twelve of the fandom summary's twenty beats and the entire present-day frame",amount='most'),
  P('prologue chapters 0.side-A / 0.side-B','source',"both chapters are animated essentially in full, in their own order, and they carry the episode's thesis and its title",ch='0.side-A, 0.side-B',mk='chapters',mw='animated essentially in full',amount='part',treat='as_written',plot='yes')],
  "109 mixed",'confirmed_default',sw='yes',swq='weight: SIGNIFICANT',rules=['A44','T6'])
G('e135',S,[227],'canon',[P('prologue chapters 0.8, 0.side-A, 0.side-B','source',"the three chapters ARE the episode, end to end",ch='0.8, 0.side-A, 0.side-B',mk='chapters',mw='the three chapters ARE the episode, end to end',amount='most',first='only_here',plot='yes'),
  P('a Soul Society framing sequence','nothing',"The non-source share, small and connective",mk='other',mw='small and connective',amount='other',plot='no')],
  "227 canon confirmed",'confirmed_default',sw='yes',swq='weight: SIGNIFICANT',rules=['A44','T6','T28'],ns=['first_time holds for ch 0.8 only'])

S='cardcaptor-sakura-clear-card'
G('e51',S,[5],'filler',[P('the flower-viewing party with Gravitation','nothing',"flower-viewing party with Gravitation is anime-original",amount='all'),
  P('the hanami the manga only recalls in ch 9','source',"the manga only recalls the hanami (Akiho sang with Tomoyo) in ch 9",ch='9',treat='echoes')],
  "76 (anime-original)",'adapts',rules=['T4.3','T27'])
G('e51',S,[11],'mixed',[P('ch 16: Syaoran senses Kaito, Eriol suspects the society','source',"Syaoran senses Kaito's magic, Eriol suspects the English magician society (ch 16)",ch='16'),
  P('the Reversal capture','nothing',"Reversal capture is anime-original"),
  P('a background cameo in ch 39','source',"their ONLY manga appearance is a background cameo among the Clear Cards circling Sakura in CC ch 39",ch='39',mk='scenes',mw='a background cameo',amount='moment')],
  "82 (mixed)",'confirmed_default',sw='no',swq='not a capture or story debut')
G('e51',S,[12,13,14,15,16],'filler',[P('anime-original episodes','nothing',"83-87 (anime-original)",amount='all'),
  P("Mirage's debut, a wholly different story in ch 46 (ep 14)",'source',"a wholly different story from ep 14's zoo illusion, animated two years earlier",ch='46',treat='contradicts')],
  "anime-only-canon → filler (adheres to no source",'adapts',rules=['T4.3','T27'])

S='claymore'
G('e43',S,[24,25,26],'filler',[P('the anime-original ending','nothing',"fully anime-original ending",amount='all'),
  P('the opening of Scene 60 (ep 24)','source',"its opening (Rigaldo's corpse, Clare's plea to Helen, Deneve taking Undine's sword) is here",ch='60 (opening)',mk='scenes',mw='its opening',amount='part',treat='changed'),
  P("Jean's sacrifice from Scene 60, grafted (ep 26)",'source',"Scene 60's Jean-sacrifice beat is grafted out of sequence into the anime-original volcano finale",ch='60',mk='scenes',mw="Scene 60's Jean-sacrifice beat",amount='moment',treat='changed')],
  "anime-only-canon → filler (adheres to no source",'adapts',standing=[('studio','wrote its own conclusion')],
  sd='other',sq='Contrary to the later T11 (DSQ) class',other='research verdict (AFG + wheredoestheanimeleaveoff + sportskeeda)',rules=['T11','T4.3','T27','T28'],
  ns=['the reason says fully anime-original while two episodes carry Scene 60 material'])

G('e72','demon-slayer-kimetsu-no-yaiba',[27],'filler',[P("Rengoku's road to the train",'nothing',"'entirely anime-original… takes place during ch 53'",amount='all'),
  P('the station arrival, restaged from a new vantage','source',"an original-vantage restaging of the trio's arrival at the station",ch='54',mk='scenes',mw='its final scene',amount='moment',first='also_elsewhere',elsewhere='ep 28',treat='changed')],
  "'entirely anime-original… takes place during ch 53' (fandom; ja-WP) → filler + loose_parallel{53-54}",'adapts',other='fandom; ja-WP')

G('e36','detective-conan',[128,1000,1001],'mixed',[P('re-staged files already animated (13-16; 62-67)','earlier_episode',"Eps 128/1000/1001 are chapter re-runs — re-staged canon content, never position",ch='13-16; 62-67',amount='all',first='also_elsewhere',elsewhere='ep 13 (files 13-16), ep 11 (files 62-67)',treat='retold')],
  "Eps 128/1000/1001 are chapter re-runs — re-staged canon content, never position → mixed",'treatment',
  other="DCW marks it 'h.a.' (heavily altered), ja.WP marks it anime-original",rules=['T8'],ns=['what in the re-runs is new'])

G('e125','dragon-ball',[34],'mixed',[P('the studio storyline close, first ~8 minutes','nothing',"roughly the first eight minutes (everything before AFG's 7:55) close out the studio-made storyline of eps 30-33",mk='runtime',mw='roughly the first eight minutes',amount='part',plot='yes'),
  P('chs 55-56','source',"two complete chapters, twenty-eight manga pages, running from 7:55 to the end of the episode",ch='55, 56',mk='runtime',mw='running from 7:55 to the end of the episode',amount='part',treat='as_written')],
  "a page-verified source share beside a story-carrying original act is MIXED",'carries_plot',sw='yes',swq='weight: SIGNIFICANT',rules=['T6'])

S='dragon-ball-z'
G('e39',S,[100],'mixed',[P('ch 323 p.1-11 in altered form','source','Kanzenshuu ch 323 p.1-11 "Half Filler"',ch='323 p.1-11',mk='pages',mw='p.1-11',treat='changed'),
  P('the anime-original Gohan-vs-Frieza fight','nothing',"the anime-original Gohan-vs-Frieza fight that fills the episode's second half",mk='runtime',mw="fills the episode's second half",amount='part')],
  "3 sources vs AFL alone → mixed",'sources',afl='AFL alone',other='Kanzenshuu ch 323 p.1-11 "Half Filler" + the Dragon Universe manga field')
G('e110',S,[43],'mixed',[P("ch 246's last five pages",'source',"this row alone holds the chapter's last five pages of fourteen",ch='246 p.10-14',mk='pages',mw="the chapter's last five pages of fourteen",first='only_here',treat='as_written'),
  P('filler around the pages','nothing',"'Partial Filler (Sumisawa) | Chapter 246 (Page 10) | Half Filler (Sumisawa) | Chapter 246 (Pages 11-End)'",mk='other',mw='Half Filler')],
  "Flip to MIXED under T28's SOLE-ADAPTATION EXCEPTION, both halves stated explicitly.",'first_time',sw='yes',swq='The beat is a major plot point of the source',
  afl='Stored filler (AFL: Filler)',other="Kanzenshuu's ch-246 page",rules=['T28','R24'],ns=['the stored reason is cut off mid-word ("launches for Name")'])
G('e119',S,[39,40,42,125,274],'filler',[P('the anime-original bodies','nothing',"the episode's own plot (the Mirror Spaceship and its orphan crew) is wholly anime-original",plot='yes'),
  P('one-page or few-page cutaways, new (40, 42, 125)','source',"a single ~1m27s cutaway near the end of the episode",ch='246 p.5-8, 246 p.9, 336 p.14',mk='pages',mw='weight: SLIVER',amount='moment',first='only_here'),
  P("ch 506 p.8-9, shared with eps 273 / 275 (274)",'source',"weight: SLIVER, and a DUPLICATE at both edges",ch='506 p.8-9',mk='pages',mw='weight: SLIVER',amount='moment',first='also_elsewhere',elsewhere='eps 273, 275'),
  P("ch 246's opening interlude (39)",'source',"it is ch 246's opening interlude",ch='246 p.1-4',mk='pages',mw='weight: SLIVER',amount='moment',plot='no')],
  "CONFIRMED AS STORED by chapter accounting on two independent sources",'confirmed_default',
  afg="animefillerguide's opposite claim on these rows was a viewing-guide class or a reading-position plateau",rules=['R24','T6'])
G('e126',S,[17],'mixed',[P('ch 210 p.1-4, opening the episode','source',"weight: SIGNIFICANT — because it is a scene that carries the story forward",ch='210 p.1-4',mk='pages',mw='Pages 1-4',plot='yes'),
  P('the filler rest','nothing',"'Filler Episode - Written by Keiji Terui'")],
  "17 confirmed as stored (mixed)",'confirmed_default',sw='yes',swq='weight: SIGNIFICANT',rules=['T6'])
G('e126',S,[118],'mixed',[P('the original first ~18 minutes','nothing',"roughly the first eighteen minutes have no chapter behind them",mk='runtime',mw='roughly the first eighteen minutes',amount='most',plot='yes'),
  P("ch 329 p.11-End, the arc-opening reveal",'source',"because it is the source's own arc-opening reveal, adapted in order and first time",ch='329 p.11-End',mk='pages',mw='p.11-End = four pages',amount='part',first='only_here',treat='as_written')],
  "a page-verified source share beside a story-carrying original act is MIXED",'carries_plot',sw='yes',swq="it is the source's own arc-opening reveal",rules=['T6'])
G('e126',S,[174],'filler',[P("ch 394 p.7, the time-passing montage page",'source',"weight: SLIVER — ONE manga page",ch='394 p.7',mk='pages',mw='ONE manga page',amount='moment')],
  "174 confirmed as stored (filler)",'confirmed_default',rules=['T6'],ns=['what the rest of ep 174 is'])
write()
