import json, re, glob, collections

BASE = '/private/tmp/claude-501/s/012739196640/scratchpad/'


def jl(name):
    return [json.loads(l) for l in open(BASE + 'plain/' + name)]


SPAN = re.compile(r'^\s*(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*$')


def parse_plain(s):
    """numbers of a plain sentence ('2-3', '9, 17-18', '61; 105'); None if not plain"""
    if s is None or not s.strip():
        return None
    out = []
    for part in re.split(r'[,;]', s):
        m = SPAN.match(part)
        if not m:
            return None
        a = float(m.group(1)); b = float(m.group(2)) if m.group(2) else a
        if b < a or b - a > 400:
            return None
        if a.is_integer() and b.is_integer():
            out += [float(x) for x in range(int(a), int(b) + 1)]
        else:
            out += [a] if a == b else [a, b]
    return out


def load():
    pages = [p for p in jl('afg-pages.jsonl')]
    anchors = collections.defaultdict(dict)
    for a in jl('anchors-all.jsonl'):
        anchors[a['series_id']][a['episode']] = a
    series = jl('series-all.jsonl')
    lists = collections.defaultdict(dict)
    for f in glob.glob(BASE + 'second/all/*.json'):
        d = json.load(open(f))
        for L in d['lists']:
            lists[d['series_id']][L['episode']] = L
    eps = collections.defaultdict(dict)
    for e in jl('episodes-all.jsonl'):
        eps[e['series_id']][e['number']] = e['type']
    return pages, anchors, series, lists, eps
