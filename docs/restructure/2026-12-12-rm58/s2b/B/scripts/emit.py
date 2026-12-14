# emit.py <group-file.json>: appends each row of a JSON list to rows.jsonl (fields: group,item,where,what_it_is,count,examples,quote)
import json, sys
F = ['group','item','where','what_it_is','count','examples','quote']
rows = json.load(open(sys.argv[1]))
with open('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/rows.jsonl','a') as out:
    for r in rows:
        out.write(json.dumps({k: r.get(k) for k in F}, ensure_ascii=False) + '\n')
print(len(rows), 'rows appended')
