# The AFG chart cell for each (series_id, episode): series_external_ids(source='afg') maps a series to its AFG page;
# the page's parsed chart rows (ingest_afg_pages.raw.episodes[]) are keyed by their own `number`.
import json, collections
def load(D, n): return [json.loads(l) for l in open(f'{D}/data/{n}.jsonl')]
def afg_cells(D):
    pages = {r['slug']: r for r in load(D, 'ingest_afg_pages')}
    m = {}
    for e in load(D, 'series_external_ids'):
        if e['source'] == 'afg': m[e['series_id']] = e['external_id']
    cells = {}
    for sid, slug in m.items():
        p = pages.get(slug)
        if not p: continue
        for e in p['raw'].get('episodes') or []:
            cells[(sid, e['number'])] = e
    return cells, m, pages
