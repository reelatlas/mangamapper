# The fan wiki (Naruto wiki, held dump) beside AFG's chart and the verified rows: agreement and whose copy.
import json, sys, re, collections
D = sys.argv[1]; sys.path.insert(0, D + '/scripts')
from afgindex import load
exec(open(D + '/scripts/compare.py').read().split('# ---- C1')[0].split("rows = []")[0])
FW = json.load(open(f'{D}/data/fandom_naruto.json'))
def fset(raw):
    toks = [t for t in re.split(r'\s*,\s*', raw.strip().strip(',')) if t]
    return parse_set(', '.join(toks)) if toks else None
fw = {}
for k, v in FW.items():
    s, e = k.rsplit('#', 1); fw[(s, int(e))] = v
FWRULE = ("the Naruto wiki's episode infobox (Infobox/Naruto/Episode) in the held dump of 2026-12-13 (.sources/fandom/naruto, current pages); "
          "key: series naruto-shippuden when |shippuden=Yes, boruto-naruto-next-generations when |boruto anime=Yes, else naruto, and |episode=; "
          "|chapters= split on commas, 'a-b' expanded, bare numbers kept, any other token leaves the row out; END = the highest integer")
def ends(sv): ints = [x for x in sv if float(x).is_integer()]; return max(ints) if ints else None
out = open(f'{D}/rows.jsonl', 'a')
def pick(dis, n=10):
    return sorted(dis, key=lambda d: (d['key'][0], d['key'][1]))[::max(1, len(dis) // n)][:n]
# fandom vs verified
s = d = s2 = d2 = x = 0; dis = []
for k, v in verified.items():
    f = fw.get(k)
    if not f: continue
    fs = fset(f['chapters_raw'])
    if fs is None or ends(fs) is None: x += 1; continue
    ok = float(ends(fs)) == float(v['end'])
    vs = parse_set(v.get('ca'))
    if ok: s += 1
    else: d += 1; dis.append({'key': list(k), 'fandom_chapters_as_stored': f['chapters_raw'], 'fandom_page': f['title'], 'verdict': {'end_chapter': v['end'], 'chapters_adapted': v.get('ca'), 'file': v['file']}})
    if vs is not None: s2 += fs == vs; d2 += fs != vs
for name, a, b, rl, ex in (('END', s, d, 'same = the wiki END numerically equal to the verified END', pick(dis)), ('whole cell', s2, d2, "same = the wiki's set equal to the verdict chapters_adapted set (the strict rule of the AFG whole-cell row)", None)):
    out.write(json.dumps({'part': 'comparison', 'source': f'naruto.fandom.com episode infobox ({name})', 'table': '.sources/fandom/naruto (held dump, not a table)', 'column': '|chapters=', 'rows': a + b,
        'compared_with': 'verified anchor (as in the AFG END row)', 'same': a, 'differ': b, 'rule': FWRULE + f'; {rl}; {x} wiki cells unparseable, left out', 'examples': ex}) + '\n')
print('fandom vs verified END', s, d, 'set', s2, d2, 'x', x)
# AFG vs fandom on every key both give
sE = dE = sS = dS = 0; dis = []; emptyafg = [0]
for k, f in fw.items():
    c = afg.get(k)
    if not c: continue
    fs = fset(f['chapters_raw'])
    if fs is None: continue
    cs = set(float(y) for y in c['chapters'])
    if not cs: emptyafg[0] += 1; continue  # AFG's cell empty (its filler rows): no chapters to compare
    ml = [y for y in c['chapters'] if float(y).is_integer()]
    if ml and ends(fs) is not None:
        if float(max(ml)) == float(ends(fs)): sE += 1
        else: dE += 1
    if cs == fs: sS += 1
    else: dS += 1; dis.append({'key': list(k), 'afg_cell_chapters': c['chapters'], 'fandom_chapters_as_stored': f['chapters_raw']})
out.write(json.dumps({'part': 'comparison', 'source': 'animefillerguide.com chart (whole cell)', 'table': 'ingest_afg_pages', 'column': 'raw.episodes[].chapters', 'rows': sS + dS,
    'compared_with': 'naruto.fandom.com episode infobox |chapters= (held dump), every key both give; neither is a verified row', 'same': sS, 'differ': dS,
    'rule': FWRULE + f"; AFG's cell as a set of numbers (fractions kept); same = the two SETS equal; keys where AFG's cell is empty left out ({emptyafg[0]})", 'examples': pick(dis), 'end_same': sE, 'end_differ': dE}) + '\n')
print('afg vs fandom set', sS, dS, 'END', sE, dE, 'afg empty', emptyafg[0])
# whose copy: verified rows both AFG and the wiki give
cls = collections.Counter(); ex = collections.defaultdict(list)
for k, v in verified.items():
    c = afg.get(k); f = fw.get(k)
    if not c or not f: continue
    fs = fset(f['chapters_raw']); ml = [y for y in c['chapters'] if float(y).is_integer()]
    if fs is None or not ml or ends(fs) is None: continue
    ae, fe, ve = float(max(ml)), float(ends(fs)), float(v['end'])
    same_set = set(float(y) for y in c['chapters']) == fs
    key = ('both right' if ae == ve and fe == ve else 'both wrong, same END' if ae == fe else 'both wrong, different ENDs' if ae != ve and fe != ve else 'AFG right, wiki wrong' if ae == ve else 'wiki right, AFG wrong')
    key2 = key + (' (cells identical as sets)' if same_set else ' (cells differ as sets)')
    cls[key2] += 1
    if len(ex[key2]) < 10 and not key.startswith('both right'):
        ex[key2].append({'key': list(k), 'afg_cell_chapters': c['chapters'], 'fandom_chapters_as_stored': f['chapters_raw'], 'verified_end': v['end'], 'verdict_chapters_adapted': v.get('ca'), 'file': v['file']})
for c2, n in sorted(cls.items()):
    out.write(json.dumps({'part': 'copy', 'source': 'animefillerguide.com chart + naruto.fandom.com infobox (END)', 'table': 'ingest_afg_pages; .sources/fandom/naruto', 'column': 'raw.episodes[].chapters; |chapters=', 'rows': n,
        'compared_with': 'verified anchor END', 'same': None, 'differ': None, 'rule': f'verified rows both give ({sum(cls.values())}); class: {c2}; ENDs as in the rows above', 'examples': ex[c2] or None}) + '\n')
print(dict(cls))
