# For each P record: its enforcement path/symbol, whether the path exists, and the first line holding the symbol.
# Under scripts/ingest/lib/ only an allowlist of files and subfolders is opened.
import re, os
REPO = '/Users/sean/Projects/mangamapper'
LIB_OK = ('scripts/ingest/lib/c3.ts', 'scripts/ingest/lib/db.ts', 'scripts/ingest/lib/cron-auth.ts',
          'scripts/ingest/lib/cron-auth.test.ts', 'scripts/ingest/lib/ledger/', 'scripts/ingest/lib/rulings/')
def may_open(p):
    return (not p.startswith('scripts/ingest/lib/')) or p.startswith(LIB_OK)
src = open(os.path.join(REPO, 'scripts/ingest/lib/ledger/p.ts'), encoding='utf-8').read()
blocks = re.split(r"\n  \{\n    id: '", src)[1:]
out = []
for b in blocks:
    rid = b.split("'")[0]
    status = re.search(r"status: '(\w+)'", b).group(1)
    audit = re.search(r"auditClass: \[([^\]]*)\]", b)
    enf = re.search(r"enforcement: \[(.*?)\],\n    layer", b, re.S).group(1)
    for m in re.finditer(r"\{ path: '([^']+)'(?:, symbol: '((?:[^'\\]|\\.)*)')? \}", enf):
        p, s = m.group(1), m.group(2)
        s = s.replace("\\'", "'") if s else None
        full = os.path.join(REPO, p)
        ex = os.path.exists(full)
        line = None
        if ex and s and may_open(p):
            for i, l in enumerate(open(full, encoding='utf-8', errors='replace'), 1):
                if s in l:
                    line = i
                    break
        out.append(f"{rid}\t{status}\t{p}\t{s}\texists={ex}\tline={line}\taudit={audit.group(1) if audit else ''}")
print('\n'.join(out))
print('records', len(blocks))
