# Recount chapter_anchors.chapters_adapted two other ways, to explain a difference with the 2026-12-14 counts:
#  A: split on commas outside parentheses only (lib/sliver.ts leadingSegment's split), vs allSegments ([,;] and ' · ').
#  B: the reader's own head test (lib/coverage.ts spanContributions): head = entry with everything from the first '(' cut;
#     taken = head matches its range or single pattern; else 'not taken' (prose).
import json, re, sys, collections
rows=[json.loads(l) for l in open(sys.argv[1])]
ALL=re.compile(r'[,;](?![^()]*\))|\s·\s'); COMMA=re.compile(r',(?![^()]*\))')
RANGE=re.compile(r"^(?:[A-Za-z][\w'’.-]*\s+)?(\d+)\s*[-–]\s*(\d+)$"); SINGLE=re.compile(r"^(?:[A-Za-z][\w'’.-]*\s+)?(\d+)(?:\.\d+)?$")
VOL=re.compile(r'^v(?:ol\.?|olume)?\s*(\d+)\b', re.I)
def segs(s, rx): return [x.strip() for x in rx.split(s) if x and x.strip()]
lists=[r['chapters_adapted'] for r in rows if r['chapters_adapted'] and r['chapters_adapted'].strip()]
print('lists', len(lists), 'entries allSegments', sum(len(segs(s,ALL)) for s in lists), 'entries comma-only', sum(len(segs(s,COMMA)) for s in lists))
c=collections.Counter(); rows_worded=0; nested=0; ex=collections.defaultdict(list)
for s in lists:
    w=False
    for e in segs(s, ALL):
        head=re.sub(r'\(.*$','',e).strip(); qual=e[len(head):].strip()
        if VOL.search(e): k='volume-space'
        elif RANGE.match(head) or SINGLE.match(head): k='taken, bare' if not qual else 'taken, worded in parentheses'
        else: k='not taken by the head patterns'
        if k!='taken, bare': w=True
        if re.search(r'\([^()]*\(', e): nested+=1
        c[k]+=1
        if len(ex[k])<3: ex[k].append(e)
    rows_worded+=w
print(dict(c)); print('lists with a non-bare entry', rows_worded, 'entries with nested parentheses', nested)
print(json.dumps(ex, ensure_ascii=False))
