# every line parses, has every field, and every quote with a file is found verbatim in that file (and at its line)
import json, os
B='/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/'; R='/Users/sean/Projects/mangamapper/'
F=['group','item','where','what_it_is','count','examples','quote']
bad=0; n=0; offline=0
for i,l in enumerate(open(B+'rows.jsonl'),1):
    n+=1
    try: r=json.loads(l)
    except Exception as e: print('line',i,'not JSON',e); bad+=1; continue
    miss=[k for k in F if k not in r]
    if miss: print('line',i,'missing',miss); bad+=1
    q=r.get('quote')
    if q and q.get('file'):
        p=R+q['file']
        if not os.path.exists(p): print('line',i,'no file',q['file']); bad+=1; continue
        lines=open(p,encoding='utf-8').read().split('\n')
        if q['text'] not in '\n'.join(lines): print('line',i,'NOT FOUND',q['file'],repr(q['text'])[:120]); bad+=1
        elif q['text'] not in lines[q['line']-1]: print('line',i,'found, not at line',q['line'],q['file']); offline+=1
print(f'checked {n} rows of rows.jsonl against the repo files: {bad} failing, {offline} quotes off their stated line')
