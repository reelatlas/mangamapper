"""context.py <outdir> [--series]: the contexts of batch 26, one file a series, written to <outdir>/context/.
An ask is a list the readings of RM78 step 3 sent to research (docs/restructure/2026-12-16-rm78-step3/readings/,
outcome needs_research), with its question as written there and the list's stored state from a packet made today.
With --series it prints only the series, comma-separated, for the packets command, and writes nothing.

  python3 -I scripts/ingest/research/batch26/context.py <outdir> --series
  npx tsx --env-file=.env.ingest scripts/ingest/episode-chapter-packets.ts --out <outdir>/packets --series <that list>
  python3 -I scripts/ingest/research/batch26/context.py <outdir>

Read-only on the repo; contexts go to the session's scratch folder, never the repo (they hold today's stored state).
It stops on a list whose stored sentence is no longer the sentence the reading read, naming both."""
import glob, json, os, sys

F = 'docs/restructure/2026-12-16-rm78-step3'
out = sys.argv[1]


def rulings_of(sid):
    """My standing rulings on this series, as docs/rulings.md lists them under its heading: the rule's id, the value
    ruled, the reason, who and when. Added after wave 1 (2026-12-16): a numbering question was researched and put to
    me though V6 and N22 had ruled it in August, on the publisher's own pages; a context now carries the rulings, and
    the protocol says a question a ruling answers is answered by citing it."""
    rows, on = [], False
    for line in open('docs/rulings.md', encoding='utf-8'):
        if line.startswith('### '):
            on = line.split()[1] == sid if len(line.split()) > 1 else False
            continue
        if on and line.startswith('| `'):
            c = [x.strip() for x in line.strip().strip('|').split(' | ')]
            if len(c) >= 4:
                rows.append({'rule': c[0].strip('`'), 'value': c[1][:400], 'reason': c[2][:900], 'by': c[3][:200]})
    return rows
asks_by = {}
for path in sorted(glob.glob(f'{F}/readings/*.json')):
    d = json.load(open(path))
    for l in d['lists']:
        if l['outcome'] == 'needs_research':
            asks_by.setdefault(d['series_id'], []).append(l)
if '--series' in sys.argv:
    print(','.join(sorted(asks_by)))
    sys.exit(0)
os.makedirs(f'{out}/context', exist_ok=True)
total, faults = 0, []
for sid in sorted(asks_by):
    stored, title, source = {}, None, None
    for p in sorted(glob.glob(f'{out}/packets/{sid}.json') + glob.glob(f'{out}/packets/{sid}.part-*.json')):
        d = json.load(open(p)); title, source = d.get('title'), d.get('source_type')
        for l in d['lists']:
            stored[l['episode']] = l
    asks = []
    for l in asks_by[sid]:
        s = stored.get(l['episode'])
        if s is None:
            faults.append(f'{sid} ep {l["episode"]}: no packet list today (it no longer waits, or the packets were not made for it)'); continue
        if s['sentence'] != l['sentence']:
            faults.append(f'{sid} ep {l["episode"]}: the stored sentence is now {s["sentence"]!r}; the reading read {l["sentence"]!r}'); continue
        asks.append({'episode': l['episode'], 'question': l['question'], 'reader_remark': l['remark'], 'stored': s})
    total += len(asks)
    json.dump({'series_id': sid, 'title': title, 'source_type': source, 'rulings': rulings_of(sid), 'asks': asks}, open(f'{out}/context/{sid}.json', 'w'), ensure_ascii=False, indent=1)
    print(f'{sid}: {len(asks)} asks, episodes {[a["episode"] for a in asks]}')
print(f'{total} asks on {len(asks_by)} series')
for f in faults:
    print('FAULT', f)
sys.exit(1 if faults else 0)
