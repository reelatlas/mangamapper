# Two additions to C1: (a) the chapter-number SET with every parenthetical dropped; (b) whether the verdict row itself
# cites animefillerguide.com, split by agree / differ on END (is the agreement independent of AFG?).
import json, sys, re, glob, collections
D = sys.argv[1]; R = '/Users/sean/Projects/mangamapper/scripts/ingest/research'
sys.path.insert(0, D + '/scripts')
from afgindex import load
# hosts cited per verdict anchor row (latest verdict wins, same order as verdicts.py)
files = sorted(glob.glob(f'{R}/batch*/out*/*.json'), key=lambda f: (int(re.search(r'batch(\d+)', f).group(1)), f))
cites = {}
for f in files:
    d = json.load(open(f))
    for a in d.get('anchors') or []:
        if isinstance(a.get('episode'), (int, float)) and a.get('end_chapter') is not None:
            e = a['episode']; e = int(e) if float(e).is_integer() else e
            cites[(d['series_id'], e)] = ' '.join(s for s in (a.get('sources') or []) if isinstance(s, str)) + ' ' + str(a.get('note') or '') + ' ' + str(a.get('why') or '')
exec(open(D + '/scripts/compare.py').read().split('# ---- C1')[0].split("rows = []")[0])  # reuse the joins of compare.py (no rows written)
def parse_loose(s):
    if s is None: return None
    s = re.sub(r'\([^)]*\)', '', str(s)); out = set()
    for tok in s.split(','):
        tok = tok.strip()
        if not tok: continue
        if re.fullmatch(r'\d+(\.\d+)?', tok): out.add(float(tok))
        elif re.fullmatch(r'(\d+)\s*[-–]\s*(\d+)', tok):
            a, b = map(int, re.split(r'\s*[-–]\s*', tok)); out |= {float(i) for i in range(a, b + 1)}
        else: return None
    return out or None
s = dd = x = 0; dis = []; cit = collections.Counter()
for k, v in verified.items():
    c = afg.get(k)
    if not c or not [y for y in c['chapters'] if float(y).is_integer()]: continue
    ml = [y for y in c['chapters'] if float(y).is_integer()]
    endsame = float(max(ml)) == float(v['end'])
    txt = cites.get(k)
    cit[('END same' if endsame else 'END differs', 'no anchors[] row (a repair)' if txt is None else ('cites animefillerguide.com' if 'animefillerguide' in txt else 'does not cite it'))] += 1
    vs = parse_loose(v.get('ca'))
    if vs is None: x += 1; continue
    if set(float(y) for y in c['chapters']) == vs: s += 1
    else:
        dd += 1; a = anchors[k]
        dis.append({'key': [k[0], k[1]], 'afg_cell_chapters': c['chapters'], 'verdict': {'end_chapter': v['end'], 'start_chapter': v.get('start'), 'chapters_adapted': v.get('ca'), 'file': v['file']}, 'stored_anchor': {'chapter': a['chapter'], 'start_chapter': a['start_chapter'], 'chapters_adapted': a['chapters_adapted']}})
seen = collections.Counter(); ex = []
for d in sorted(dis, key=lambda d: (d['key'][0], d['key'][1])):
    if seen[d['key'][0]] < 2: ex.append(d); seen[d['key'][0]] += 1
    if len(ex) == 10: break
out = open(f'{D}/rows.jsonl', 'a')
out.write(json.dumps({'part': 'comparison', 'source': 'animefillerguide.com chart (chapter numbers, notes dropped)', 'table': 'ingest_afg_pages', 'column': 'raw.episodes[].chapters', 'rows': s + dd,
  'compared_with': 'the verified rows of the END comparison, the verdict chapters_adapted', 'same': s, 'differ': dd,
  'rule': f"same key; every '(...)' removed from the verdict's chapters_adapted first (page notes, scene notes), then split on commas, 'a-b' expanded, bare numbers kept; a cell with any other token left out ({x} left out); same = the two chapter-number SETS equal", 'examples': ex}) + '\n')
for (e, c2), n in sorted(cit.items()):
    out.write(json.dumps({'part': 'copy', 'source': 'research verdict anchors[] citing animefillerguide.com', 'table': 'verdict files', 'column': 'anchors[].sources + note + why (text searched for "animefillerguide")', 'rows': n,
      'compared_with': 'animefillerguide.com chart END on the same verified row', 'same': n if e == 'END same' else None, 'differ': n if e == 'END differs' else None,
      'rule': f"verified rows with an AFG cell, class: {e} / the verdict row {c2}", 'examples': None}) + '\n')
print('loose set', s, dd, x); print(dict(cit))
