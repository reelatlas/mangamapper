# Print the line and statement of the other-family rules the P family cites (see:, statements).
import re, os, sys
REPO = '/Users/sean/Projects/mangamapper/scripts/ingest/lib/ledger/'
want = sys.argv[1:]
for fam in sorted({w[0] for w in want}):
    path = os.path.join(REPO, fam.lower() + '.ts')
    lines = open(path, encoding='utf-8').read().split('\n')
    for i, l in enumerate(lines):
        m = re.match(r"\s+id: '([A-Z]\d+)',", l)
        if m and m.group(1) in want:
            st = None
            for j in range(i, min(i + 40, len(lines))):
                if 'statement' in lines[j]:
                    s = lines[j].split('statement:', 1)[1].strip() or lines[j + 1].strip()
                    st = (j + 1 if lines[j].split('statement:', 1)[1].strip() else j + 2, s[:420])
                    break
                if 'status:' in lines[j]:
                    stat = lines[j].strip()
            print(f"{m.group(1)}\t{path}:{i+1}\tstatement@{st[0]}\t{st[1]}")
