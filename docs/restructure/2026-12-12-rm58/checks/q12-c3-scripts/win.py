import sys
R='/private/tmp/claude-501/s/012847902297/scratchpad/q12/frozen/'
# args: relpath pattern before after  (repeatable groups of 4)
a=sys.argv[1:]
for i in range(0,len(a),4):
    f,pat,b,af=a[i],a[i+1],int(a[i+2]),int(a[i+3])
    L=open(R+f).read().split('\n')
    hits=[k for k,l in enumerate(L) if pat in l]
    print('#####',f,repr(pat),'hits',[h+1 for h in hits])
    for h in hits[:2]:
        for k in range(max(0,h-b),min(len(L),h+af+1)): print(k+1,L[k][:300])
        print('---')
