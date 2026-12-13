import json, os
PAD = '/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c'
OUT = os.path.join(PAD, 'groups.jsonl')
def P(what, adapts='not_said', quote='not_said', work=None, ch=None, mk='none', mw='not_said', amount='not_said', first='not_said', elsewhere=None, treat='not_said', plot='not_said'):
    return dict(what=what, adapts=adapts, work=work, chapters=ch, measure_kind=mk, measure_words=mw, amount=amount, first_time=first, elsewhere=elsewhere, treatment=treat, carries_plot=plot, quote=quote)
ROWS = []
def G(case, series, eps, ruled, parts, decided_by, decider, sw='not_said', swq='not_said', standing=(), sd='not_said', sq='not_said', afl='not_said', afg='not_said', other='not_said', rules=(), fits=True, unseen='', ns=()):
    nsl = []
    for i, p in enumerate(parts, 1):
        for k in ('adapts', 'measure_words', 'amount', 'first_time', 'treatment', 'carries_plot'):
            if p[k] == 'not_said': nsl.append(f'part {i} ({p["what"][:30]}): {k}')
    if sw == 'not_said': nsl.append('source_weight')
    if not standing: nsl.append('standing')
    if sd == 'not_said': nsl.append('story_depends')
    for k, v in (('afl', afl), ('afg', afg), ('other lists', other)):
        if v == 'not_said': nsl.append('sources_said ' + k)
    nsl += list(ns)
    ROWS.append(dict(case=case, series=series, episodes=list(eps), ruled=ruled, parts=parts, source_weight=sw, source_weight_quote=swq,
        standing=[dict(who=w, act=a) for w, a in standing], story_depends=sd, story_quote=sq, sources_said=dict(afl=afl, afg=afg, other=other),
        decided_by=decided_by, decider=decider, rule_named=list(rules), fits=fits, unseen=unseen, not_said=nsl))
def write():
    cs = {r['case'] for r in ROWS}
    keep = []
    if os.path.exists(OUT):
        keep = [l for l in open(OUT) if l.strip() and json.loads(l)['case'] not in cs]
    with open(OUT, 'w') as f:
        for l in keep: f.write(l if l.endswith('\n') else l + '\n')
        for r in ROWS: f.write(json.dumps(r, ensure_ascii=False) + '\n')
    print('wrote', len(ROWS), 'lines for', sorted(cs), '; kept', len(keep))
