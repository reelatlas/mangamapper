"""Parse saved English Wikipedia chapter-list wikitext into number,japanese_title CSV.
usage: python3 -I enlist.py naruto|kenichi out.csv in1.json [in2.json ...]
Reads saved files only."""
import csv, json, re, sys

kind, out = sys.argv[1], sys.argv[2]
rows = []
for f in sys.argv[3:]:
    t = json.load(open(f))['parse']['wikitext']
    if kind == 'naruto':
        # each volume's ChapterList: '#' items, <li value="N"> sets the number
        for block in re.split(r'\|\s*ChapterList\s*=', t)[1:]:
            block = re.split(r'\n\|\s*[A-Za-z]+\s*=', block)[0]
            n = None
            for line in block.split('\n'):
                if not line.startswith('#'):
                    continue
                m = re.search(r'value="(\d+)"', line)
                n = int(m.group(1)) if m else (n + 1 if n is not None else None)
                j = re.search(r'\{\{nihongo(?:-s)?\|([^|}]*)\|([^|}]*)', line, re.I)
                rows.append((n, j.group(2).strip() if j else '', j.group(1).strip() if j else line.strip(), f))
    else:
        for m in re.finditer(r'^\*\s*Battle\s*0*(\d+)\.?\s*(.*)$', t, re.M | re.I):
            line = m.group(2)
            j = re.search(r'\{\{nihongo\|([^|}]*)\|([^|}]*)', line, re.I)
            rows.append((int(m.group(1)), j.group(2).strip() if j else '', j.group(1).strip() if j else line.strip(), f))
with open(out, 'w', newline='') as fo:
    w = csv.writer(fo)
    w.writerow(['number', 'ja_title', 'en_title', 'source_file'])
    w.writerows(rows)
nums = [r[0] for r in rows if r[0] is not None]
print(kind, 'rows', len(rows), 'numbered', len(nums), 'min', min(nums), 'max', max(nums),
      'dupes', sorted({x for x in nums if nums.count(x) > 1})[:20],
      'gaps', [x for x in range(min(nums), max(nums) + 1) if x not in set(nums)][:20])
