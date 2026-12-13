# Writes defs.jsonl, hard_cases.jsonl, two_questions.jsonl, measure_words.jsonl from rows.jsonl.
# Usage: python3 -I derived.py <PAD>
import json,sys,os
P=sys.argv[1]
rows={}
for l in open(os.path.join(P,'rows.jsonl')):
    r=json.loads(l); rows[r['id']]=r
def q(*ids): return " | ".join(rows[f"f-{i}"]['quote'] for i in ids)
def ids(*n): return [f"f-{i}" for i in n]
def out(name,items):
    with open(os.path.join(P,name),'w') as f:
        for it in items: f.write(json.dumps(it,ensure_ascii=False)+"\n")
AFL,AFG,WP,OP,DB,BL,DCW,TVT='Anime Filler List','Anime Filler Guide','Wikipedia (en)','One Piece Wiki','Dragon Ball Wiki','Bleach Wiki','Detective Conan World','TV Tropes'
NONE="(label only; no definition on the home, show or episode pages read)"
defs=[
 (AFL,'Filler',q(1),ids(1,2)),(AFL,'Manga Canon',NONE,ids(3,5)),(AFL,'Mixed Canon/Filler',NONE,ids(3,9)),(AFL,'Anime Canon',NONE,ids(3,5,6)),
 (AFG,'Filler',q(12),ids(12,13)),(AFG,'Mixed',"(no definition; used as: "+q(14)+")",ids(14,24)),(AFG,'One-Shot',"(no definition; used once: "+q(20)+")",ids(20)),(AFG,'NOVEL',"(chapter-column value, no definition: "+q(18)+")",ids(18)),
 (WP,'filler',q(27),ids(27)),(WP,'filler episodes',q(28),ids(28)),(WP,'anime original',"(used in prose: "+q(29)+")",ids(29,30)),
 (OP,'filler',q(52),ids(52,53)),(OP,'canon (films)',q(56),ids(56)),
 (DB,'filler',q(62),ids(62,63)),
 (BL,'Normal',q(67),ids(67)),(BL,'Expansion',q(68),ids(68)),(BL,'Filler',q(69),ids(69,74)),(BL,'Omake',q(70),ids(70,71)),(BL,'Recap',"(mark used once, not in the legend: "+q(72)+")",ids(72,71)),
 (DCW,'canon',q(33),ids(33)),(DCW,'manga canon / anime/movie canon / extended canon',q(34),ids(34)),(DCW,'non-canon',q(35),ids(35)),(DCW,'anime-original / filler',q(39),ids(39,40)),
 (TVT,'Filler',q(41),ids(41)),(TVT,'filler (anime fandom)',q(42),ids(42)),
]
out('defs.jsonl',[dict(who=a,word=b,definition=c,rows=d) for a,b,c,d in defs])
NA='not addressed'
C=['recap or clip episode','original except one scene from the manga','side story, omake or cover story','studio ending after the anime outran the manga','original the author wrote or supervised','original whose events the manga later took in','film','mix of manga scenes and original scenes']
H={
AFL:[('Filler (One Piece 457-458; the title as AFG gives it is a retrospective)',ids(10,23)),(NA+' (the Mixed label carries no rule for a single scene)',ids(3)),('Manga Canon for the novel-based side stories (Shippuden 484-500); Filler for the Romance Dawn one-shot adaptation (One Piece 907)',ids(4,7)),(NA,[]),(NA+' (Anime Canon is a label with no stated rule)',ids(5,6)),(NA+' (Anime Canon is a label with no stated rule)',ids(5,6)),('Filler for a TV lead-in to a film (One Piece 426); films are not on the show pages read',ids(8)),('Mixed Canon/Filler',ids(3,9))],
AFG:[('unmarked, chapter N/A (One Piece 457)',ids(23)),('Mixed, with the minutes that are canon',ids(14,15)),('unmarked, chapter column NOVEL (Shippuden 484-500); One-Shot for Romance Dawn (One Piece 907)',ids(18,20)),(NA,[]),(NA,[]),(NA,[]),('Filler for a TV lead-in to a film (One Piece 426)',ids(26)),('Mixed, with minute spans and what the original part shows',ids(14,24))],
WP:[(NA,[]),(NA,[]),(NA,[]),(NA,[]),(NA,[]),(NA,[]),(NA,[]),(NA+' (season page names its original episodes in prose only)',ids(29,30))],
OP:[(NA+' for anime recaps; canon for Grand Line Times, Oda\'s own review of the manga',ids(60)),('filler: single inserted scenes count, judged scene by scene',ids(52,59)),('canon for cover stories; non-canon for most omake; one-shots non-canon except Monsters',ids(54,58,61)),(NA,[]),('ambiguous for Strong World, the film Oda wrote',ids(55)),('film revelations later made canon by the manga',ids(57)),('not regarded as canonical',ids(56)),('filler at the level of the scene inside otherwise-canon episodes',ids(52,59))],
DB:[(NA,[]),('filler: any scene not in the manga',ids(62)),(NA,[]),('GT: no filler, as the whole series is anime original',ids(65)),('filler even when Toriyama invented it for the anime',ids(64)),(NA,[]),(NA+' on the Filler page',[]),('filler named scene by scene; a partial episode kept as a plot-hole fix',ids(62,66))],
BL:[('Recap, on the filler color, not in the legend (387.5)',ids(72,71)),(NA+' (Expansion is the nearest type: some manga, mostly expanded backstory)',ids(68)),('Omake type exists for Jump Festa specials but is never used; the omake-based Karakuraizer episode is Filler',ids(70,71,73)),(NA,[]),(NA,[]),(NA,[]),(NA,[]),('Normal covers entirely or mostly adapted; Expansion covers some manga content',ids(67,68))],
DCW:[(NA,[]),('non-canon: any anime-original scene added to an adapted episode',ids(35)),(NA,[]),(NA,[]),('films non-canon though the author is deeply involved',ids(36)),('upgraded into canon when the author brings it into the manga',ids(37)),('non-canon',ids(35,36)),('the adapted part canon, the added scenes non-canon',ids(35))],
TVT:[('a form of filler',ids(43)),('a filler episode can be built on a few canon panels',ids(44)),('filler though based on manga omakes',ids(45)),('originals made vital to the plot instead of filler (Fullmetal Alchemist 2003)',ids(49)),('filler and canon at once when the original author wrote it (Railgun); original but author-written (Haruhi)',ids(46,47)),('made canon by the author (Fairy Tail)',ids(48)),(NA,[]),('episodes that cannot be skipped because each holds a scene or two of story',ids(50))],
}
hc=[]
for who,lst in H.items():
    for case,(t,r) in zip(C,lst):
        hc.append(dict(who=who,case=case,treated_as=t,quote=q(*[int(x[2:]) for x in r]) if r else "",rows=r))
hc.append(dict(who='Wikipedia (ja)',case='all eight',treated_as='not reached: the title アニメオリジナル answered 404',quote=q(31),rows=ids(31)))
for w in ['Narutopedia','Fairy Tail Wiki']:
    hc.append(dict(who=w,case='all eight',treated_as='not reached: no page titled Filler or Canon, and a title search returned nothing',quote="",rows=ids(75,76) if w=='Narutopedia' else ids(77,78)))
out('hard_cases.jsonl',hc)
tq=[
 (AFL,'no','one label an episode; its definition of filler joins "not in the Manga" with "do not further the story"',ids(1,2,3)),
 (AFG,'partly','one mark an episode plus a separate chapter column; a mixed mark says which minutes to watch; the definition still joins origin and "do not advance the main story"',ids(12,13,14,19)),
 (WP,'no','speaks to origin only (not in the manga, outside the canon) and marks originals in prose, not per episode',ids(27,28,29,30)),
 (OP,'yes','filler is defined by origin (original to the TV anime); whether it affects the story is a separate statement (it cannot tangibly affect the manga storyline)',ids(52,53)),
 (DB,'yes','filler is defined by origin (scenes not in the manga) and the page says filler is not necessarily padding',ids(62,63)),
 (BL,'partly','four types by how much of the episode is manga (entirely or mostly, some, none); nothing on skipping',ids(67,68,69)),
 (DCW,'yes','canon is the manga and Gosho\'s interviews; separately, anime-only material is not needed to solve the mysteries; a second tier keeps non-contradicting anime facts',ids(33,34,38)),
 (TVT,'partly','its general definition is by plot relevance ("unrelated to the main plot"); it notes the anime-fandom sense by source, and cases where they part (Railgun, Fullmetal Alchemist 2003)',ids(41,42,46,49)),
]
out('two_questions.jsonl',[dict(who=a,keeps_apart=b,how=c,rows=d) for a,b,c,d in tq])
mw=[
 (AFL,'Mixed Canon/Filler','that an episode holds both, with no share given',ids(3,9)),
 (AFL,'filler percentage of 41%','share of a whole show\'s episodes labeled filler',ids(81)),
 (AFG,'* Mixed, in this episode we watch from minute 3:35 to 18:33.','the minutes of an episode that are from the manga, to watch',ids(14,15,24)),
 (AFG,'none of which are filler','count of filler episodes in a season',ids(16)),
 (AFG,'accounting for 39% of the series / approximately 8.56% of the series','share of a whole show\'s episodes that are filler',ids(82,83)),
 (WP,'filler arcs','whole runs of episodes as the unit of filler',ids(27)),
 (OP,'individual scenes inserted into otherwise-canon material','filler at scene level inside a canon episode',ids(52)),
 (DB,'any and all scenes','filler at scene level',ids(62)),
 (DB,'a partial of episode 68','part of an episode kept apart from the rest of a filler run',ids(66)),
 (BL,'entirely or mostly adapted from the manga','share of the episode from the manga (high)',ids(67)),
 (BL,'adapts some content from the manga, but largely focuses on expanding','share from the manga (some) and what the rest is',ids(68)),
 (BL,'entirely original to the anime','share from the manga (none)',ids(69)),
 (DCW,'additional anime-original scenes, dialogues, and information','scene- and line-level originals inside an adapted episode',ids(35)),
 (DCW,'manga canon / extended canon','tier of trust, not amount',ids(34)),
 (TVT,'canon scenes that might only consist of a few panels','how little manga stands inside a filler episode',ids(44)),
 (TVT,'a scene or two of story or character development','how much story an otherwise filler episode holds, so it cannot be skipped',ids(50)),
 (TVT,'around two thirds of the DBZ anime was either filler or padding','share of a series',ids(51)),
 (TVT,'unrelated to the main plot','how much an episode matters',ids(41)),
]
out('measure_words.jsonl',[dict(who=a,words=b,measures=c,rows=d) for a,b,c,d in mw])
for n in ['defs','hard_cases','two_questions','measure_words']:
    print(n, sum(1 for _ in open(os.path.join(P,n+'.jsonl'))))
