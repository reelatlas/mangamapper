"""hold.py <verdict.json> <context.json> <work folder>: holds each settled list's reading to the sentence it reads
(sentence_after), with the repo's own check. Prints the check's lines; exits with the check's status.
Run from /Users/sean/Projects/mangamapper."""
import json, os, shutil, subprocess, sys
verdict, context, work = sys.argv[1:4]
v = json.load(open(verdict)); c = json.load(open(context))
stored = {a['episode']: a['stored'] for a in c['asks']}
pk = os.path.join(work, 'hold', 'packets'); rd = os.path.join(work, 'hold', 'readings')
for d in (pk, rd):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
plists, rlists, skipped = [], [], []
for l in v['lists']:
    ep = l['episode']
    if ep not in stored: print(f'ep {ep}: not an ask of this context'); sys.exit(2)
    if l.get('answer') != 'settled' or not l.get('reading'):
        skipped.append(ep); continue
    r = l['reading']
    if r.get('episode') != ep: print(f'ep {ep}: reading.episode is {r.get("episode")}'); sys.exit(2)
    if r.get('sentence') != l.get('sentence_after'): print(f'ep {ep}: reading.sentence is not sentence_after, character for character'); sys.exit(2)
    p = dict(stored[ep]); p['sentence'] = l['sentence_after']
    plists.append(p); rlists.append(r)
print(f'held: {len(rlists)} lists; not settled, so not held: {skipped}')
if not rlists: sys.exit(0)
sid = v['series_id']
json.dump({'series_id': sid, 'title': c.get('title'), 'source_type': c.get('source_type'), 'lists': plists}, open(os.path.join(pk, sid + '.json'), 'w'), ensure_ascii=False)
json.dump({'series_id': sid, 'lists': rlists}, open(os.path.join(rd, sid + '.json'), 'w'), ensure_ascii=False)
p = subprocess.run(['npx', 'tsx', 'scripts/ingest/check-episode-chapter-readings.ts', '--packets', pk, '--readings', rd], capture_output=True, text=True)
print(p.stdout[-3000:]); print(p.stderr[-1500:], file=sys.stderr)
sys.exit(p.returncode)
