import re,os,sys,glob,collections
R=sys.argv[1]
s=set()
for f in ['audit-ui-truth.ts','audit-manga-coverage.ts','audit-discovery.ts']:
    s|=set(re.findall(r'classes\.([a-z_]+)',open(os.path.join(R,'scripts/ingest',f)).read()))
ck=open(os.path.join(R,'scripts/ingest/lib/census-kinds.ts')).read()
body=ck.split('CENSUS_CLASS_KINDS')[1].split('};')[0]
kinds=set(re.findall(r'([a-z_]+):\s*\'(?:violation|queue|listing)\'',body))
print('classes.<name> distinct',len(s),'in kinds',len(s&kinds),'unkinded',len(s-kinds),'kinds map size',len(kinds))
fs=sorted(glob.glob(os.path.join(R,'scripts/ingest/*.ts'))); hs=glob.glob(os.path.join(R,'scripts/ingest/history/*.ts'))
print('ingest/*.ts',len(fs),'history/*.ts',len(hs))
fw=collections.Counter(os.path.basename(f).split('-')[0].split('.')[0] for f in fs)
print('first words',fw.most_common(6))
ro=open(os.path.join(R,'scripts/ingest/rosters.ts')).read()
heal=ro.split('export const HEAL')[1].split('];')[0]
print('HEAL entries',len(re.findall(r"\{\s*file:",heal)))
