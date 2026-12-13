# counts of named things in the code; writes data/codecounts.txt
import re, os, sys, glob, collections
R = '/Users/sean/Projects/mangamapper'
J = sys.argv[1]
out = []
# ledger records
fam = collections.Counter(); status = collections.Counter(); ids=[]; aliases=0
for f in sorted(glob.glob(R+'/scripts/ingest/lib/ledger/[a-z].ts')):
    s = open(f).read()
    for m in re.finditer(r"\n    id: '([A-Z])(\d+)'", s):
        fam[m.group(1)] += 1; ids.append(m.group(1)+m.group(2))
    for m in re.finditer(r"\n    status: '(\w+)'", s): status[m.group(1)] += 1
    for m in re.finditer(r"\n    aliases: \[(.*?)\],\n", s, re.S): aliases += len(re.findall(r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"", m.group(1)))
out.append(f'ledger records total={len(ids)} by family: ' + ' '.join(f'{k}={v}' for k,v in sorted(fam.items())))
out.append('ledger status: ' + ' '.join(f'{k}={v}' for k,v in sorted(status.items())))
out.append(f'ledger aliases total={aliases}')
# family strip counts in rules.md
strip = re.findall(r'^\*\*([A-Z]) — (.+?)\*\* \((\d+)\)$', open(R+'/docs/rules.md').read(), re.M)
out.append('rules.md family strip: ' + ' | '.join(f'{a} {b} ({c})' for a,b,c in strip))
# rulings files
rf = sorted(os.path.basename(p) for p in glob.glob(R+'/scripts/ingest/lib/rulings/*.ts'))
maps = [p for p in rf if not p.endswith('.test.ts') and p not in ('index.ts','types.ts')]
out.append(f'rulings .ts files={len(rf)} tests={sum(p.endswith(".test.ts") for p in rf)} map files (not index/types/test)={len(maps)}')
applied = glob.glob(R+'/scripts/ingest/lib/rulings/applied/*')
out.append(f'rulings/applied entries={len(applied)}')
# exported UPPER_CASE consts in rulings map files
names=[]
for p in maps:
    names += re.findall(r'^export const ([A-Z][A-Z0-9_]+)\b', open(R+'/scripts/ingest/lib/rulings/'+p).read(), re.M)
out.append(f'rulings exported UPPER_CASE consts={len(names)}; named ENTRIES={names.count("ENTRIES")}')
# census class kinds
ck = open(R+'/scripts/ingest/lib/census-kinds.ts').read()
body = ck.split('CENSUS_CLASS_KINDS')[1].split('};')[0]
kinds = re.findall(r"(\w+): '(violation|queue|listing)'", body)
kc = collections.Counter(k for _,k in kinds)
out.append(f'CENSUS_CLASS_KINDS keys={len(kinds)} ' + ' '.join(f'{k}={v}' for k,v in sorted(kc.items())))
# audit classes by ledger-check's own first regex
audit=set()
for f in ['audit-ui-truth.ts','audit-manga-coverage.ts','audit-discovery.ts']:
    audit |= set(re.findall(r'classes\.([a-z_]+)', open(R+'/scripts/ingest/'+f).read()))
kinded = {k for k,_ in kinds}
out.append(f'audit classes by classes.<name> in the 3 audits={len(audit)}; of them in CENSUS_CLASS_KINDS={len(audit & kinded)}; unkinded={len(audit - kinded)}')
# rosters
ro = open(R+'/scripts/ingest/rosters.ts').read()
for name in ['PULL','HEAL','CENSUS']:
    blk = ro.split(f'export const {name}: RosterEntry[] = [')[1].split('\n];')[0]
    w = collections.Counter(re.findall(r"when: '(\w+)'", blk))
    out.append(f'roster {name} entries={sum(w.values())} ' + ' '.join(f'{k}={v}' for k,v in sorted(w.items())))
ingest = sorted(os.path.basename(p) for p in glob.glob(R+'/scripts/ingest/*.ts'))
hist = glob.glob(R+'/scripts/ingest/history/*.ts')
out.append(f'scripts/ingest/*.ts files={len(ingest)} history/*.ts={len(hist)}')
pre = collections.Counter(re.split(r'[-.]', p)[0] for p in ingest)
out.append('script name first words: ' + ' '.join(f'{k}={v}' for k,v in sorted(pre.items(), key=lambda kv:-kv[1])))
open(os.path.join(J,'data','codecounts.txt'),'w').write('\n'.join(out)+'\n')
print('\n'.join(out))
