# List rows for how a verified row was told (counts), the T6 map by ruledBy, fandom hosts' total among citations.
import json, sys, collections
D = sys.argv[1]
meta = json.load(open(f'{D}/data/compare_meta.json'))
out = open(f'{D}/rows.jsonl', 'a')
for k, n in meta['verified_status'].items():
    out.write(json.dumps({'part': 'verified', 'source': k, 'table': 'verdict files x chapter_anchors', 'column': 'anchors[].end_chapter / repairs[] (field end_chapter or chapter) vs chapter_anchors.chapter, source', 'rows': n, 'compared_with': None, 'same': None, 'differ': None,
        'rule': 'latest verdict per (series_id, episode) over scripts/ingest/research/batch14..25/out*/*.json, ordered by batch number then path; a repairs[] entry of field end_chapter or chapter overrides that key\'s END; verified = the stored row is source manual and its chapter equals that END', 'examples': None}) + '\n')
m = json.load(open(f'{D}/data/episode_types_map.json'))
by = collections.Counter(); ex = collections.defaultdict(list)
for e in m['entries']:
    by[e['ruledBy']] += e['n']
    if len(ex[e['ruledBy']]) < 3: ex[e['ruledBy']].append(e['seriesId'])
for k, n in by.items():
    out.write(json.dumps({'part': 'verified', 'source': f'ruledBy {k}', 'table': 'lib/rulings/episode-types.ts ENTRIES', 'column': 'value (episode -> type), ruledBy', 'rows': n, 'compared_with': None, 'same': None, 'differ': None,
        'rule': 'episode keys summed over entries with this ruledBy (an episode two entries name counts twice here; the derived EPISODE_TYPE_OVERRIDES holds ' + str(meta['T6_keys']) + ' keys)', 'examples': ex[k]}) + '\n')
fand = 0; tot = 0; hosts = 0
for l in open(f'{D}/rows.jsonl'):
    r = json.loads(l)
    if r['part'] == 'list' and r['table'].startswith('verdict files') and r['source'] != '(not a URL)':
        tot += r['rows']; fand += r['rows'] if r['source'].endswith('fandom.com') else 0
print('top-40 hosts total', tot, 'fandom in top 40', fand, json.dumps(by))
# citation families over every cited URL (all hosts, not only the top 40)
import glob, re
R = '/Users/sean/Projects/mangamapper/scripts/ingest/research'
c = collections.Counter()
for f in glob.glob(R + '/batch*/out*/*.json'):
    d = json.load(open(f))
    for sec in ('anchors', 'repairs', 'type_corrections'):
        for a in d.get(sec) or []:
            for s in a.get('sources') or []:
                if isinstance(s, str):
                    mm = re.match(r'https?://([^/]+)', s.strip())
                    if mm:
                        h = mm.group(1).lower()
                        c['*.fandom.com' if h.endswith('fandom.com') else '*.wikipedia.org' if h.endswith('wikipedia.org') else 'animefillerguide.com' if 'animefillerguide' in h else 'animefillerlist.com' if 'animefillerlist' in h else 'every other host'] += 1
for k, n in c.most_common():
    out.write(json.dumps({'part': 'list', 'source': k, 'table': 'verdict files (scripts/ingest/research/batch*/out*/*.json)', 'column': 'anchors[].sources, repairs[].sources, type_corrections[].sources (family of host)', 'rows': n, 'compared_with': None, 'same': None, 'differ': None,
        'rule': f'cited URLs grouped by host family, of {sum(c.values())} cited URLs', 'examples': None}) + '\n')
