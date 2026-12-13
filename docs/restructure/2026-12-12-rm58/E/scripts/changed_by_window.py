# Counts staged AFG pages by the window their changed_at falls in, and by Last-Modified month is not stored in this file.
import json, sys, collections
c=collections.Counter()
for l in open(sys.argv[1]):
    if not l.startswith('{'): continue
    ch=json.loads(l)['changed_at'] or 'null'
    w='null' if ch=='null' else ('before 2026-09-04' if ch<'2026-09-04' else ('2026-09-04 to 2026-09-20' if ch<'2026-09-21' else 'after 2026-09-20'))
    c[w]+=1
for k,v in sorted(c.items()): print('pages changed', k, v)
print('pages total', sum(c.values()))
