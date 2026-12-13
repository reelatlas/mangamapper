import json,sys
claims={}
for l in open(sys.argv[1]):
    c=json.loads(l); claims[c['g']]=c
out=[]
for line in open(sys.argv[2]):
    if line.startswith('======== '):
        g=line.split()[1]
        c=claims[g]
        out.append('CLAIM '+g+' adopted='+c['adopted']+' :: '+' || '.join('%s [%s/%s/%s/%s/%s]'%(p['what'],p['from'],p['here'],p['role'],p['story'],p['how']) for p in c['parts'])+'\n')
    out.append(line)
open(sys.argv[3],'w').writelines(out)
