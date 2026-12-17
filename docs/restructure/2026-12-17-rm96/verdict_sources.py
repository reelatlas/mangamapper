"""RM96 step 1: count the verdicts' own words for a source (read-only).

Reads every JSON under scripts/ingest/research/*/out*/ (recursively) in the repo given as argv[1];
writes verdict-sources.json and verdict-sources.txt beside this script. Run: python3 -I verdict_sources.py <repo>
Groups are by how a lineage string opens (the RULES below, first match wins); nothing is judged.
"""
import collections
import glob
import json
import os
import re
import sys
from urllib.parse import urlsplit

REPO = sys.argv[1]
OUT = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(REPO, 'scripts/ingest/research')

# how a lineage string opens -> group name (lowercased text, first match wins)
RULES = [
    ('fan scan:', r'^fan scan:'),
    ('archive of', r'^archive of'),
    ("Sean's viewing", r"^sean's viewing"),
    ("read in Sean's browser", r"^read in sean's browser"),
    ('subtitles:', r'^(subtitles:|subf2m)'),
    ("second reader's page", r"^second reader"),
    ('Wikipedia, by name', r'^(en\.wikipedia|english wikipedia|wikipedia|ja\.wikipedia|japanese wikipedia|en-wp|ja-wp|it\.wikipedia)'),
    ('a fan wiki, by its host', r'^(fan wiki|[a-z0-9.\-]*fandom|[a-z0-9.\-]*wiki\.com|kamisamahajimemashita)'),
    ('licensor, publisher or broadcaster', r'^(licensor|publisher\'s|comico\'s split|same booklive|official site|the tv anime|golden kamuy anime official|bandai channel|fuji tv|nippon tv|coamix|kadokawa|shogakukan|tvアニメ|viz media)'),
    ('a write-up, review or recap, by its name', r'^(lost in anime|wrong every time|in asian spaces|anime news network|allyouranime|perry-r|dancing-shigeko|programming-cafe|rumic world|comicbook\.com|anime! anime!)'),
    ('TheTVDB', r'^thetvdb'),
    ('Anime Filler List', r'^anime filler list'),
    ("MangaDex's API", r'^mangadex'),
]


def group_of(s):
    t = s.strip().lower()
    for name, rx in RULES:
        if re.match(rx, t):
            return name
    return 'other'


def host_of(url):
    try:
        h = urlsplit(url.strip()).netloc.lower()
    except ValueError:
        return '(unparsed)', None
    archived = None
    m = re.match(r'https?://web\.archive\.org/web/[^/]+/(.+)$', url.strip())
    if m:
        inner = m.group(1)
        if not inner.startswith('http'):
            inner = 'http://' + inner
        archived = urlsplit(inner).netloc.lower()
    return h or '(no host)', archived


files = sorted(f for f in glob.glob(os.path.join(RES, '*/out*/**/*.json'), recursive=True))
folders = collections.Counter(os.path.relpath(f, RES).split('/')[0] + '/' + os.path.relpath(f, RES).split('/')[1] for f in files)

entries = []  # (file, batch, url, lineage or None, tier or None)
refused = []  # (file, refused url, before url)
lineage_strings = []  # (file, lineage)

for f in files:
    rel = os.path.relpath(f, RES)
    batch = rel.split('/')[0]
    d = json.load(open(f, encoding='utf-8'))

    def walk(o):
        if isinstance(o, dict):
            if 'refused' in o and isinstance(o.get('refused'), str):
                refused.append((rel, o['refused'], o.get('before')))
            for k, v in o.items():
                if k in ('sources', 'citations') and isinstance(v, list):
                    for s in v:
                        if isinstance(s, str):
                            entries.append((rel, batch, s, None, None))
                        elif isinstance(s, dict) and isinstance(s.get('url'), str):
                            entries.append((rel, batch, s['url'], s.get('lineage'), s.get('tier')))
                            if isinstance(s.get('lineage'), str):
                                lineage_strings.append((rel, s['lineage']))
                        # dict sources are not walked again below for 'sources' keys
                elif k != 'sources':
                    walk(v)
        elif isinstance(o, list):
            for x in o:
                walk(x)

    walk(d)

# lineage groups
groups = collections.defaultdict(lambda: {'entries': 0, 'strings': set(), 'files': set()})
for rel, s in lineage_strings:
    g = groups[group_of(s)]
    g['entries'] += 1
    g['strings'].add(s)
    g['files'].add(rel)
opening2 = collections.Counter(' '.join(s.split()[:2]) for _, s in lineage_strings)

# hosts
hosts = collections.defaultdict(lambda: {'entries': 0, 'files': set(), 'batches': collections.Counter(), 'kinds': collections.Counter(), 'archived': collections.Counter()})
for rel, batch, url, lin, tier in entries:
    h, arch = host_of(url)
    r = hosts[h]
    r['entries'] += 1
    r['files'].add(rel)
    r['batches'][batch] += 1
    if arch:
        r['archived'][arch] += 1
    if isinstance(lin, str):
        r['kinds']['lineage: ' + group_of(lin)] += 1
    elif isinstance(tier, str):
        r['kinds']['tier: ' + tier] += 1
    else:
        r['kinds']['(no kind written)'] += 1

archived_hosts = collections.Counter()
for rel, batch, url, lin, tier in entries:
    _, arch = host_of(url)
    if arch:
        archived_hosts[arch] += 1

tiers = collections.Counter(t for _, _, _, _, t in entries if isinstance(t, str))
refused_hosts = collections.Counter(host_of(u)[0] for _, u, _ in refused)

ranked = sorted(hosts.items(), key=lambda kv: (-kv[1]['entries'], kv[0]))

summary = {
    'folders_read': dict(sorted(folders.items())),
    'verdict_files': len(files),
    'source_entries': len(entries),
    'source_entries_with_lineage': len(lineage_strings),
    'distinct_lineage_strings': len({s for _, s in lineage_strings}),
    'files_with_lineage': len({r for r, _ in lineage_strings}),
    'distinct_hosts': len(hosts),
    'lineage_groups': {k: {'entries': v['entries'], 'distinct': len(v['strings']), 'files': len(v['files'])} for k, v in sorted(groups.items(), key=lambda kv: -kv[1]['entries'])},
    'lineage_other_strings': sorted(groups['other']['strings']) if 'other' in groups else [],
    'discovery_tiers': dict(tiers.most_common()),
    'refused_records': len(refused),
    'refused_hosts': dict(refused_hosts.most_common()),
    'archived_hosts': dict(archived_hosts.most_common()),
    'hosts_top60': [
        {'host': h, 'entries': r['entries'], 'files': len(r['files']), 'batches': dict(r['batches'].most_common()),
         'kinds': dict(r['kinds'].most_common()), 'archived': dict(r['archived'].most_common(5))}
        for h, r in ranked[:60]
    ],
    'fandom_total': {'hosts': sum(1 for h in hosts if h.endswith('.fandom.com')), 'entries': sum(r['entries'] for h, r in hosts.items() if h.endswith('.fandom.com')), 'files': len(set().union(*[r['files'] for h, r in hosts.items() if h.endswith('.fandom.com')]))},
    'no_host_samples': sorted({u[:120] for _, _, u, _, _ in entries if host_of(u)[0] in ('(no host)', '(unparsed)')})[:15],
    'hosts_rest': {'hosts': len(ranked) - 60, 'entries': sum(r['entries'] for _, r in ranked[60:])},
}
json.dump(summary, open(os.path.join(OUT, 'verdict-sources.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

with open(os.path.join(OUT, 'verdict-sources.txt'), 'w', encoding='utf-8') as w:
    for k in ('verdict_files', 'source_entries', 'source_entries_with_lineage', 'distinct_lineage_strings', 'files_with_lineage', 'distinct_hosts', 'refused_records'):
        w.write(f'{k}: {summary[k]}\n')
    w.write('\nfolders: ' + json.dumps(summary['folders_read']) + '\n\nlineage groups (entries / distinct strings / files)\n')
    for k, v in summary['lineage_groups'].items():
        w.write(f"  {v['entries']:5} {v['distinct']:4} {v['files']:3}  {k}\n")
    w.write('\nopening two words of lineage\n')
    for k, v in opening2.most_common(40):
        w.write(f'  {v:5}  {k}\n')
    w.write('\nother lineage strings\n')
    for s in summary['lineage_other_strings']:
        w.write('  - ' + s[:200] + '\n')
    w.write('\ndiscovery tiers: ' + json.dumps(summary['discovery_tiers'], ensure_ascii=False) + '\n')
    w.write('\nrefused hosts: ' + json.dumps(summary['refused_hosts']) + '\n')
    w.write('\narchived hosts: ' + json.dumps(summary['archived_hosts']) + '\n')
    w.write('\nhosts (entries / files)\n')
    for i, row in enumerate(summary['hosts_top60'], 1):
        w.write(f"{i:3} {row['entries']:5} {row['files']:4}  {row['host']}  batches={json.dumps(row['batches'])}  kinds={json.dumps(row['kinds'])}  archived={json.dumps(row['archived'])}\n")
    w.write(f"rest: {summary['hosts_rest']}\n")
    w.write(f"fandom total: {summary['fandom_total']}\n")
    w.write('no-host samples: ' + json.dumps(summary['no_host_samples'], ensure_ascii=False) + '\n')
print(open(os.path.join(OUT, 'verdict-sources.txt'), encoding='utf-8').read())
