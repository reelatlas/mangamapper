"""validate.py <contextdir> [out files...]: RM81's verdicts held to PROTOCOL.md's output, mechanically (P13, R25).

For each verdict file in rm81/out/ (or the files named): it parses; its series is a context's; `asks_answered` is
the asks the file's task named (the protocol's wave lines: attack-on-titan-a holds the A family, -b the rest; wave 2's
split files hold the asks SPLITS names; a <series>-held file is read against <series>-held.md; every other file all of
its context's asks), each answered once, in order; every `value_stored` is the context's value,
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


# wave 2's splits by episode run (PROTOCOL.md ▸ Waves): neighbors' rulings rest on the same pages, so one agent reads them
SPLITS = {
    'my-hero-academia-a': [7, *range(19, 28), 33, 34, *range(40, 49), 59, 60, 67, 72, 73, 75],
    'my-hero-academia-b': [*range(1, 7), *range(8, 19), 30, 31, 35, 36, 39, 61, 62, 63, 64],
    'my-hero-academia-c': [28, 29, 32, 37, 38, *range(49, 59), 65, 66, 68, 69, 70, 71, 74, 76],
    'naruto-a': [*range(1, 11), 13, 14, *range(16, 25)],
    'naruto-b': [11, 12, 15, *range(25, 46)],
    # wave 3a's positions (PROTOCOL.md ▸ Waves): Naruto Shippuden by episode run, eps 72-302 and 323-478
    'naruto-shippuden-w3-a': [*range(1, 19)],
    'naruto-shippuden-w3-b': [*range(19, 35)],
}


QUESTIONS = {}  # (series, ask) -> its questions, read from a wave 3 context


def asks_of(ctxname):
    if ctxname.endswith('-w3'):
        text = open(os.path.join(ctxdir, f'{ctxname}.md'), encoding='utf-8').read()
        for block in re.split(r'^### Ask ', text, flags=re.M)[1:]:
            QUESTIONS[(ctxname[:-3], int(block.split(':', 1)[0]))] = re.findall(r'^- question \d+: ', block, flags=re.M)
    return _asks_of(ctxname)


def _asks_of(ctxname):
    text = open(os.path.join(ctxdir, f'{ctxname}.md'), encoding='utf-8').read()
    return {int(n): (rule, json.loads(v)) for n, rule, v in ASK.findall(text)}


def task_asks(name, asks):
    if name == 'attack-on-titan-a':
        return [n for n, (r, _) in sorted(asks.items()) if r.startswith('A')]
    if name == 'attack-on-titan-b':
        return [n for n, (r, _) in sorted(asks.items()) if not r.startswith('A')]
    if name in SPLITS:
        return sorted(SPLITS[name])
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
    w3 = '-w3' in name
    if w3 and not os.path.exists(os.path.join(ctxdir, f'{series}-w3.md')):
        faults.append(f'{name}: series {series!r} has no wave 3 context'); continue
    asks = asks_of(f'{series}-w3' if w3 else name if name.endswith('-held') else series)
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
        if w3:
            if v == 'retire':
                faults.append(f'{name} ask {n}: retire is not an answer for a position')
            asked = len(QUESTIONS.get((series, n), []))
            if [a.get('question') for a in (r.get('answers') or [])] != list(range(1, asked + 1)):
                faults.append(f'{name} ask {n}: answers do not cover its {asked} question(s), in order')
            if not (r.get('continue_facts') or '').strip() and v != 'could_not_settle':
                faults.append(f'{name} ask {n}: no continue_facts')
            if v == 'change' and isinstance(after, dict):
                rows = after.get('rows') or []
                bad = [x.get('extent') for x in rows if x.get('extent') not in ('whole', 'shortened', 'partially_adapted', 'moved_scene')]
                if bad:
                    faults.append(f'{name} ask {n}: a row extent outside the list: {bad}')
                if any(x.get('placement') not in (None, 'in_order', 'out_of_order') for x in rows):
                    faults.append(f'{name} ask {n}: a placement outside the list')
                if any(x.get('story_weight') not in (None, 'turning_point', 'main_story', 'side_story', 'glimpse') for x in rows):
                    faults.append(f'{name} ask {n}: a story weight outside the list')
                if any(x.get('story_weight') and not (x.get('note') or '').strip() for x in rows):
                    faults.append(f'{name} ask {n}: a story weight with no reason in the row\'s note')
                if not isinstance(after.get('anchor'), dict) and rows:
                    faults.append(f'{name} ask {n}: rows with no anchor')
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
