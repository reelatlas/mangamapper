"""Check MADB-derived numbers against a saved independent list.
usage: python3 -I check.py <series.csv> <list.csv> <N last main chapter> <out_sample.csv> <out_align.csv>
Reads saved files only."""
import csv, difflib, re, sys, unicodedata

madb_f, list_f, N, out_s, out_a = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], sys.argv[5]
rows = list(csv.DictReader(open(madb_f)))
lst = {}
for r in csv.DictReader(open(list_f)):
    lst.setdefault(int(r['number']), r['ja_title'])

def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = re.sub(r'^(BATTLE\s*\.?\s*\d+|\d+\s*[:：]?|LAST BATTLE)\s*', '', s)
    return re.sub(r'[\s!?！？.…・、。「」『』〜~\-ー―:：]', '', s)

def sim(a, b):
    a, b = norm(a), norm(b)
    return difflib.SequenceMatcher(None, a, b).ratio() if a and b else 0.0

counted = [r for r in rows if r['ordinal'] != '']
# full alignment: best-matching list number within +-15 of the derived number
with open(out_a, 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['issue', 'madb_title', 'ordinal', 'printed', 'derived', 'best_list_number', 'best_list_title', 'score',
                'list_title_at_derived', 'score_at_derived'])
    off = 0
    for r in counted:
        d = int(r['derived'])
        cands = [(sim(r['chapter_title'], lst.get(n, '')), n) for n in range(max(1, d - 15), d + 16)]
        sc, n = max(cands)
        sd = sim(r['chapter_title'], lst.get(d, ''))
        if sd >= sc - 1e-9:
            n, sc = d, sd
        w.writerow([r['magazine_issue'], r['chapter_title'], r['ordinal'], r['printed_number'], d, n,
                    lst.get(n, ''), round(sc, 2), lst.get(d, ''), round(sd, 2)])

# the twenty-point check
pts = sorted({round(1 + k * (N - 1) / 19) for k in range(20)})
by_ord = {int(r['ordinal']): r for r in counted}
by_der = {}
for r in counted:
    by_der.setdefault(int(r['derived']), r)
agree_o = agree_d = 0
with open(out_s, 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['n', 'list_title', 'madb_by_pure_order', 'score_order', 'madb_by_derived', 'score_derived',
                'issue_by_derived'])
    for n in pts:
        ro, rd = by_ord.get(n), by_der.get(n)
        so = sim(ro['chapter_title'], lst.get(n, '')) if ro else 0
        sd = sim(rd['chapter_title'], lst.get(n, '')) if rd else 0
        agree_o += so >= 0.5
        agree_d += sd >= 0.5
        w.writerow([n, lst.get(n, ''), ro['chapter_title'] if ro else '(none)', round(so, 2),
                    rd['chapter_title'] if rd else '(none)', round(sd, 2), rd['magazine_issue'] if rd else ''])
print(madb_f, 'points', len(pts), 'agree by pure order (score>=0.5)', agree_o, 'agree by derived', agree_d)
