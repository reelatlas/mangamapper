# table names and prefixes from the saved schema; writes data/tables.txt
import json, sys, collections
J = sys.argv[1]
t = sorted({json.loads(l)['table'] for l in open(J+'/data/schema.jsonl') if l.startswith('{')})
pre = collections.Counter(x.split('_')[0] for x in t)
out = [f'tables and views={len(t)}', 'prefixes: ' + ' '.join(f'{k}={v}' for k,v in sorted(pre.items(), key=lambda kv:-kv[1])), 'names: ' + ' '.join(t)]
open(J+'/data/tables.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
