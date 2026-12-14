import re,sys,urllib.parse
def gaps(nums):
    ints=sorted(set(n for n in nums if float(n)==int(float(n))) ,key=float)
    iv=[int(float(n)) for n in ints]
    miss=[i for i in range(min(iv),max(iv)+1) if i not in set(iv)] if iv else []
    return miss
def report(label,nums):
    nums=sorted(set(nums),key=float)
    m=gaps(nums)
    print(label,'count',len(nums),'first',nums[0],'last',nums[-1],'decimals',[n for n in nums if '.' in n][:10],'missing_ints',len(m),m[:40])
P='/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/17/pages/'
def rd(f): return open(P+f,errors='replace').read()
# spoilerplus
for s,f in [('ワンピース','spoilerplus.sc__series_ワンピース.html'),('ブリーチ','spoilerplus.sc__series_ブリーチ.html'),('ナルト','spoilerplus.sc__series_ナルト.html'),('スケットダンス','spoilerplus.sc__series_スケットダンス.html')]:
    h=rd(f); slug=urllib.parse.quote(s).lower()
    n=re.findall(r'href="/'+re.escape(slug)+r'-raw-free/第([0-9.]+)話/"',h)
    report('spoilerplus '+s,n)
# mangaraw4u
h=rd('mangaraw4u.com__series_onepiece.html')
n=re.findall(r'href="/manga/one-piece/chapter-([0-9.]+)"',h); report('m4u op',n)
# rawsakura
for f in ['rawsakura.org__series_onepiece.html','rawsakura.org__series_bleach.html']:
    h=rd(f); n=re.findall(r'/reader/sa\d+/chapter-([0-9.]+)',h); report(f,n)
h=rd('nihonkuni.com__series_onepiece.html')
n=re.findall(r'read-one-piece-raw-chapter-([0-9.]+)\.html',h); report('nihon op',n) if n else print('nihon none')
