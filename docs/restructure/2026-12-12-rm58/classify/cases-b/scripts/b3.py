CONF = 'confirmed_default'
G('e128', [62], [
  P("ch 197-198 (from the stored anchor note)", 'source', "inuyasha.fandom Episode 62 infobox 'chapter = Chapter 197-198'", ch='197-198', mk='chapters'),
  P("an altered closing scene: Tsubaki escapes with the jewel (from the stored note)", 'source', "it is an ALTERED OUTCOME of the source's own events, not an original plot, and it occupies the episode's closing scene only", ch='198 (closing pages)', mk='scenes', mw="weight: SLIVER — because it is an ALTERED OUTCOME of the source's own events, not an original plot, and it occupies the episode's closing scene only", am='moment', tr='contradicts'),
 ], "62 confirmed as stored (canon)", CONF, rules=['R24','T6'], afg="AFG's own chapter cell '197, 198'")
for n in (147, 148):
  G('e128', [n], [
    P("the special's rewritten backstory, with characters the manga does not contain (from the stored note)", 'nothing', f"{n} → filler (inuyasha.fandom 'chapter = (Anime Only)', ja-WP TVオリジナル)", tr='contradicts', cp='yes'),
    P("re-told beats of ch 1-2 and 65-71, already animated (from the stored note)", 'earlier_episode', "every source beat the special dramatises is a RE-TELLING of material already adapted, not first-time coverage", ch='1-2, 65-71', mk='scenes', mw='weight: SLIVER (weightless in the standing)', ft='also_elsewhere', ew='ep 1 and others', tr='retold'),
   ], f"{n} → filler (inuyasha.fandom 'chapter = (Anime Only)', ja-WP TVオリジナル)", 'sources', rules=['R24','T6'],
   other="inuyasha.fandom 'chapter = (Anime Only)', ja-WP TVオリジナル")
G('e113', [93], [
  P("ch 158 p.2-3 and p.14-16: Nanohana, Mr. 3's ship, the perfume shop, Vivi's destination, Luffy missing", 'source', "SEGMENT 1 (significant): ch 158 p.2-3 and p.14-16", ch='ch 158 p.2-3 and p.14-16', mk='plot', mw='roughly a third of the episode', am='part', ft='only_here', cp='yes'),
  P("the Dance Powder, Chopper's truck ride, early debuts of Koza and Matsuge", 'nothing', "SEGMENT 2 (anime-original): Luffy burning the Dance Powder and Kamonegi's explanation of it, Chopper's truck ride, and the early debuts of Koza and Matsuge (Matsuge debuts in ch 162 in the manga)"),
 ], "T28: source and non-source in one episode, with the source share substantial and story-carrying.", 'carries_plot', rules=['R24','T28'],
 sw='yes', swq='SEGMENT 1 (significant)', afl="AFL 'Filler' (wrong — it cannot see a bookended manga share)", afg='AFG plain-cano')
G('e114', [203], [
  P("ch 303 p.16-18: the gold divided, Nami's 80%, Luffy's next crewmates", 'source', "SEGMENT 1 (significant): ch 303 p.16-18, ~6m23s of the episode (AFG's own timestamps 13:35-19:58", ch='ch 303 p.16-18', mk='runtime', mw='~6m23s of the episode', am='part', ft='only_here', cp='yes'),
  P("the G-8 plot", 'nothing', "SEGMENT 2 (anime-original): the G-8 plot"),
 ], "by the clause's own definition that is significant, not a sliver", 'source_weight', rules=['R24','T28'],
 sw='yes', swq="it progresses the source's story (the Water 7 hinge), and this episode is its only adaptation anywhere in the run",
 afg="AFG's own timestamps 13:35-19:58")
G('e115', [51], [
  P("an invented cooking contest against the anime-original Carmen", 'nothing', "51: an invented cooking contest against the anime-original Carmen"),
  P("ch 98's tuna-stand panels", 'source', "the tie is ch 98's tuna-stand panels, a sliver duplicated properly in ep 52", ch='ch 98', mk='scenes', mw='a sliver', am='moment', ft='also_elsewhere', ew='ep 52'),
 ], "CONFIRMATIONS — stored type is right and AFL is right on all five", CONF, rules=['R24'],
 afl='AFL is right on all five', afg="AFG's '98' is the row-50/51 plateau", other='ja-WP bold; OPwiki Unbekannt')
G('e115', [55], [
  P("the Calm Belt exposition of ch 101, restaged with Apis", 'source', "55: the Calm Belt exposition of ch 101 restaged with Apis inside the Warship Island arc, the chapter's own story adapted in ep 61", ch='ch 101', mk='scenes', ft='also_elsewhere', ew='ep 61', tr='changed'),
  P("the Warship Island arc", 'nothing', "inside the Warship Island arc"),
 ], "CONFIRMATIONS — stored type is right and AFL is right on all five", CONF, rules=['R24'],
 afl='AFL filler', afg='only AFG types it Mixed', other='ja-WP bold')
G('e115', [214], [
  P("a Toei-invented Davy Back race", 'nothing', "214: a Toei-invented Davy Back race"),
  P("a two-page tie that cannot be placed", 'source', "its two-page tie cannot even be placed (sources split between 214 and 215)", mk='pages', mw='its two-page tie', am='moment'),
 ], "CONFIRMATIONS — stored type is right and AFL is right on all five", CONF, rules=['R24'], afl='AFL is right on all five')
G('e115', [216], [
  P("a Toei-invented Davy Back game", 'nothing', "216: a Toei-invented Davy Back game"),
  P("a single-source manga claim", 'source', "its only manga claim is single-source", ch='313 (p.10)', mw='weight: sliver — and single-source, so it does not carry', am='moment'),
 ], "CONFIRMATIONS — stored type is right and AFL is right on all five", CONF, rules=['R24'], afl='AFL is right on all five')
G('e115', [225], [
  P("ch 303's teaser page replayed as the cold open (from the stored note)", 'source', "of the source's own single teaser page, replayed as this episode's cold open", ch='303 (p.19)', mk='runtime', mw="weight: sliver — because it is 64 seconds (AFG: 'we only watch from minute 02:05 to 03:09')", am='moment', ft='also_elsewhere', tr='reshown'),
 ], "CONFIRMATIONS — stored type is right and AFL is right on all five", CONF, rules=['R24'], afl='AFL is right on all five',
 fits=False, unseen="The case's reason is cut off before it reaches ep 225; only the stored note describes it, and nothing says what the rest of the episode is.")
G('e116', [195], [
  P("ch 302 in full plus ch 303 p.2-3, 10-11, 14", 'source', "The episode adapts ch 302 in full plus ch 303 p.2-3, 10-11, 14 (OPwiki), which AFG's own timestamp puts at 1:50-15:58 — about 74% of the body", ch='ch 302; ch 303 p.2-3, 10-11, 14', mk='runtime', mw='about 74% of the body', am='most', cp='yes'),
  P("the studio's closing: the octopus-balloon descent and the Marine base in place of the sea-monkey tsunami", 'nothing', "The studio material is the closing ~5 minutes: a padded octopus-balloon descent and the substitution of the manga's sea-monkey tsunami with the Marine base that hooks the G-8 arc", mk='runtime', mw='the closing ~5 minutes', am='part', tr='contradicts'),
 ], "T28's faithfulness clause governs: a studio-made closing scene inside an otherwise faithful adaptation is a `divergence` annotation and is never weighed towa", 'treatment', rules=['R24','T28'],
 afl='AFL is right', afg="AFG's '*Mixed' is the outlier", other="ja-WP does not bold the row; OPwiki gives it no filler banner and no '(Filler)' arc qualifier")
G('e117', [418, 419, 420], [
  P("where each pair of the crew landed: ch 523 p.14-19 and ch 524", 'source', "which is precisely what ch 523 p.14-19 and ch 524 do. The source beat is the episode's premise and spine", ch='ch 523 p.14-19, ch 524', mk='plot', mw="the episode's premise and spine", cp='yes'),
  P("anime-original elaboration", 'nothing', "padded with anime-original elaboration", mk='other', mw='padded with anime-original elaboration'),
 ], "THE MATERIALITY BAR: ask what each episode's JOB is. ... The source beat is the episode's premise and spine, padded with anime-original elaboration", 'carries_plot', rules=['R24','T28','T27'],
 afl="AFL labels them 'Anime Canon' (not a type — T27)", afg='AFG maps them to ch 523-524')
G('e118', [50], [
  P("Act 3 of the Loguetown novelization", 'other_work', "ep 50 animates Act 3 of the Loguetown NOVELIZATION", work='One Piece: Loguetown Arc novel (Act 3)'),
 ], "a licensed add-on in the universe, not a continuation of the chain and not adopted canon", 'standing', rules=['R24','T26'],
 st=[('author', "'same author' is the blanket credit the rule rejects")])
G('e123', [195], [
  P("ch 302 and ch 303 pages (from the stored anchor)", 'source', "CONFIRMED AS STORED by chapter accounting on two independent sources", ch='302, 303 (p.2-3, 10-11, 14)'),
 ], "CONFIRMED AS STORED by chapter accounting on two independent sources", CONF, rules=['R24'],
 afg="animefillerguide's opposite claim on these rows was a viewing-guide class or a reading-position plateau")
G('e123', [51, 55, 214, 216, 225, 319, 326, 497, 498, 626, 747], [
  P("a sliver of manga material each row's note names (from the stored notes)", 'source', "CONFIRMED AS STORED by chapter accounting on two independent sources", mw='weight: sliver', am='moment'),
  P("the rest of each episode, anime-original (from the stored notes)", 'nothing', "opening a 24-minute anime-original episode"),
 ], "CONFIRMED AS STORED by chapter accounting on two independent sources", CONF, rules=['R24'],
 afg="animefillerguide's opposite claim on these rows was a viewing-guide class or a reading-position plateau",
 fits=False, unseen="Eleven filler rows confirmed in one clause that says nothing of any of them; each has its own sliver in its stored note (a montage, a cold open, a graft). A description needs a per-episode part list drawn from the notes, not the reason.")
for n, ch in ((209, '306 (p.17-19), 307'), (210, '308, 309 (p.2-17)'), (211, '310 (p.2-19), 311 (p.2-19)'), (212, '312 (p.2-19), 313 (p.2-11)'), (217, '313 (p.12-19), 314'), (219, '317 (p.2-21), 318 (p.2-17)'), (886, '907 (p.7-16)')):
  G('e131', [n], [
    P("the chapters of the stored anchor", 'not_said', f"{n} confirmed as stored (canon)", ch=ch),
   ], f"{n} confirmed as stored (canon)", CONF, rules=['R24','T6'])
G('e152', list(range(51, 80)), [
  P("LN Arc 5 (vols 16-20) and Arc 6 (vols 20-24)", 'source', "rows 51-66 (season 3 = LN Arc 5, volumes 16-20) and 67-79 (season 4 so far = Arc 6, volumes 20-24) CONFIRMED CANON against the light novel", ch='LN vols 16-24', mk='other', mw='LN content throughout', am='most'),
  P("the anime-original slivers the sources name", 'nothing', "the only anime-original material any source names is slivers (divergence / abridged annotations)", mk='scenes', mw='slivers', am='moment'),
 ], "CONFIRMED CANON against the light novel on two lineages each", 'adapts', rules=['R24'],
 afl='AFL lists 1-50 only', other="every one of the 29 episode titles is verbatim a printed LN chapter title; the licensor's per-episode synopses and en-WP's summaries are LN content throughout")
G('e53', [111, 112], [
  P("fights against anime-only characters with anime-original box weapons", 'nothing', "fights against anime-only characters with anime-original box weapons"),
  P("the canon Future Arc around them", 'source', "inside the canon Future Arc"),
 ], "fights against anime-only characters with anime-original box weapons inside the canon Future Arc", 'other',
 other='ja.wikipedia アニメオリジナル匣 + fandom Future Arc page')
G('e89', [159, 178, 189], [
  P("the episode, with no segment of the chapters it was tied to", 'nothing', "eps 159 / 178 / 189 contain no segment of ch 232 / 257 at all", mk='scenes', mw='no segment of ch 232 / 257 at all', am='all'),
 ], "the research found the ties were PHANTOM: eps 159 / 178 / 189 contain no segment of ch 232 / 257 at all", 'adapts', rules=['R24','T28','A1'],
 afl="the fandom's 'Chapter 257 (mostly filler)' field restates animefillerlist's typing",
 other="TV Tokyo's synopses, ja-WP's 未来編 episode ↔ chapter line excludes 178-189 outright, Marvelous' DVD copy アニメオリジナルストーリー")
G('e89', [177], [
  P("a wholesale recap of the Choice arc", 'earlier_episode', "Ep 177 is a wholesale recap of the Choice arc on every source", ch='240-256', mk='other', mw='a wholesale recap', am='all', ft='also_elsewhere'),
 ], "the recap clause: weightless, filler", 'adapts', rules=['R24','T28','A1'], sw='no', swq='weightless')
G('e3', [n for n in range(18, 42) if n != 28], [
  P("the manga chapters of each stored anchor", 'source', "the 24 wiki / afg-minted rows 18-41 CONFIRMED canon on the pages"),
 ], "the 24 wiki / afg-minted rows 18-41 CONFIRMED canon on the pages", CONF, rules=['R24'],
 afl="AFL's page lists S1 only")
G('e3', [28], [
  P("the clip-show montage", 'earlier_episode', "the clip-show montage counts for nothing", mk='scenes', mw='counts for nothing', tr='reshown'),
  P("ch 55 pp.1-18", 'source', "the remainder, ch 55 pp.1-18, is a straight adaptation", ch='ch 55 pp.1-18', mk='other', mw='the remainder', tr='as_written'),
 ], "ep 28 confirmed under T28's recap clause (the clip-show montage counts for nothing; the remainder, ch 55 pp.1-18, is a straight adaptation)", 'treatment', rules=['R24','T28'],
 sw='no', swq='the clip-show montage counts for nothing', afl="AFL's page lists S1 only")
