import sys,re
F='/private/tmp/claude-501/s/012847902297/scratchpad/q12/frozen/scripts/ingest/lib/ledger/'
for rid in sys.argv[1:]:
    fam=rid[0].lower()
    lines=open(F+fam+'.ts').read().split('\n')
    start=None
    for i,l in enumerate(lines):
        if re.search(r"^\s*id: '%s',"%rid,l): start=i;break
    if start is None: print('NOT FOUND',rid);continue
    end=len(lines)
    for j in range(start+1,len(lines)):
        if re.search(r"^\s*id: '[A-Z]+\d+',",lines[j]): end=j-1;break
    print('=====',rid,'lines',start+1,end)
    for k in range(start,end): print(k+1, lines[k])
