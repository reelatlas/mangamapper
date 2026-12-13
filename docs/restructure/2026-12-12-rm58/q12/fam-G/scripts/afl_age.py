"""fam-G: age of every staged AFL page against G9/G47 (refresh-afl takes pages older than 6 days; afl_page_stale = older than 8 days).
Counts every staged page, active or not: the active set is not in this table, so the figure is an upper bound."""
import json, sys, datetime, collections

path = sys.argv[1]
now = datetime.datetime(2026, 12, 12, 23, 0, tzinfo=datetime.timezone.utc)
ages = []
for line in open(path):
    if not line.startswith('{'):
        continue
    r = json.loads(line)
    f = datetime.datetime.fromisoformat(r['fetched_at'])
    ages.append(((now - f).total_seconds() / 86400, r['slug']))
ages.sort()
print('pages', len(ages))
print('older than 6 days', sum(1 for a, _ in ages if a > 6))
print('older than 8 days', sum(1 for a, _ in ages if a > 8))
print('oldest', round(ages[-1][0], 1), ages[-1][1])
print('newest', round(ages[0][0], 2), ages[0][1])
b = collections.Counter(int(a) for a, _ in ages)
print('by whole day', dict(sorted(b.items())))
