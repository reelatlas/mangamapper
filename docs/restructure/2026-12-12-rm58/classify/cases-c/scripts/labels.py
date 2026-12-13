import json, re
PAD='/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c'
G=[json.loads(l) for l in open(PAD+'/groups.jsonl')]
def text(g):
    t=[g['decided_by'],g['source_weight_quote'],g['story_quote']]
    for p in g['parts']: t+= [p['measure_words'],p['quote']]
    return ' || '.join(x for x in t if x)
L=[ # (words as written, regex, what it measures)
 ("sliver / SLIVER / slivers", r"sliver", "weight of a source fragment: too small to count toward the type"),
 ("weight: SIGNIFICANT / (weight significant)", r"significant", "weight of a source share: large enough to count toward the type"),
 ("weightless / counts for nothing", r"weightless|counts for nothing", "a recap's weight: excluded from the weighing"),
 ("very insignificant / small and connective", r"insignificant|small and connective", "an original share too small to weigh against the source"),
 ("half / the second half / an original half / エピソードの半分", r"half|半分", "share of the episode, by halves (runtime or summary)"),
 ("about two thirds / ≈ ¾ / closing third / opening third", r"two thirds|¾|third", "share of the episode or of a chapter, as a fraction"),
 ("mostly / main brunt / otherwise original / otherwise-filler", r"mostly|main brunt|otherwise", "the larger share, unsized"),
 ("timestamps (0:00-4:05, 15:08, 7:55)", r"\d+:\d\d", "runtime position or length, in minutes and seconds"),
 ("~N minutes / ~30 s / first eight minutes / closing minutes", r"\bmin\b|minutes|~30 s", "runtime length, approximate"),
 ("page ranges (p.16-end, pp 8-19, Pages 1-4)", r"\bp\.\d|\bpp\.? ?\d|pages? \d|Pages? \d|\bpages\b", "pages of a chapter, not of the episode"),
 ("segment(s)", r"segment", "a self-contained part of an anthology-style episode"),
 ("act / first act / closing act", r"\bact\b", "a dramatic act of the episode"),
 ("scene / closing scene / a single scene", r"scene", "one scene of the episode"),
 ("fragment / seam fragments", r"fragment", "a piece of a chapter, smaller than a scene's worth"),
 ("frame / framing / narration frame", r"frame|framing", "an outer wrapper around other material"),
 ("spine / core / A-story", r"spine|core|A-story", "the role: the material that carries the episode's plot"),
 ("story-carrying / carry the story forward", r"story-carrying|carries the story|carry the story", "the role: a part that moves the episode's plot"),
 ("load-bearing / major plot point / arc close / central reveal", r"load-bearing|major plot point|arc close|central reveal|arc-opening reveal|political close", "importance of the adapted material to the source's story"),
 ("first-time / sole / only adaptation / adapted nowhere else", r"first-time|first time|\bsole\b|only adaptation|nowhere else|NO other|never adapted elsewhere", "whether the material is adapted anywhere else"),
 ("duplicate / DUPLICATES / re-staged in", r"duplicat|re-staged in", "the material is adapted elsewhere too"),
 ("a substantial share", r"substantial share", "a share large enough to count, unsized"),
 ("zero canon / zero manga pages / wholly / entirely / fully anime-original / start to finish / end to end", r"zero|wholly|entirely|fully|start to finish|end to end", "the whole episode is one thing"),
 ("beat-for-beat / virtually one for one / a full adaptation", r"beat-for-beat|one for one|full adaptation", "faithfulness of an adaptation"),
 ("tag / cameo / coda / line", r"\btag\b|cameo|coda|\bline\b", "a moment smaller than a scene"),
]
with open(PAD+'/labels.jsonl','w') as f:
    for w,rx,m in L:
        hits=[g for g in G if re.search(rx,text(g),re.I)]
        ex=[f"{g['case']} ep {','.join(str(e) for e in g['episodes'][:4])}" for g in hits[:3]]
        f.write(json.dumps(dict(words=w,pattern=rx,measures=m,count=len(hits),examples=ex),ensure_ascii=False)+'\n')
        print(len(hits),w)
def ex(*k): return [f"{c} ep {e}" for c,e in k]
S=[]
for g in G:
    if g['fits'] is False:
        S.append(dict(pattern="fits:false — "+g['unseen'].split(':')[0],needs=g['unseen'],examples=[f"{g['case']} ep {','.join(map(str,g['episodes'][:5]))}"]))
S+= [
 dict(pattern="Material the source's author made that the published source does not hold (an outline the manga later changed, an author-written OAD scenario, an author-written movie)",
      needs="an `adapts` value for author-made, unpublished-in-source material, and a field for whether the finished source kept or replaced it",examples=ex(('e64','23-24'),('e11','51'),('e77','50'))),
 dict(pattern="The type is decided by two facts together (the sole-adaptation exception: first-time AND a major plot point); `decider` holds one",
      needs="`decider` as a list, or a named test with its halves (sole, load-bearing) each marked met / failed",examples=ex(('e110','43'),('e85','12'),('e96','39'),('e97','66'),('e112','179'),('e81','57'))),
 dict(pattern="A share measured in the chapter's pages, not the episode's time ('pp 8-19', 'the chapter's last five pages of fourteen', 'ONE manga page'): the measure says nothing of how much of the episode it is",
      needs="a field for which whole the measure is a share of (the chapter or the episode), kept apart from `amount`",examples=ex(('e151','46,47'),('e110','43'),('e119','39-274'),('e126','174'))),
 dict(pattern="A weight word stands in for an amount (SLIVER, SIGNIFICANT, WEIGHTLESS, 'very insignificant'): a ruling on whether the part counts, not a size",
      needs="a `weight` field per part (counts / does not count / excluded) apart from `amount`",examples=ex(('e138','17'),('e119','39-274'),('e87','193'),('e137','113'))),
 dict(pattern="Recaps excluded from the weighing ('counts for nothing') versus a newly animated retrospective that weighs toward filler (the recap boundary)",
      needs="a part flag for 'excluded from the standing', and `treatment` that tells reshown footage, a plain retelling and a newly animated retelling with new scenes apart",examples=ex(('e87','190'),('e137','113'),('e88','388'),('e132','20'))),
 dict(pattern="The reason's own words give one type and the pin another; the deciding words live in a stored annotation note or a later case (railgun's 'anime-only-canon → filler' over canon pins; ajin's 'S2 is anime-original' over canon and mixed pins)",
      needs="a field naming where the deciding words stand (reason / note / later case), and the case that superseded it",examples=ex(('e46','15-24'),('e46','42-48'),('e47','14-16'),('e47','17'))),
 dict(pattern="Confirmed as stored: the reason says only that the type was checked and kept, and names nothing the episode is made of",
      needs="a pointer to the record that holds the content (the verdict JSON, the verify note), since the reason carries none",examples=ex(('e119','39-274'),('e130','71,176,178,181,429'),('e2','55,56'),('e148','52,54'),('e151','48,50,58'))),
 dict(pattern="The seam-episode standing ('a page-verified source share beside a story-carrying original act is MIXED') puts carries_plot on the original act, while the stored note can call the source chapter the episode's spine",
      needs="carries_plot allowed on more than one part, with a field for which part the ruling's words say carries it",examples=ex(('e125','34'),('e126','118'),('e132','21'),('e132','22'))),
]
with open(PAD+'/shapes.jsonl','w') as f:
    for s in S: f.write(json.dumps(s,ensure_ascii=False)+'\n')
print('shapes',len(S))
# tallies for the report
from collections import Counter
print('groups',len(G),'eps',sum(len(g['episodes']) for g in G))
print('decider',Counter(g['decider'] for g in G).most_common())
print('decider by ruled',Counter((g['ruled'],g['decider']) for g in G).most_common())
print('adapts',Counter(p['adapts'] for g in G for p in g['parts']).most_common())
print('amount',Counter(p['amount'] for g in G for p in g['parts']).most_common())
print('measure_kind',Counter(p['measure_kind'] for g in G for p in g['parts']).most_common())
print('fits false',sum(1 for g in G if g['fits'] is False))
print('afl said',sum(1 for g in G if g['sources_said']['afl']!='not_said'),'afg said',sum(1 for g in G if g['sources_said']['afg']!='not_said'))
print('standing nonempty',sum(1 for g in G if g['standing']))
print('story_depends',Counter(g['story_depends'] for g in G).most_common())
