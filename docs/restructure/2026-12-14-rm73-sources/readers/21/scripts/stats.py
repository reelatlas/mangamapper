"""Whole-run agreement: how many counted rows get the true number by pure issue order and by the derived rule.
The true number for a row is the printed number (after the typo rule) where the record carries one, else the
independent list's number whose title matches (score >= 0.8 in the align file). usage: stats.py series.csv align.csv"""
import csv, sys
rows = [r for r in csv.DictReader(open(sys.argv[1])) if r['ordinal'] != '']
al = list(csv.DictReader(open(sys.argv[2])))
assert len(al) == len(rows)
known = o_ok = d_ok = 0
o_bad_ranges = []
for r, a in zip(rows, al):
    if r['printed_number']:
        t = int(r['printed_number'])
    elif float(a['score']) >= 0.8:
        t = int(a['best_list_number'])
    else:
        continue
    known += 1
    o_ok += int(r['ordinal']) == t
    d_ok += int(r['derived']) == t
    if int(r['ordinal']) != t:
        o_bad_ranges.append((t, int(r['ordinal']) - t))
print(sys.argv[1], 'counted rows', len(rows), 'true number known', known, 'pure order right', o_ok, 'derived right', d_ok)
# offset runs of pure order
runs = []
for t, off in o_bad_ranges:
    if runs and runs[-1][2] == off and t - runs[-1][1] <= 3:
        runs[-1][1] = t
    else:
        runs.append([t, t, off])
print('pure-order offset runs (from ch, to ch, offset):', runs[:30])
