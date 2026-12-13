import json, os
BASE = '/private/tmp/claude-501/s/222588466362/scratchpad/classify'
OUT = BASE + '/cases-b/groups.jsonl'
CASES = {}
for l in open(BASE + '/input/cases-b.jsonl'):
    c = json.loads(l); CASES[c['case']] = c
def P(what, adapts, quote, work=None, ch=None, mk='none', mw='not_said', am='not_said', ft='not_said', ew=None, tr='not_said', cp='not_said'):
    return dict(what=what, adapts=adapts, work=work, chapters=ch, measure_kind=mk, measure_words=mw, amount=am,
                first_time=ft, elsewhere=ew, treatment=tr, carries_plot=cp, quote=quote)
LINES = []
def G(case, eps, parts, db, dec, rules=(), sw='not_said', swq='not_said', st=(), sd='not_said', sq='not_said',
      afl='not_said', afg='not_said', other='not_said', fits=True, unseen=''):
    c = CASES[case]
    pins = {float(e['n']): e['ruled'] for e in c['episodes']}
    ruled = {pins[float(n)] for n in eps}
    assert len(ruled) == 1, (case, eps, ruled)
    ns = []
    for k, bad in (('amount', 'not_said'), ('first_time', 'not_said'), ('treatment', 'not_said'), ('carries_plot', 'not_said')):
        if all(p[{'amount':'amount','first_time':'first_time','treatment':'treatment','carries_plot':'carries_plot'}[k]] == bad for p in parts): ns.append(k)
    if all(p['measure_words'] == 'not_said' for p in parts): ns.append('measure_words')
    if all(not p['chapters'] for p in parts): ns.append('chapters')
    if sw == 'not_said': ns.append('source_weight')
    if not st: ns.append('standing')
    if sd == 'not_said': ns.append('story_depends')
    if afl == 'not_said': ns.append('sources_said.afl')
    if afg == 'not_said': ns.append('sources_said.afg')
    LINES.append(dict(case=case, series=c['series'], episodes=list(eps), ruled=ruled.pop(), parts=parts,
        source_weight=sw, source_weight_quote=swq, standing=[dict(who=w, act=a) for w, a in st],
        story_depends=sd, story_quote=sq, sources_said=dict(afl=afl, afg=afg, other=other),
        decided_by=db, decider=dec, rule_named=list(rules), fits=fits, unseen=unseen, not_said=ns))
def save(tag):
    # rewrite the batch's own file, then rebuild groups.jsonl from all batch files in order
    d = BASE + '/cases-b/scripts/out'; os.makedirs(d, exist_ok=True)
    with open(f'{d}/{tag}.jsonl', 'w') as f:
        for g in LINES: f.write(json.dumps(g, ensure_ascii=False) + '\n')
    with open(OUT, 'w') as f:
        for fn in sorted(os.listdir(d)):
            f.write(open(f'{d}/{fn}').read())
    print(tag, len(LINES), 'groups')
