import sys,json
sys.path.insert(0,'/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/12/scripts')
from wn_parse import parse
P='/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/12/pages/'
def nums(f): return [x[1] for x in parse(P+f)[0]]
def miss(ns):
    v=sorted({float(n) for n in ns}); ints={int(x) for x in v if x==int(x)}
    lo,hi=int(min(v)),int(max(v))
    return [i for i in range(lo,hi+1) if i not in ints]
res={}
for k,(a,b) in {'naruto':('p_webnex_naruto','p_wn_naruto_15'),'bleach':('p_wn_bleach-7grhs7byoa','p_wn_bleach_15'),'kenichi':('p_wn_shijou-saikyou-no-deshi-kenichi-1v8h33gpvl','p_wn_kenichi_12'),'sket':('p_wn_sket-dance-63x98qzdfd','p_wn_sket_6'),'inu':('p_wn_inuyasha-d7z72vvu4s','p_wn_inuyasha_12'),'op':('p_wn_one-piece-dllodev7q8','p_wn_op_26')}.items():
    n1,n2=nums(a),nums(b)
    print(k,'p1',n1[0],n1[-1],'missing in p1 span',miss(n1),'| last page',n2[0],n2[-1],'missing in span',miss(n2))
n=nums('p_wn_space-adventure-cobra-qv027edn66'); print('cobra',len(n),n[0],n[-1],miss(n),sorted(set(n),key=float)[:3])
