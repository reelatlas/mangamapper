import json,sys,collections
D=sys.argv[1]
rows=[json.loads(l) for l in open(D+'/flags.jsonl')]
c=collections.Counter((r['kind'],r['source'],r['status']) for r in rows)
out=open(D+'/flags_count.txt','w')
print('total flags',len(rows),file=out)
st=collections.Counter(r['status'] for r in rows)
print('by status',' '.join(f'{k}={v}' for k,v in sorted(st.items())),file=out)
for (k,s,t),n in sorted(c.items(),key=lambda x:-x[1]):
    print(f'flags kind={k} source={s} status={t} n={n}',file=out)
op=collections.Counter((r['kind'],r['source']) for r in rows if r['status']=='open')
for (k,s),n in sorted(op.items(),key=lambda x:-x[1]):
    print(f'open kind={k} source={s} n={n}',file=out)
out.close()
print(open(D+'/flags_count.txt').read())
# kinds the writers read for this question can file; a zero is printed so an absence is on record
out=open(D+'/flags_count.txt','a')
kinds=collections.Counter(r['kind'] for r in rows)
for k in ['airdate_withheld','source_kind_unknown','taxonomy_conflict','count_mismatch','parse_integrity','match_ambiguous','large_diff']:
    print(f'kind_total {k}={kinds.get(k,0)}',file=out)
out.close()
