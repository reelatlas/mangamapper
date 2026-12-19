"""validate.py <contextdir> [out files...]: RM81's verdicts held to PROTOCOL.md's output, mechanically (P13, R25).

For each verdict file in rm81/out/ (or the files named): it parses; its series is a context's; `asks_answered` is
the asks the file's task named (the protocol's wave line: attack-on-titan-a holds the A family, -b the rest, every
other file all of its context's asks), each answered once, in order; every `value_stored` is the context's value,
character for character (JSON compared as JSON); the verdict is one of the four words; a `keep` carries
`value_after` equal to `value_stored`, a `change` a different one, a `retire` its `retire_why`, a
`could_not_settle` its `for_sean`; a `high` names two sources or more, of two lineages or more; no `keep` or
`change` stands on no source. One line a fault; exit 1 on any.

  python3 -I scripts/ingest/research/rm81/validate.py <contextdir>
"""
import glob, json, os, re, sys

ctxdir = sys.argv[1]
files = sys.argv[2:] or sorted(glob.glob('scripts/ingest/research/rm81/out/*.json'))
VERDICTS = {'keep', 'change', 'retire', 'could_not_settle'}
ASK = re.compile(r'^### Ask (\d+): (\S+?),.*\n- value: (.*)$', re.M)


def asks_of(series):
    text = open(os.path.join(ctxdir, f'{series}.md'), encoding='utf-8').read()
    return {int(n): (rule, json.loads(v)) for n, rule, v in ASK.findall(text)}


def task_asks(name, asks):
    if name == 'attack-on-titan-a':
        return [n for n, (r, _) in sorted(asks.items()) if r.startswith('A')]
    if name == 'attack-on-titan-b':
        return [n for n, (r, _) in sorted(asks.items()) if not r.startswith('A')]
    return sorted(asks)


def as_json(v):
    if isinstance(v, str):
        try:
            return json.loads(v)
        except ValueError:
            return v
    return v


faults, tally = [], {}
for path in files:
    name = os.path.basename(path)[:-5]
    try:
        d = json.load(open(path, encoding='utf-8'))
    except ValueError as e:
        faults.append(f'{name}: does not parse ({e})'); continue
    series = d.get('series_id')
    if not series or not os.path.exists(os.path.join(ctxdir, f'{series}.md')):
        faults.append(f'{name}: series_id {series!r} has no context'); continue
    asks = asks_of(series)
    want = task_asks(name, asks)
    got = [r.get('ask') for r in d.get('rulings', [])]
    if d.get('asks_answered') != want:
        faults.append(f'{name}: asks_answered {d.get("asks_answered")} is not the task\'s {want}')
    if got != want:
        faults.append(f'{name}: the rulings answer {got}, not {want}, in order')
    for r in d.get('rulings', []):
        n, v = r.get('ask'), r.get('verdict')
        tally.setdefault(name, {}).setdefault(v, 0)
        tally[name][v] += 1
        if n not in asks:
            faults.append(f'{name} ask {n}: no such ask'); continue
        stored = asks[n][1]
        if as_json(r.get('value_stored')) != stored:
            faults.append(f'{name} ask {n}: value_stored is not the context\'s value')
        if v not in VERDICTS:
            faults.append(f'{name} ask {n}: verdict {v!r}')
        after = as_json(r.get('value_after'))
        if v == 'keep' and after != stored:
            faults.append(f'{name} ask {n}: a keep whose value_after differs from the stored value')
        if v == 'change' and (after is None or after == stored):
            faults.append(f'{name} ask {n}: a change with no new value')
        if v == 'retire' and not (r.get('retire_why') or '').strip():
            faults.append(f'{name} ask {n}: a retire with no retire_why')
        if v == 'could_not_settle' and not (r.get('for_sean') or '').strip():
            faults.append(f'{name} ask {n}: not settled with no for_sean')
        src = r.get('sources') or []
        if v in ('keep', 'change') and not src:
            faults.append(f'{name} ask {n}: a {v} on no source')
        if r.get('confidence') == 'high' and v in ('keep', 'change'):
            lineages = {(s.get('lineage') or s.get('url') or '').split(',')[0].strip().lower() for s in src}
            if len(src) < 2 or len(lineages) < 2:
                faults.append(f'{name} ask {n}: high on {len(src)} source(s), {len(lineages)} lineage(s)')
for name, t in sorted(tally.items()):
    print(f'{name}: ' + ', '.join(f'{k} {t[k]}' for k in sorted(t)))
for f in faults:
    print('  FAULT', f)
print(f'{len(files)} files, {len(faults)} faults')
sys.exit(1 if faults else 0)
