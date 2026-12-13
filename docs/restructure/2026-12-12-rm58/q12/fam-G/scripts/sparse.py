"""fam-G: for series whose only open count_mismatch flag is G13's informational shape, does G12's sparse bar hold them now?
AFL classified = len(staged raw.episodes); bar = 60% of AniList total (resolve.ts sparse hold: status not RELEASING)."""
import json, sys
afl = {}
for l in open(sys.argv[1]):
    if l.startswith('{'):
        r = json.loads(l); afl[r['slug']] = len(r['episodes'] or [])
for l in open(sys.argv[2]):
    if l.startswith('{'):
        s = json.loads(l)
        n = afl.get(s['afl_slug'])
        tot = s['total_episodes']
        under = (n is not None and tot is not None and n < tot * 0.6)
        print(f"{s['afl_slug']} status={s['status']} total={tot} aired={s['aired_episodes']} afl_classified={n} under_60pct={under}")
