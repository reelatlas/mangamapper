# RM58 worker G: per-series condition table from the saved live data (read only).
# Run: python3 -I conditions.py <folder>   (folder = .../rm58/G)
# Writes <folder>/data/per_series.jsonl and <folder>/data/counts_raw.jsonl; prints the counts.
import json, sys, collections, os

G = sys.argv[1]
D = os.path.join(G, 'data')
def load(n): return [json.loads(l) for l in open(os.path.join(D, n)) if l.strip()]

series = load('series.jsonl'); anchors = load('anchors.jsonl'); eps = load('episodes.jsonl')
flags = load('flags_open.jsonl'); comps = load('components.jsonl'); bounds = load('boundaries.jsonl')
annos = load('annotations.jsonl'); fracs = load('fractionals.jsonl')

# lib/rulings/source-kinds.ts:50-61 — unit per kind; instrument = known kind, not original, unit != none
UNIT = {'manga':'chapter','manhwa':'chapter','manhua':'chapter','webtoon':'chapter','doujinshi':'chapter',
        'light_novel':'volume','web_novel':'volume','novel':'volume',
        'visual_novel':'none','video_game':'none','original':'none','other':'none'}
def instrument(st): return st in UNIT and st != 'original' and UNIT[st] != 'none'

A = collections.defaultdict(list)
for a in anchors: A[a['series_id']].append(a)
E = collections.defaultdict(list)
for e in eps: E[e['series_id']].append(e)
TYPE = {(e['series_id'], e['number']): e['type'] for e in eps}
F = collections.defaultdict(list)
for f in flags: F[f['series_key']].append(f)
C = collections.defaultdict(list)
for c in comps: C[c['series_id']].append(c)
B = collections.defaultdict(list)
for b in bounds: B[b['manga_anilist_id']].append(b)
AN = collections.defaultdict(set)
for a in annos: AN[a['series_id']].add(a['kind'])
FR = collections.defaultdict(list)
for f in fracs:
    if not f.get('disposition'): FR[f['series_id']].append(f)
DERIV = {'afg', 'mu', 'afg-continua'}

def vol_for(s, ch):
    for b in B.get(s['manga_anilist_id'], []):
        if b['chapter_start'] is not None and float(b['chapter_start']) <= float(ch) and (b['chapter_end'] is None or float(ch) <= float(b['chapter_end'])):
            return b['volume']
    return None

rows = []
for s in series:
    sid = s['id']; inst = instrument(s['source_type'])
    an = sorted(A[sid], key=lambda a: a['episode']); last = an[-1] if an else None
    ep = sorted(E[sid], key=lambda e: e['number'])
    r = {'series_id': sid}
    r['anime_finished'] = s['status'] == 'finished'
    r['source_kind_ruled'] = s['source_type'] is not None and s['source_type'] != 'other'
    r['source_finished_where_instrument'] = (not inst) or s['manga_status'] == 'finished'
    r['both_finished'] = r['anime_finished'] and r['source_kind_ruled'] and r['source_finished_where_instrument']
    r['mapping_mode_not_loose_where_instrument'] = (not inst) or s['mapping_mode'] != 'loose'
    full = True
    if inst:
        if s['mapping_mode'] == 'loose': full = False
        elif last is None: full = False
        else: full = last['volume'] is not None or vol_for(s, last['chapter']) is not None
    r['mapping_full_approx'] = full
    r['research_tier_anchor_where_instrument'] = (not inst) or any(a['source'] not in DERIV for a in an)
    r['no_anchor_on_noncanon_row'] = not any(TYPE.get((sid, a['episode'])) not in (None, 'canon', 'mixed') for a in an)
    r['no_derived_fractional_anchor'] = not any(float(a['chapter']) != int(float(a['chapter'])) and a['source'] not in ('manual', 'wiki') for a in an)
    r['asterisk_signed_or_none'] = (not AN[sid]) or s['asterisk_review'] == 'approved'
    r['no_unruled_fractional'] = not FR[sid]
    r['no_open_flag'] = not F[sid]
    r['episode_rows_complete'] = bool(ep) and all(e['title'] and e['air_date'] and e['format'] and e['minted_by'] for e in ep) if s['aired_episodes'] else True
    r['rows_equal_aired'] = len(ep) == (s['aired_episodes'] or 0)
    if inst and last is not None:
        r['no_frontier_tail_approx'] = not any(e['number'] > last['episode'] and e['type'] in ('canon', 'mixed') for e in ep)
        pts = [a['episode'] for a in an]; worst = 0; prev = 0
        for p in pts + [last['episode']]:
            g = sum(1 for e in ep if prev < e['number'] < p and e['type'] != 'filler'); worst = max(worst, g); prev = p
        r['no_anchor_gap_over_12_approx'] = worst <= 12
    else:
        r['no_frontier_tail_approx'] = True; r['no_anchor_gap_over_12_approx'] = True
    spans = [(c['episode_start'], c['episode_end']) for c in C[sid] if c['episode_start'] is not None]
    r['every_row_in_a_component_approx'] = all(any(st <= e['number'] <= (en if en is not None else 10**9) for st, en in spans) for e in ep)
    bs = sorted(B.get(s['manga_anilist_id'], []), key=lambda b: b['volume'])
    tc = s['total_chapters']
    r['boundaries_within_total'] = not (tc and any(b['chapter_end'] is not None and float(b['chapter_end']) > tc for b in bs))
    r['boundaries_monotonic'] = all(float(bs[i]['chapter_start']) < float(bs[i+1]['chapter_start']) for i in range(len(bs) - 1))
    r['locked'] = s['permanence'] is not None
    r['_eps'] = len(ep); r['_filler'] = sum(1 for e in ep if e['type'] == 'filler'); r['_components'] = len(C[sid])
    r['_source_type'] = s['source_type']; r['_flags'] = [f['kind'] for f in F[sid]]; r['_anchors'] = len(an)
    rows.append(r)

with open(os.path.join(D, 'per_series.jsonl'), 'w') as o:
    for r in rows: o.write(json.dumps(r) + '\n')

conds = [k for k in rows[0] if not k.startswith('_') and k not in ('series_id', 'both_finished', 'anime_finished', 'source_kind_ruled', 'source_finished_where_instrument')]
fin = [r for r in rows if r['both_finished']]
out = [{'measure': 'series_total', 'n': len(rows)}, {'measure': 'both_finished', 'n': len(fin)}]
for k in conds: out.append({'measure': k, 'of_both_finished_meeting': sum(1 for r in fin if r[k])})
out.append({'measure': 'all_countable_but_locked', 'of_both_finished_meeting': sum(1 for r in fin if all(r[k] for k in conds if k != 'locked'))})
out.append({'measure': 'all_countable', 'of_both_finished_meeting': sum(1 for r in fin if all(r[k] for k in conds))})
with open(os.path.join(D, 'counts_raw.jsonl'), 'w') as o:
    for x in out: o.write(json.dumps(x) + '\n')
for x in out: print(json.dumps(x))
