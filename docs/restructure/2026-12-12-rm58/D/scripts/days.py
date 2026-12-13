# Per cron job: days with a run at its cron hour:minute (ok or killed), and the days with none.
import json, sys, datetime
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip().startswith('{')]
jobs = {'refresh-anilist': ('anilist', '08:10'), 'refresh-afg': ('afg', '09:20'), 'refresh-mu': ('resolve', '09:50'), 'refresh-discovery': ('anilist', '10:30')}
start = datetime.date(2026, 11, 12); end = datetime.date(2026, 12, 12)
for j, (src, hm) in jobs.items():
    hit = {}
    for r in rows:
        if r['source'] == src and r['started_at'][11:16] == hm:
            hit.setdefault(r['started_at'][:10], []).append(r['status'])
    want = [start + datetime.timedelta(d) for d in range((end - start).days + 1)]
    if j == 'refresh-discovery': want = [d for d in want if d.weekday() == 6]
    missing = [str(d) for d in want if str(d) not in hit]
    st = {}
    for v in hit.values():
        for s in v: st[s] = st.get(s, 0) + 1
    print(f"CRON {j} | at {hm} UTC source {src} | days expected {len(want)} | days with a run {len([d for d in want if str(d) in hit])} | status {st} | missing {missing}")
afl = [r for r in rows if r['source'] == 'afl']
print(f"CRON refresh-afl | runs at :40 {sum(1 for r in afl if r['started_at'][14:16]=='40')} of {len(afl)} afl rows | status {dict((s, sum(1 for r in afl if r['status']==s)) for s in set(r['status'] for r in afl))}")
