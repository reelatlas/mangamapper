"""fam-N: count what the stored data shows for the N family's rules.
Reads PAD/data/{series,episodes,anchors}.jsonl (q.mjs output; last line 'rows x of y' skipped).
Prints one line per figure, each prefixed with its check letter."""
import json, sys, collections, os

PAD = sys.argv[1]

def load(name):
    out = []
    with open(os.path.join(PAD, 'data', name)) as f:
        for line in f:
            line = line.strip()
            if not line or not line.startswith('{'):
                continue
            out.append(json.loads(line))
    return out

series = {s['id']: s for s in load('series.jsonl')}
eps = load('episodes.jsonl')
anchors = load('anchors.jsonl')
by = collections.defaultdict(list)
for e in eps:
    by[e['series_id']].append(e)

SHIFTED = ['dr-stone', 'yu-yu-hakusho-ghostfiles', 'miss-kobayashis-dragon-maid', 'fate-kaleid-liner-prisma-illya',
           'mashle-magic-and-muscles', 'prison-school', 'to-love-ru-darkness', 'ghost-in-the-shell-stand-alone-complex',
           'yu-gi-oh-2000', 'bungo-stray-dogs', 'seraph-of-the-end-vampire-reign', 'kimi-ni-todoke-from-me-to-you',
           'high-school-dxd', 'yu-gi-oh-5d-s', 'shugo-chara']
CAPS = {'psycho-pass': 41, 'monogatari-series': 100, 'high-school-dxd': 48, 'urusei-yatsura': 194,
        'yu-yu-hakusho-ghostfiles': 112, 'cardcaptor-sakura': 71, 'eyeshield-21': 145, 'project-arms': 52}
RULED_CH = {'fist-of-the-blue-sky-regenesis': 255, 'to-the-abandoned-sacred-beasts': 87, 'soul-eater-not': 42,
            'orange': 22, 'don-t-toy-with-me-miss-nagatoro': 154, 'cells-at-work-code-black': 48,
            'dragon-quest-the-adventure-of-dai': 348, 'ghost-in-the-shell-2026': 12, 'sailor-moon': 60,
            'sailor-moon-crystal': 60, 'gto-great-teacher-onizuka': 200, 're-zero-starting-life-in-another-world': 45}

# A. N1 episode floor: highest stored row vs max(aired,total)
over = []
for sid, s in series.items():
    rows = by.get(sid, [])
    if not rows:
        continue
    mx = max(r['number'] for r in rows)
    cov = max(s.get('aired_episodes') or 0, s.get('total_episodes') or 0)
    if mx > cov:
        over.append((sid, mx, s.get('aired_episodes'), s.get('total_episodes')))
print(f"A N1 series with rows={sum(1 for k in series if by.get(k))} overshoot(max row > max(aired,total))={len(over)} of_which_gt2={sum(1 for o in over if o[1]-max(o[2] or 0,o[3] or 0)>2)}")
for o in sorted(over):
    print(f"A  over {o[0]} maxrow={o[1]} aired={o[2]} total={o[3]}")

# B. N11 / N20 outcome on shift-ruled series
for sid in SHIFTED:
    s = series.get(sid)
    rows = sorted(by.get(sid, []), key=lambda r: r['number'])
    if not s:
        print(f"B {sid} not in series"); continue
    nums = [r['number'] for r in rows]
    mx = max(nums) if nums else 0
    lo = min(nums) if nums else 0
    gaps = sorted(set(range(lo, mx + 1)) - set(nums))
    dup = [(a['number'], b['number']) for a, b in zip(rows, rows[1:]) if a.get('title') and a.get('title') == b.get('title')]
    minted = collections.Counter(r.get('minted_by') for r in rows)
    print(f"B {sid} rows={len(nums)} range={lo}..{mx} gaps={gaps[:8]}{'+' if len(gaps)>8 else ''} adj_dup_titles={dup[:5]} aired={s.get('aired_episodes')} total={s.get('total_episodes')} aired_gt_maxrow={(s.get('aired_episodes') or 0) > mx} minted={dict(minted)}")

# C. N3 caps
for sid, cap in CAPS.items():
    s = series.get(sid)
    rows = by.get(sid, [])
    above = sorted(r['number'] for r in rows if r['number'] > cap)
    print(f"C {sid} cap={cap} aired={s and s.get('aired_episodes')} total={s and s.get('total_episodes')} rows_above_cap={above[:6]} counts_ok={bool(s) and (s.get('aired_episodes') or 0) <= cap and (s.get('total_episodes') or 0) <= cap}")

# D/E. N22/N23 display total and N28 chapter space
def dtotal(s):
    t, l = s.get('total_chapters'), s.get('latest_known_chapters')
    return l if (t is not None and l is not None and l < t and l >= t * 0.8) else t
d_end = d_start = d_cont = e_space = 0
d_ex = []; e_ex = []
frac = collections.Counter(); frac_ex = []
for a in anchors:
    s = series.get(a['series_id'])
    if not s:
        continue
    dt = dtotal(s)
    ch = a.get('chapter')
    if dt is not None and ch is not None and ch > dt:
        d_end += 1; d_ex.append((a['series_id'], a['episode'], ch, dt, a['source']))
    if dt is not None and a.get('start_chapter') is not None and a['start_chapter'] > dt:
        d_start += 1
    if dt is not None and a.get('continue_chapter') is not None and a['continue_chapter'] > dt + 1:
        d_cont += 1
    space = max(s.get('total_chapters') or 0, s.get('latest_known_chapters') or 0)
    if space > 0 and ch is not None and ch > space + 10:
        e_space += 1; e_ex.append((a['series_id'], a['episode'], ch, space, a['source']))
    if ch is not None and float(ch) != int(float(ch)):
        frac[a['source']] += 1; frac_ex.append((a['series_id'], a['episode'], ch, a['source']))
print(f"D N22/N23 anchors={len(anchors)} end_beyond_display_total={d_end} start_beyond={d_start} continue_beyond_plus1={d_cont}")
for x in d_ex[:10]:
    print(f"D  ex {x}")
print(f"E N28 anchors_beyond_space_plus10={e_space}")
for x in e_ex[:10]:
    print(f"E  ex {x}")
print(f"I N30 fractional_chapter_anchors_by_source={dict(frac)}")
for x in frac_ex[:8]:
    print(f"I  ex {x}")

# F. N26 chapter floor: latest_known below the non-mu anchor max
nonmu = collections.defaultdict(float)
for a in anchors:
    if a['source'] != 'mu' and a.get('chapter') is not None:
        nonmu[a['series_id']] = max(nonmu[a['series_id']], float(a['chapter']))
below = [(sid, s['latest_known_chapters'], nonmu[sid]) for sid, s in series.items()
         if s.get('latest_known_chapters') is not None and nonmu.get(sid, 0) > s['latest_known_chapters']]
print(f"F N26 series_with_latest_known={sum(1 for s in series.values() if s.get('latest_known_chapters') is not None)} latest_below_nonmu_anchor_max={len(below)}")
for x in sorted(below)[:12]:
    print(f"F  ex {x}")

# G. N35 ruled chapter spaces vs stored
for sid, ch in RULED_CH.items():
    s = series.get(sid)
    if not s:
        print(f"G {sid} not in series"); continue
    print(f"G {sid} ruled={ch} total_chapters={s.get('total_chapters')} latest_known={s.get('latest_known_chapters')} total_ok={s.get('total_chapters') == ch} latest_le_ruled={s.get('latest_known_chapters') is None or s['latest_known_chapters'] <= ch}")

# H. N24 inputs: publishing series with null total and a latest_known (the effective total comes from MU)
pub = [s for s in series.values() if s.get('total_chapters') is None and s.get('latest_known_chapters') is not None]
both = [s for s in series.values() if s.get('total_chapters') is not None and s.get('latest_known_chapters') is not None]
lt = [s for s in both if s['latest_known_chapters'] < s['total_chapters']]
band = [s for s in lt if s['latest_known_chapters'] >= 0.8 * s['total_chapters']]
print(f"H N24 total_null_latest_set={len(pub)} both_set={len(both)} latest_lt_total={len(lt)} of_which_in_band={len(band)} below_band={len(lt)-len(band)}")
for s in sorted(lt, key=lambda s: s['id'])[:12]:
    print(f"H  lt {s['id']} total={s['total_chapters']} latest={s['latest_known_chapters']} ratio={s['latest_known_chapters']/s['total_chapters']:.2f}")
