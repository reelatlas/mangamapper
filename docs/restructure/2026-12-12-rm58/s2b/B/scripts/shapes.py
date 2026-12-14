# Classify every stored entry of a chapter list. Entry split = lib/sliver.ts allSegments:
#   split(/[,;](?![^()]*\))|\s·\s/), trim, drop empty.
import json, re, sys, collections
SPLIT = re.compile(r'[,;](?![^()]*\))|\s·\s')
NUM = r'\d+(?:\.\d+)?'
RULES = [  # first match wins, tested on the whole entry
  ('bare chapter',            re.compile(rf'^{NUM}$')),
  ('range',                   re.compile(rf'^{NUM}\s*[-–]\s*{NUM}$')),
  ('unit word + number',      re.compile(rf"^[A-Za-z][\w'’.-]*\s+{NUM}(?:\s*[-–]\s*{NUM})?$")),
  ('volume-space (T24)',      re.compile(r'^v(?:ol\.?|olume)?\s*\d+\b', re.I)),
  ('number + page parenthetical', re.compile(rf"^{NUM}(?:\s*[-–]\s*{NUM})?\s*\((?:[^()]*\b(?:pp?\.|pages?|p\s*\d)[^()]*)\)$", re.I)),
  ('number + worded parenthetical', re.compile(rf'^{NUM}(?:\s*[-–]\s*{NUM})?\s*\([^()]*\)$')),
  ('number + words',          re.compile(rf'^(?:[A-Za-z][\w\'’.-]*\s+)?{NUM}\b.*\S')),
  ('free prose',              re.compile(r'.')),
]
def classify(e):
    for name, rx in RULES:
        if rx.search(e): return name
def run(path, col):
    rows = [json.loads(l) for l in open(path)]
    c = collections.Counter(); ex = collections.defaultdict(list); rowsw = collections.Counter(); nrows = 0; total = 0
    for r in rows:
        v = r.get(col)
        if v is None or not str(v).strip(): continue
        nrows += 1
        seen = set()
        for e in [x.strip() for x in SPLIT.split(str(v)) if x and x.strip()]:
            k = classify(e); c[k] += 1; total += 1; seen.add(k)
            if len(ex[k]) < 3 and e not in ex[k]: ex[k].append(e)
        for k in seen: rowsw[k] += 1
    worded = {'number + page parenthetical','number + worded parenthetical','number + words','free prose','volume-space (T24)'}
    rows_worded = sum(1 for r in rows if r.get(col) and str(r[col]).strip() and any(classify(e.strip()) in worded for e in SPLIT.split(str(r[col])) if e and e.strip()))
    return dict(file=path, column=col, rows_with_list=nrows, entries=total, shapes={k: dict(entries=c[k], rows=rowsw[k], examples=ex[k]) for k,_ in RULES}, rows_with_any_worded=rows_worded)
if __name__ == '__main__':
    print(json.dumps(run(sys.argv[1], sys.argv[2]), ensure_ascii=False, indent=1))
