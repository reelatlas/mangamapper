import json, sys, collections
sys.path.insert(0, '/private/tmp/claude-501/s/012739196640/scratchpad/calib')
from common import *

pages, anchors, series, lists, eps = load()
best = json.load(open(BASE + 'calib/matched.json'))
P = {p['slug']: p for p in pages}
RESEARCHED = ('manual', 'wiki')


def runs(chs):
    out = []
    for c in chs:
        if out and c - out[-1][-1] <= 1 and (c - out[-1][-1] == 1 or c == out[-1][-1]):
            out[-1].append(c)
        elif out and not c.is_integer() and c - out[-1][-1] < 1:
            out[-1].append(c)
        elif out and not out[-1][-1].is_integer() and c - out[-1][-1] <= 1:
            out[-1].append(c)
        else:
            out.append([c])
    return out


def side(sid, ep, c):
    """(class, detail, qualified, sentence, source) for chapter c at catalog episode ep"""
    a = anchors[sid].get(ep)
    if a is None:
        return ('no catalog row', '', False, None, None)
    src = a['source']; s = a['chapters_adapted']
    if src not in RESEARCHED:
        return ('not researched', src, False, s, src)
    L = lists[sid].get(ep)
    if L is not None:
        if L['outcome'] != 'rows':
            return ('unsettled', L['outcome'], False, L['sentence'], src)
        rs = [r for r in L['rows'] if r['chapter'] is not None and float(r['chapter']) == c and not r.get('work')]
        if not rs:
            return ('not listed', '', False, L['sentence'], src)
        live = [r for r in rs if not r['reshown']] or rs
        if all(r['reshown'] for r in rs):
            return ('re-shown', '', True, L['sentence'], src)
        ext = [r['extent'] for r in live]
        pages_ = [r for r in live if r['pages_from'] is not None]
        qual = any(e != 'whole' for e in ext) or bool(pages_)
        if 'whole' in ext or 'shortened' in ext:
            return ('whole', 'shortened' if 'shortened' in ext and 'whole' not in ext else '', qual, L['sentence'], src)
        if 'partially_adapted' in ext:
            if pages_ and all(r['extent'] == 'partially_adapted' and r['pages_from'] is not None for r in live):
                n = sum((r['pages_to'] if r['pages_to'] is not None else r['pages_from']) - r['pages_from'] + 1 for r in pages_)
                return ('scrap' if n <= 5 else 'part', f'{n}pp', True, L['sentence'], src)
            return ('part', '', True, L['sentence'], src)
        if 'few_pages' in ext:
            return ('scrap', 'few_pages', True, L['sentence'], src)
        if 'moved_scene' in ext:
            return ('moved', '', True, L['sentence'], src)
        return ('other:' + ','.join(ext), '', True, L['sentence'], src)
    nums = parse_plain(s)
    if nums is None:
        return ('unread' if s else 'empty sentence', '', False, s, src if s else 'manual-empty')
    return ('whole' if c in nums else 'not listed', 'bare', False, s, src)


inst = []
odd = collections.Counter()
stale = collections.Counter()
copy = collections.Counter()
allshape = collections.Counter()
for sid, (slug, agree, how, nafg, nman) in best.items():
    chart = [e for e in sorted(P[slug]['episodes'], key=lambda e: e['n']) if e['ch'] and e['type'] != 'filler']
    for e in P[slug]['episodes']:
        if not e['ch']: continue
        a = anchors[sid].get(e['n'])
        cs = sorted(set(float(c) for c in e['ch']))
        if a and a['source'] == 'afg':
            stale['afg same' if sorted(set(parse_plain(a['chapters_adapted']) or [])) == cs else 'afg differs'] += 1
        elif a and a['source'] in RESEARCHED:
            n = parse_plain(a['chapters_adapted'])
            k = 'manual has file' if e['n'] in lists[sid] else ('manual plain' if n is not None else 'manual other')
            if n is not None and k == 'manual plain':
                k += ' = chart' if sorted(set(n)) == cs else ' != chart'
            copy[k] += 1
        elif a is None:
            stale['no catalog row'] += 1
        else:
            stale[a['source']] += 1
    for i in range(1, len(chart)):
        p, q = chart[i - 1], chart[i]
        pc = sorted(set(float(c) for c in p['ch'])); qc = sorted(set(float(c) for c in q['ch']))
        pmax = max(pc); R = runs(qc); mi = max(range(len(R)), key=lambda j: (len(R[j]), j)); main = R[mi]
        found = []
        rs_ = any((anchors[sid].get(x['n']) or {}).get('source') in RESEARCHED for x in (p, q))
        tag = ' (a side researched)' if rs_ else ' (neither researched)'
        if pc == qc:
            found = [('S5', c, None) for c in qc]
        else:
            O = [c for c in main if c in pc]
            if O:
                k = len(O)
                if O == main[:k] and O[-1] == pmax:
                    shape = 'S1' if k == 1 else ('S2' if k == 2 else 'S3')
                    found += [(shape, c, j) for j, c in enumerate(O)]
                else:
                    odd['main run overlaps not at its head' + tag] += 1
            elif main[0] < pmax:
                odd['main run starts below prev max, not shared' + tag] += 1
            for r in R[:mi] + R[mi + 1:]:
                for c in r:
                    if c < pmax:
                        before = [x for x in chart[:i] if c in [float(y) for y in x['ch']]]
                        if before:
                            found.append(('S4a', c, before[-1]['n']))
                        else:
                            # the latest earlier catalog episode whose record lists c
                            ep0 = None
                            for e2 in sorted(anchors[sid], reverse=True):
                                if e2 >= q['n']: continue
                                cl = side(sid, e2, c)[0]
                                if cl not in ('not listed', 'no catalog row', 'unread', 'empty sentence', 'unsettled'):
                                    if cl == 'not researched' and c not in (parse_plain(anchors[sid][e2]['chapters_adapted']) or []):
                                        continue
                                    ep0 = e2; break
                            found.append(('S4b', c, ep0))
                    elif c == pmax:
                        found.append(('S1', c, 'apart'))
            if len(R) == 1 and max(main) < pmax:
                odd['whole row behind prev max' + tag] += 1
        for shape, c, extra in found:
            if shape in ('S4a', 'S4b'):
                e_early = extra
            else:
                e_early = p['n']
            early = side(sid, e_early, c) if e_early is not None else ('nowhere earlier', '', False, None, None)
            late = side(sid, q['n'], c)
            allshape[shape] += 1
            if early[4] not in RESEARCHED and late[4] not in RESEARCHED:
                if 'manual-empty' in (early[4], late[4]): odd['instance dropped: researched side has no sentence'] += 1
                continue
            pl = None
            if e_early is not None:
                ce = [x for x in P[slug]['episodes'] if x['n'] == e_early]
                pl = ce[0]['ch'] if ce else None
            inst.append({'series': sid, 'shape': shape, 'chapter': c, 'place': extra if shape in ('S2', 'S3') else None,
                         'apart': extra == 'apart', 'ep_early': e_early, 'ep_late': q['n'],
                         'chart_early': pl, 'chart_late': q['ch'], 'chart_prev': p['ch'], 'ep_prev': p['n'],
                         'early': list(early[:3]), 'late': list(late[:3]),
                         'sent_early': early[3], 'sent_late': late[3], 'src_early': early[4], 'src_late': late[4]})

json.dump(inst, open(BASE + 'calib/instances.json', 'w'), indent=1)
print('instances', len(inst), collections.Counter(x['shape'] for x in inst))
print('odd', odd)
print('stale', stale)
print('copy', copy)
print('all shape instances in matched series', allshape)
