# group 4 rows from data/shapes-*.json and data/cross.txt
import json
B='/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/'
RULE = open(B+'scripts/shapes.py').read().split('RULES = [')[1].split(']\ndef')[0]
rows=[]
for f,label in [('anchors','chapter_anchors.chapters_adapted'),('woe','watch_order_entries.chapters_adapted'),('ann','episode_annotations.chapters')]:
    d=json.load(open(B+f'data/shapes-{f}.json'))
    rows.append({'group':4,'item':f'{label}: all entries','where':f'live {label.split(".")[0]}; counted by scripts/shapes.py','what_it_is':'entries = the sentence split by lib/sliver.ts allSegments; each entry takes the first shape rule it matches (rules in scripts/shapes.py, quoted in the report)','count':{'lists':d['rows_with_list'],'entries':d['entries'],'lists_with_a_worded_entry':d['rows_with_any_worded']},'examples':None,'quote':None})
    for k,v in d['shapes'].items():
        rows.append({'group':4,'item':f'{label}: {k}','where':f'live {label.split(".")[0]}','what_it_is':f'shape "{k}"','count':{'entries':v['entries'],'lists':v['rows']},'examples':v['examples'],'quote':None})
cross={}
for l in open(B+'data/cross.txt'):
    n,rest=l.split(' ',1); k=rest.split(') ',1)[0]+')'; cross[k]=int(n)
rows.append({'group':4,'item':'chapter_anchors.chapters_adapted: shape against the walk reader','where':'scripts/reader-touch.ts (imports lib/coverage.ts spanContributions, pure) and scripts/cross.py','what_it_is':'each entry passed alone to spanContributions; its touch crossed with the shape','count':cross,'examples':['56 (tail: Kuroko/Saten Bank list) -> whole','141 (part) + anime-original -> whole','v1 ch 1-2 -> part'],'quote':None})
rows.append({'group':4,'item':'the counts of 2026-12-14 against these','where':'docs/restructure/2026-12-12-rm58/wave4b.md:1254-1257','what_it_is':'lists 9,091 match. Entries 12,508 (allSegments) or 12,435 (commas only) against 12,490; bare or range 9,613 against 9,598; lists with a worded entry 1,924 against 1,935; nested parentheses 6 against 46. The earlier method is not written down, so the difference is not settled','count':{'then':{'lists':9091,'entries':12490,'bare_or_range':9598,'worded_in_parentheses':2510,'free_prose':382,'lists_worded':1935},'now':{'lists':9091,'entries':12508,'bare_or_range':9613,'page_or_worded_parenthetical':2469,'number_plus_words':175,'free_prose':88,'volume_space':162,'unit_word':1,'lists_worded':1924}},'examples':None,'quote':{'file':'docs/restructure/2026-12-12-rm58/wave4b.md','line':1254,'text':'9,091 of 9,415 positions store a list, 12,490 entries in'}})
with open(B+'data/g4.json','w') as o: json.dump(rows,o,ensure_ascii=False)
print(len(rows)); print(RULE)
