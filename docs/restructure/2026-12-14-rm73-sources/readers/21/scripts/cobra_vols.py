"""Match the 18 Jump Comics volume titles (saved ja.wikipedia wikitext) to MADB Cobra entries.
usage: python3 -I cobra_vols.py wiki/cobra_ja.wikitext cobra.csv"""
import csv, difflib, re, sys, unicodedata
t = open(sys.argv[1]).read()
i = t.index('=== 単行本 ===')
vols = re.findall(r'^\*#\s*「([^」]+)」', t[i:i + 4000], re.M)[:18]
rows = list(csv.DictReader(open(sys.argv[2])))
norm = lambda s: re.sub(r'[\s!！?？●○・【】\[\]]|の巻$', '', re.sub(r'【[^】]*】', '', unicodedata.normalize('NFKC', s)))
for k, v in enumerate(vols, 1):
    best = max(rows, key=lambda r: difflib.SequenceMatcher(None, norm(v), norm(r['chapter_title'])).ratio())
    sc = difflib.SequenceMatcher(None, norm(v), norm(best['chapter_title'])).ratio()
    print(k, v, '|', best['chapter_title'], best['magazine_issue'], 'ordinal', best['ordinal'], round(sc, 2))
