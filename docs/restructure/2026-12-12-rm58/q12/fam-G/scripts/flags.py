"""fam-G: count ingest_flags by status, kind, and the G3 once-key (series_key, kind) among open flags."""
import json, sys, collections

path = sys.argv[1]
rows = []
for line in open(path):
    line = line.strip()
    if not line.startswith('{'):
        continue
    rows.append(json.loads(line))

print('flags total', len(rows))
st = collections.Counter(r['status'] for r in rows)
print('status', dict(sorted(st.items())))

openr = [r for r in rows if r['status'] == 'open']
print('open by kind', dict(collections.Counter(r['kind'] for r in openr).most_common()))
print('open by source', dict(collections.Counter(r['source'] for r in openr).most_common()))

# G3: more than one OPEN flag sharing (series_key, kind)
key = collections.Counter((r['series_key'], r['kind']) for r in openr)
dups = {k: v for k, v in key.items() if v > 1}
print('open (series_key,kind) keys', len(key), 'keys with >1 open flag', len(dups), 'flags in them', sum(dups.values()))
for k, v in sorted(dups.items(), key=lambda x: -x[1])[:8]:
    print('  dup', k[0], k[1], v)

# count_mismatch: what the detail says it is (the G12 / G13 / G29 / G32 meanings share one kind)
def reason(d):
    if not isinstance(d, dict):
        return 'non-dict'
    for k in ('reason', 'kind', 'type', 'why', 'gate'):
        if k in d and isinstance(d[k], str):
            return f'{k}={d[k][:40]}'
    return 'keys=' + ','.join(sorted(d.keys())[:6])

cm = [r for r in rows if r['kind'] == 'count_mismatch']
print('count_mismatch all', len(cm), 'open', sum(1 for r in cm if r['status'] == 'open'))
for k, v in collections.Counter((r['source'], reason(r['detail'])) for r in cm if r['status'] == 'open').most_common(14):
    print('  cm open', k[0], k[1], v)

# open count_mismatch keys that carry flags of more than one meaning
by = collections.defaultdict(set)
for r in cm:
    if r['status'] == 'open':
        by[r['series_key']].add((r['source'], reason(r['detail'])))
mixed = {k: v for k, v in by.items() if len(v) > 1}
print('open count_mismatch series_keys with >1 meaning', len(mixed))
for k, v in list(mixed.items())[:5]:
    print('  mixed', k, sorted(v))

# who closed flags: resolved_at set by status
print('closed with resolved_at', dict(collections.Counter(r['status'] for r in rows if r['resolved_at'])))
