exec(open('/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/lib.py').read())
G('e73','durarara',[25],'filler',[P('the S1 OVA, no matching short story','nothing',"'adapted from' empty where every TV row is filled; no matching Narita short story",amount='all'),
  P('vol-4 characters debuted early','chain',"pre-debuts vol-4 characters",ch='vol 4',mk='scenes',treat='changed')],
  "'adapted from' empty where every TV row is filled; no matching Narita short story; pre-debuts vol-4 characters → filler + loose_parallel (medium)",'adapts',
  ns=['how the episode parallels the source loosely'])
S='erased'
G('e85',S,[11],'mixed',[P('ch 33-35, abridged','source',"ep 11 adapts ch 33-35 (abridged)",ch='33-35',treat='changed'),
  P('the original half','nothing',"AND carries an original half",mk='runtime',mw='an original half',amount='part',treat='contradicts')],
  "ep 11 adapts ch 33-35 (abridged) AND carries an original half → mixed (T28)",'amount',
  sd='contradicts_later_story',sq="the manga keeps him away until ch 37",other='the official synopsis',rules=['T28','R24','C1'])
G('e85',S,[12],'mixed',[P("the studio's ending, the hospital-rooftop confrontation",'nothing',"Ep 12 「宝物」 is the studio's ending (the hospital-rooftop confrontation is anime-invented start to finish",treat='contradicts',plot='yes'),
  P("ch 44's arc close as the closing scene",'source',"its closing scene is ch 44's arc close",ch='44',mk='scenes',mw='its closing scene',amount='moment',first='only_here',treat='as_written')],
  "a fragment flips to mixed when it is the SOLE adaptation of a major plot point — an arc close is the rule's own example",'first_time',
  sw='yes',swq="its closing scene is ch 44's arc close",standing=[('author',"both realize the author's conveyed ending")],
  sd='contradicts_later_story',sq="the manga's climax is the camping trap and the burning bridge, ch 40-43",rules=['T28','A44','A4','A47'],
  ns=['the source chapter ch 44 went on sale after the episode was produced'])
S='eyeshield-21'
G('e2',S,[55,56],'canon',[P("the episodes' own chapters (113, 114)",'source',"55 / 56 CONFIRMED canon on the pages",ch='112-114')],
  "55 / 56 CONFIRMED canon on the pages (a confirmed default is a pin",'confirmed_default',afl='AFL has no page for this series',rules=['R24'])
G('e2',S,[57],'mixed',[P("the closing act: Sena's staged 1-on-1 with Kakei",'nothing',"its closing act (Sena's staged 1-on-1 with Kakei, the Devil Bat Ghost, Hiruma recording) is a full act with its own arc, the episode's climax, half of en-WP's summary, and NEW plot",mk='plot',mw="a full act with its own arc, the episode's climax, half of en-WP's summary",amount='part',plot='yes'),
  P('chs 111-112','source',"the anchor 112 [111] stands",ch='111-112')],
  "the verdict delivered canon under T28's faithfulness clause and flagged the fork; Sean weighed it mixed",'carries_plot',
  sd='contradicts_later_story',sq="the source answers the challenge in the match (ch 122 / ep 60) with the opposite outcome",rules=['T28'],ns=['no sizing instrument exists'])
AFG21="The import took AFG titles but never mapped its filler flag, so every row defaulted canon"
WP21="double-sourced via ja-WP's 備考 column"
def F21(eps,what,q,dec,ruled='filler',parts=None,**kw):
    G('e21',S,eps,ruled,parts or [P(what,'nothing',q,amount='all')],dec,kw.pop('decider','adapts'),afg=AFG21,other=WP21,**kw)
F21([45,46],'the exhibition game','45/46 exhibition','45/46 exhibition')
F21([89,90,91,92,93,94,95],'the Cream Puff Cup','89-95 Cream Puff Cup','89-95 Cream Puff Cup')
F21([96],'a recap',None,'96 recap',parts=[P('a recap episode','earlier_episode','96 recap',amount='all',treat='not_said')],decider='treatment')
F21([97,98,99,100,102,103,104,105],'the Death Game arc','97-105 Death Game (101 EXCLUDED — canon island chs 168-169)','97-105 Death Game')
F21([108],'a whodunnit','108 whodunnit','108 whodunnit')
F21([51],'the fake-Eyeshield story','51 fake-Eyeshield','51 fake-Eyeshield')
F21([109,110],'an original story; the relocation hypothesis refuted','109/110 (relocation hypothesis REFUTED on content)','109/110 (relocation hypothesis REFUTED on content)')
F21([39],None,None,'39 recap + canon scene',ruled='mixed',decider='adapts',parts=[P('a recap','earlier_episode','39 recap + canon scene',treat='not_said'),P('a canon scene','source','39 recap + canon scene',mk='scenes',mw='canon scene',amount='moment')])
F21([66],None,None,'66 ch-133 tag',ruled='mixed',decider='adapts',parts=[P('a ch-133 tag','source','66 ch-133 tag',ch='133',mk='scenes',mw='tag',amount='moment')],ns=['what the rest of ep 66 is'])
F21([88],None,None,'(wiki states mixed outright)',ruled='mixed',decider='sources',parts=[P('ch-100 4-koma intervals','source','88 ch-100 4-koma intervals in original framing',ch='100',mk='scenes',mw='intervals',treat='changed'),P('original framing','nothing','in original framing')])
F21([74],None,None,'74 ch-150 content in a flagged-original episode',ruled='mixed',decider='adapts',parts=[P('ch-150 content','source','74 ch-150 content',ch='150'),P('a flagged-original episode','nothing','in a flagged-original episode')])
TRI="ja-WP 各話リスト 備考 prints アニメオリジナルストーリー (verbatim, the 27/28 rowspan), eyeshield21.fandom Category:Anime-Original Episodes (via the API), AFG '* Filler' with an N/A chapter cell"
G('e22',S,[22,27],'filler',[P('anime-original episodes','nothing',"eps 22, 27, 28 are anime-original on three independent sources",amount='all')],
  "eps 22, 27, 28 are anime-original on three independent sources",'sources',afl='AFL is silent',afg="AFG '* Filler' with an N/A chapter cell",other=TRI,rules=['R24'])
G('e22',S,[28],'filler',[P('anime-original episode','nothing',"eps 22, 27, 28 are anime-original on three independent sources",amount='most'),
  P("Doburoku's debut, a ch-72 fragment",'source',"Ep 28's Doburoku debut is a ch-72 fragment tie (graft, T28)",ch='72',mk='scenes',mw='fragment',amount='moment')],
  "Ep 28's Doburoku debut is a ch-72 fragment tie (graft, T28), not mixed.",'amount',afl='AFL is silent',afg="AFG '* Filler' with an N/A chapter cell",other=TRI,rules=['T28'])
G('e22',S,[15,16],'filler',[P('anime-original story','nothing',"ja-WP row 15 `rowspan=2` アニメオリジナルストーリー covers 16",amount='all'),
  P('ch 34, wrongly anchored here','source',"ch 34 page-checked is ep 17's material",ch='34',first='also_elsewhere',elsewhere='ep 17')],
  "ja-WP row 15 `rowspan=2` アニメオリジナルストーリー covers 16; the fandom lists both",'sources',afg='the afg anchor 15 → 34 was a chart artefact',other="ja-WP row 15 `rowspan=2` アニメオリジナルストーリー covers 16; the fandom lists both",rules=['A1'])
G('e96',S,[39],'filler',[P('the clip-show review','earlier_episode',"the clip-show review (weightless, recap clause)",treat='reshown',plot='no'),
  P('the TV-interview chase','nothing',"a wholly anime-original TV-interview chase"),
  P('two pages of ch 89 as background','source',"the source share is two pages of ch 89 carried as background, weight SLIVER",ch='89',mk='pages',mw='two pages of ch 89 carried as background, weight SLIVER',amount='moment',first='also_elsewhere',elsewhere='ep 38')],
  "Sole-adaptation exception fails on its second half (not a major plot point).",'source_weight',sw='no',swq='not a major plot point',rules=['T28','A1','T6'],
  ns=['the stored reason is cut off mid-sentence ("left the typing to h")'])
G('e97',S,[66],'filler',[P('a plot with no manga counterpart','nothing',"describe a plot with no manga counterpart end to end",amount='all'),
  P("a framing line echoing vol 15's kicker turn",'source',"The single tie is a framing line echoing vol 15's kicker turn, weight SLIVER",ch='132-133',mk='scenes',mw='a framing line',amount='moment',first='also_elsewhere',elsewhere='ep 76',treat='echoes')],
  "the chapters it names are adapted properly at ep 76 - the sole-adaptation exception fails on its first half",'first_time',
  afg="AFG '* Filler', chapter cell N/A",other="ja-WP 備考 アニメオリジナルストーリー; eyeshield21.fandom Category:Anime-Original Episodes",rules=['T28','A1','T6'])
G('e148',S,[53],'filler',[P('the anime-original game','nothing',"the episode is anime-original (Sena sabotaged, Hiruma abducted, Ishimaru at QB, a 14-0 Scorpions lead",amount='all',treat='contradicts'),
  P("Kanagushi's habit-reading, staged from ch 109",'source',"Kanagushi's habit-reading staged in 53",ch='109',mk='scenes',first='also_elsewhere',elsewhere='ep 54',treat='changed')],
  "the strongest mixed case (Kanagushi's habit-reading staged in 53) fails the sole-adaptation exception — it is re-staged in 54 against Hiruma's offense",'first_time',
  sd='contradicts_later_story',sq="'14-42 anime / 0-42 manga'",other="the fandom's 2008-09 pages",rules=['T28'])
G('e148',S,[52,54],'canon',[P('ch 110 (52), ch 109 (54)','source',"52 / 54 CONFIRMED (52's END 110 = ch 110 p21's closing spread; 54's START 109)",ch='109, 110')],
  "52 / 54 CONFIRMED",'confirmed_default',ns=["ep 54's END 111 refuted and queued"])
S='fist-of-the-north-star'
G('e24',S,[5],'filler',[P("the castle and Joker's fire trap",'nothing',"ep 5 is an anime-invented castle and Joker's fire trap",plot='yes'),
  P('the Shin-betrayal backstory, as flashback','source',"with the Shin-betrayal backstory delivered only as flashback",ch='8',mk='scenes',mw='only as flashback',treat='changed')],
  "T28's fragment branch: filler + graft {8}",'amount',afl="AFL 'Mixed'",afg='AFG unmarked',other="Toei's own synopsis; ja-WP's anime-original marker; the fandom King-arc page",rules=['T28','A44'])
G('e37',S,[61,78,83],'filler',[P('zero canon: Bugal filler, a recap-block opener, filler','nothing',"61/78/83 zero canon (Bugal filler, recap-block opener, filler",mk='other',mw='zero canon',amount='all')],
  "61/78/83 zero canon",'adapts',afl='AFL dissents',other='hokuto.fandom + Finn Clark part-3/4 reviews',ns=['78 is a recap opener, which adapts earlier episodes, not nothing'])
G('e37',S,[58,75,84,86,91],'mixed',[P('canon chapters','source',"carry canon alongside original material",ch='80, 107, 110, 111, 115'),P('original material','nothing','alongside original material')],
  "58/75/84/86/91 carry canon alongside original material → mixed",'adapts',afl='AFL dissents',other='hokuto.fandom + Finn Clark part-3/4 reviews')
G('e81',S,[53],'filler',[P('a ch-78 fragment, duplicating coverage','source',"its ch-78 fragment DUPLICATES coverage",ch='78',mk='scenes',mw='fragment',amount='moment',first='also_elsewhere',elsewhere='ep 52, ep 54')],
  "its ch-78 fragment DUPLICATES coverage — ep 52's C1 straddle enters 78 and ep 54 partials 78-79 — so the T28 sole-adaptation exception does not apply",'first_time',rules=['T28','C1'],ns=['what the rest of ep 53 is'])
G('e81',S,[54],'mixed',[P('chs 78-79','source',"54 → mixed + partial{78-79} (a substantial share)",ch='78-79',mk='other',mw='a substantial share',amount='part')],
  "54 → mixed + partial{78-79} (a substantial share)",'amount',ns=['what the rest of ep 54 is'])
G('e81',S,[57],'mixed',[P('the clip show','earlier_episode',"'Clip show until Rei's death at the end'",treat='reshown'),
  P("ch 82's closing pages, Rei's death",'source',"the clip show's tail is the ONLY adaptation of ch 82's closing pages (Rei's death",ch='82 (closing pages)',mk='runtime',mw="the clip show's tail",amount='part',first='only_here')],
  "57 → MIXED under the sole-adaptation exception",'first_time',sw='yes',swq='load-bearing + sole',sd='skippable_said',sq='the skip advice lives in partial{82}',other="fandom Filler page: 'Clip show until Rei's death at the end'; hokutosite/RQ87 agree",rules=['T28'])
G('e86',S,[131],'mixed',[P('the original body','nothing',"everything but the Xie fight and Han's body reaching Hyoh is ほぼアニメオリジナル",mk='other',mw="everything but the Xie fight and Han's body reaching Hyoh",amount='most'),
  P("Hyoh's debut on ch 179",'source',"Hyoh's debut on ch 179 is sole + load-bearing",ch='179',mk='scenes',first='only_here')],
  "Hyoh's debut on ch 179 is sole + load-bearing — the anchor rides the mixed row",'first_time',sw='yes',swq='load-bearing',afl="AFL prints 'Manga Canon' on",other='hokutosite',rules=['R24'])
G('e86',S,[132],'filler',[P('the original episode','nothing',"'呪龍羅斬陣が登場する以外は全てアニメオリジナル'",mk='other',mw='以外は全てアニメオリジナル',amount='most'),
  P('ch 183 / 186 fragments','source',"the sole-adaptation exception fails — ep 135 adapts ch 183's guard scene",ch='183, 186',mk='scenes',amount='moment',first='also_elsewhere',elsewhere='ep 135')],
  "the sole-adaptation exception fails — ep 135 adapts ch 183's guard scene",'first_time',afl="AFL prints 'Manga Canon' on",
  other="RQ87 'does not happen in the manga', hokutosite '呪龍羅斬陣が登場する以外は全てアニメオリジナル', the fandom Filler page",rules=['A1'])
G('e86',S,[133],'mixed',[P("the Jūkei revelation, ch 179",'source',"the Jūkei revelation is ch 179's only adaptation, the arc's central reveal",ch='179',mk='scenes',first='only_here'),
  P('an otherwise original episode','nothing','inside an otherwise original episode',mk='plot',mw='an otherwise original episode',amount='most'),
  P('ch 180 partial, ch 181-182 graft','source',"rearranged + partial{180} + graft{181-182}",ch='180, 181-182',treat='changed')],
  "the Jūkei revelation is ch 179's only adaptation, the arc's central reveal, inside an otherwise original episode",'first_time',sw='yes',swq="the arc's central reveal",afl="AFL prints 'Manga Canon' on")
G('e86',S,[139,140],'mixed',[P('mostly anime-original plot','nothing',"hokutosite's ほぼアニメオリジナル lines, RQ87's invented-plot list",mk='other',mw='ほぼアニメオリジナル',amount='most'),
  P('chs 188 / 189-190','source',"Sayaka ch 189 only",ch='188, 189-190')],
  "hokutosite's ほぼアニメオリジナル lines, RQ87's invented-plot list, the character indexes: Sayaka ch 189 only, Cain/Coyote anime-only — the ruled eps 54 / 84-86 shape",'sources',
  afl="AFL prints 'Manga Canon' on",other="hokutosite's ほぼアニメオリジナル lines, RQ87's invented-plot list, the character indexes")
write()
