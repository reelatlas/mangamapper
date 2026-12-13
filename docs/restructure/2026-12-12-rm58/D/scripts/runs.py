# Count ingest_runs (last 30 days) by job, status, hour; job told from source + note.
import json, sys, collections
path = sys.argv[1]
rows = [json.loads(l) for l in open(path) if l.strip().startswith('{')]
def job(r):
    n = (r.get('note') or '')
    s = r['source']
    if 'edge afl refresh' in n: return 'refresh-afl'
    if 'edge afg refresh' in n: return 'refresh-afg'
    if 'edge mu refresh' in n: return 'refresh-mu'
    if 'edge discovery refresh' in n: return 'refresh-discovery'
    if n.startswith('anilist refresh'): return 'refresh-anilist'
    return f'other:{s}'
by = collections.defaultdict(collections.Counter)
hours = collections.defaultdict(collections.Counter)
days = collections.defaultdict(set)
fails = collections.defaultdict(list)
for r in rows:
    j = job(r); by[j][r['status']] += 1
    hours[j][r['started_at'][11:13]] += 1
    days[j].add(r['started_at'][:10])
    if r['status'] != 'ok': fails[j].append((r['id'], r['started_at'][:16], r['status'], (r.get('note') or '')[:140]))
print('total', len(rows), 'first', rows[0]['started_at'][:16], 'last', rows[-1]['started_at'][:16])
for j in sorted(by):
    print(f"JOB {j} | runs {sum(by[j].values())} | status {dict(by[j])} | days {len(days[j])} | hours {dict(hours[j].most_common(4))}")
for j in sorted(fails):
    for f in fails[j][:8]: print('FAIL', j, *f, sep=' | ')
    if len(fails[j])>8: print('FAIL', j, f'... {len(fails[j])} in all')
# non-cron notes sample
oth = [r for r in rows if job(r).startswith('other')]
for r in oth[:15]: print('OTHER', r['id'], r['source'], r['status'], r['started_at'][:16], (r.get('note') or '')[:120], sep=' | ')
