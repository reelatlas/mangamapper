# One line a wiki from the saved siteinfo answers: host, sitename, pages, articles, active users, license.
# usage: python3 -I siteinfo_table.py
import json
D = '/private/tmp/claude-501/s/538199409266/scratchpad/rm58/O/downloads/'
for w, f in [('community', 'cc-siteinfo.json')] + [(x, x + '-siteinfo.json') for x in ['naruto', 'dragonball', 'onepiece', 'rezero', 'gintama']]:
    q = json.load(open(D + f))['query']; s = q['statistics']
    print(f"host {w}.fandom.com sitename {q['general']['sitename']} generator {q['general']['generator']} pages {s['pages']} articles {s['articles']} activeusers {s['activeusers']} license {q['rightsinfo']['text']} {q['rightsinfo']['url']}")
