import json,glob,os,re,sys
S='/private/tmp/claude-501/s/201709156859/scratchpad/rm82w2'
want={}
slug=None
for l in open('/Users/sean/Projects/mangamapper/docs/restructure/2026-12-15-rm82/wave2/BRIEF.md'):
    m=re.match(r'- \*\*(.+?)\*\* \(slug `([^`]+)`\): stored total (\d+)',l)
    if m: want[m.group(2)]=(m.group(1),int(m.group(3)))
got={}
for f in sorted(glob.glob(S+'/verdicts/*-total.json')):
    s=os.path.basename(f)[:-len('-total.json')]
    try: d=json.load(open(f))
    except Exception as e: got[s]=('UNPARSEABLE',str(e)[:60]); continue
    got[s]=(d.get('call'),d.get('proposed_total'))
ok=0
for s,(t,st) in want.items():
    g=got.get(s)
    if not g: print(f'MISSING   {s}'); continue
    call,p=g
    flag=''
    if call not in('correct','keep','scope_call','cannot_be_settled'): flag=' BAD-CALL'
    if call=='keep' and p!=st: flag+=' KEEP-BUT-DIFFERS'
    if call=='correct' and (p is None or p==st): flag+=' CORRECT-BUT-SAME'
    if call in('scope_call','cannot_be_settled') and p is not None: flag+=' NULL-EXPECTED'
    print(f'{call or "?":18} {st:>4} -> {str(p):>5}  {t}{flag}')
    ok+=1
extra=set(got)-set(want)
print(f'{ok} of {len(want)} verdicts in; unexpected files: {sorted(extra)}')
