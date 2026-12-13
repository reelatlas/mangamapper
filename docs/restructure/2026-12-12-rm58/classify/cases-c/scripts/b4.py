exec(open('/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/lib.py').read())
G('e74','fullmetal-alchemist-brotherhood',[1],'filler',[P('the Isaac McDougal prologue','nothing',"the Isaac McDougal prologue is anime-original",amount='all')],
  "commissioned, not declared (the kinnikuman discriminator) → filler + divergence, no adoption",'standing',
  standing=[('author',"Isaac's design came from Arakawa's rough illustration and she attended script meetings")],other="ja-WP: faithful 'except episode 1'")
G('e11','kenichi-the-mightiest-disciple',[51],'mixed',[P('an author-original scenario on canon continuity','other',"Ep 51 (OAD 1) is an author-original scenario (ja-WP 原作者オリジナルの書き下ろし) on canon continuity."),
  P('elements of chs 144-145','source',"144, 145 (elements only; bulk of 145 in ep 53)",ch='144, 145',mk='other',mw='elements only',first='also_elsewhere',elsewhere='ep 53')],
  "Ep 51 (OAD 1) is an author-original scenario (ja-WP 原作者オリジナルの書き下ろし) on canon continuity.",'standing',
  standing=[('author','an author-original scenario (ja-WP 原作者オリジナルの書き下ろし)')],other='ja-WP 原作者オリジナルの書き下ろし',
  fits=False,unseen="A scenario the source's author wrote for the anime that is not in the published source: neither 'source' nor 'nothing', and the reason gives no share for the chapter elements. A description needs an 'author-written, unpublished' value for adapts.")
G('e8','miss-kobayashis-dragon-maid',[19,20,21,23],'mixed',[P('one anime-original segment','nothing',"one segment per episode is anime-original",mk='scenes',mw='one segment per episode',amount='part'),
  P("the episodes' adapted chapters",'source',"rearranged",ch='41-63',treat='changed')],
  "Eps 19-21/23: one segment per episode is anime-original",'amount',other='fandom + Rory Muses per-episode reviews',ns=['how much the adapted segments are'])
S='naruto-shippuden'
G('e9',S,[452,453,454,456,457],'canon',[P('the Itachi Shinden novel','other_work',"Eps 452-454/456-457 adapt the Itachi Shinden NOVEL — zero manga pages",work='Itachi Shinden (licensed novel)',mk='pages',mw='zero manga pages',amount='all')],
  "T4.3 (T26/T27, 2026-08-26): anime-only-canon → canon",'standing',standing=[('publisher','A licensed canon side story')],
  afg='AFG',other='Narutopedia + AFG + Wikipedia S20',rules=['T9','T4.3','T26','T27'])
G('e66',S,[28],'filler',[P("the start/end of Team Guy's clone fights",'source',"only the start/end of Team Guy's clone fights are in the manga (ch 275-276 seam fragments)",ch='275-276',mk='scenes',mw='seam fragments',amount='moment'),
  P('the four finishing techniques, anime-only','nothing',"all four finishing techniques debut anime-only")],
  "only the start/end of Team Guy's clone fights are in the manga (ch 275-276 seam fragments); all four finishing techniques debut anime-only; AFG N/A → filler + partial (T28)",'amount',afg='AFG N/A',rules=['T28'])
G('e88',S,[388],'mixed',[P("ch 656's opening third",'source',"ch 656's opening third adapted nowhere else — a sole, load-bearing canon share",ch='656 (opening third)',mk='runtime',mw="AFG 'Mixed' 2:05-5:18 / 20:42-21:05",amount='part',first='only_here',treat='as_written'),
  P('the newly animated Gaara retrospective','earlier_episode',"its ~15-minute Gaara retrospective is NEWLY ANIMATED (not recycled footage",ch='129-131',mk='runtime',mw='~15-minute',amount='most',first='also_elsewhere',elsewhere='Part I (the 2002 series)',treat='retold'),
  P('scenes the manga never drew and a studio framing beat','nothing',"carries scenes the manga never drew (the Temari/Kankurō childhood dinner) plus a studio framing beat",mk='scenes')],
  "a newly animated sequence of significant length is anime production that shapes the episode, and with scenes the source lacks it is original material however familiar its subject — it weighs toward filler; with a real canon share in the same episode → MIXED",'treatment',
  sw='yes',swq='a sole, load-bearing canon share',afg="AFG 'Mixed' 2:05-5:18 / 20:42-21:05",other="Narutopedia chapters=656 + the arc page; ja-WP unbolded under the 全編アニメオリジナル legend",rules=['R24'])
G('e112',S,[179],'mixed',[P("ch 450's closing pages, the daimyo's council",'source',"the pages animated at 0:00-4:05 are ch 450's closing pages",ch='450 (closing pages)',mk='runtime',mw='0:00-4:05',amount='part',first='only_here'),
  P('the rest of the episode','not_said','Stored filler (AFL)')],
  "T28 sole-adaptation exception, both halves stated explicitly",'first_time',sw='yes',swq="the appointment of the Sixth Hokage is a reveal the entire following arc is built on and the political close of Pain's Assault",
  sd='later_story_needs_it',sq='a reveal the entire following arc is built on',afl='Stored filler (AFL)',afg='the next canon episode 197 starts at ch 451 on both AFG and Narutopedia',rules=['T28','R24'],
  ns=['the stored reason is cut off mid-word ("if this row sta")'])
G('e120',S,[180],'filler',[P("ch 451's opening pages",'source',"451 (opening pages: Konoha's reconstruction and the Tazuna/Inari reunion)",ch='451 (opening pages)',mk='pages',mw='opening pages')],
  "CONFIRMED AS STORED by chapter accounting on two independent sources",'confirmed_default',afg="animefillerguide's opposite claim on these rows was a viewing-guide class or a reading-position plateau",rules=['R24'],ns=['what the rest of ep 180 is'])
C='e130'
def N(eps,ruled,parts,dec,decider='confirmed_default',**kw): G(C,S,eps,ruled,parts,dec,decider,rules=kw.pop('rules',['T6']),**kw)
N([71],'filler',[P("ch 312's closing page",'source',"312 (closing page: Hidan and Kakuzu track Yugito Nii down in Kumogakure",ch='312',mk='pages',mw='closing page',amount='moment'),
  P('the Asuma/Shikamaru shōgi scene from ch 316','source',"316 (the Asuma/Shikamaru shōgi scene",ch='316',mk='scenes',amount='moment',treat='changed')],"71 confirmed as stored (filler)")
N([72],'canon',[P('chs 312-314, a re-cover pass','source',"312-314 (re-cover pass",ch='312-314',treat='changed'),
  P('the Sai material, first animated in ep 54, retold','earlier_episode',"first animated in ep 54 and re-told here",ch='312',first='also_elsewhere',elsewhere='ep 54',treat='retold')],"72 confirmed as stored (canon)")
N([112],'mixed',[P("chs 317-318's Akatsuki thread",'source',"the sole first-time adaptation of chs 317-318's Akatsuki thread, ~5.5 min, the arc close",ch='317-318',mk='runtime',mw='~5.5 min',amount='part',first='only_here',treat='changed')],
  "112 → mixed (the sole first-time adaptation of chs 317-318's Akatsuki thread, ~5.5 min, the arc close",'first_time',sw='yes',swq='the arc close',rules=['A8','C5'],ns=['what the rest of ep 112 is'])
N([176],'filler',[P("ch 450's Akatsuki/Kumo thread",'source',"450 (Akatsuki/Kumo thread",ch='450',mk='scenes')],"176 confirmed as stored (filler)")
N([178],'filler',[P("ch 449-450 closing bookend",'source',"449, 450 (closing bookend",ch='449, 450',mk='scenes',mw='closing bookend',amount='moment')],"178 confirmed as stored (filler)")
N([181],'filler',[P("ch 451's Naruto/Tazuna/Inari thread",'source',"451 (Naruto/Tazuna/Inari thread",ch='451',mk='scenes')],"181 confirmed as stored (filler)")
N([417],'mixed',[P("ch 666's closing third",'source',"the sole adaptation of ch 666's closing third",ch='666 (closing third)',mk='other',mw='closing third',amount='part',first='only_here')],
  "417 → mixed (the sole adaptation of ch 666's closing third)",'first_time',ns=['what the rest of ep 417 is'])
N([429],'filler',[P('a ch-678 graft','source','graft',ch='678',mk='scenes')],"429 confirmed as stored (filler)")
for e in (460,461):
  N([e],'filler',[P("Black Zetsu's ch-681 narration frame",'source',"the only source-tied material is Black Zetsu's ch-681 narration frame, a duplicate of pages eps 459 / 462 carry",ch='681',mk='scenes',mw='narration frame',amount='moment',first='also_elsewhere',elsewhere='eps 459, 462')],
    f"{e} → filler (T28 sliver clause: the only source-tied material is Black Zetsu's ch-681 narration frame, a duplicate of pages eps 459 / 462 carry",'first_time',rules=['T28','A1'])
N([469],'filler',[P('the Sukea caper','nothing',"469 → filler (the Sukea caper, no source names a chapter)",amount='all')],"469 → filler (the Sukea caper, no source names a chapter)",'adapts')
C='e137'
N([113],'canon',[P('the Part-I recap','earlier_episode',"the Part-I recap is material the 2002 series already animated — weightless",first='also_elsewhere',elsewhere='the 2002 series',treat='retold',plot='no'),
  P('chs 343-344','source','the remainder is chs 343-344',ch='343-344',mk='other',mw='the remainder')],
  "113 → canon under the RECAP CLAUSE (the Part-I recap is material the 2002 series already animated — weightless; the remainder is chs 343-344)",'treatment',sw='no',swq='weightless')
N([114,116,117],'canon',[P("each episode's chapters (344-350)",'source',"344 [343] / 346 [345] / 347 [346] / 348 [348] / 350 [349]",ch='344-350'),
  P("a two-page flashback lead (114)",'source',"114's START 345 by A10 (a two-page flashback lead)",ch='344 pp 16-17',mk='pages',mw='a two-page flashback lead',amount='moment')],
  "114 / 116 / 117 canon confirmed",rules=['A10','A47','A18','T6'])
N([115],'mixed',[P('the anime-only Tenzen Daikoku plot','nothing',"about two thirds the anime-only Tenzen Daikoku plot",mk='plot',mw='about two thirds',amount='most',plot='yes'),
  P("chs 346-347's Sasuke/Suigetsu thread",'source',"beside chs 346-347's Sasuke/Suigetsu thread",ch='346-347',mk='scenes',amount='part')],
  "115 mixed confirmed (about two thirds the anime-only Tenzen Daikoku plot beside chs 346-347's Sasuke/Suigetsu thread)")
C='e141'
LIC="a canon / mixed row whose only source tie is a licensed prose novel (side_source, no adopted{basis}, no weight-bearing tie) is FILLER + side_source"
for eps,q,work in (([452,453,454,456,457],"452-454 / 456-457 the Itachi Shinden novel (Yano; Kishimoto illustrated",'Itachi Shinden'),
                   (list(range(484,489)),'484-488 Sasuke Shinden','Sasuke Shinden'),(list(range(489,494)),'489-493 Shikamaru Hiden','Shikamaru Hiden'),
                   (list(range(494,501)),'494-500 Konoha Hiden','Konoha Hiden')):
  st=[('other','a licence is not adoption')]
  if work=='Itachi Shinden': st.append(('author',"an illustrator's name is the Kodachi blanket-credit shape T26 rejects, not an act"))
  N(eps,'filler',[P(f'the licensed novel {work}','other_work',q,work=work+' (licensed prose novel)',amount='all')],LIC,'standing',standing=st,
    afl='keeps the loose AFL / AFG buckets from re-listing the rows',afg='keeps the loose AFL / AFG buckets from re-listing the rows',rules=['T26','T14','R24'])
write()
