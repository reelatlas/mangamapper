"""validate.py <outdir>: batch 26's landing gate (P13 steps 1 and 2). <outdir> is the folder context.py wrote to.
Every verdict in out/ parses, names a series of the batch, answers each ask of its context once and in order with
the stored sentence and the question copied exactly, cites two or more sources with a URL and a quote on a settled
answer, carries no reading on an answer it could not settle, and every settled reading passes the repo's own check
against its sentence (hold.py). Prints a line a verdict and the baseline (stored sentence, then the delta).

  python3 -I scripts/ingest/research/batch26/validate.py <outdir>      (from the repo's root)"""
import glob, json, os, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
outdir = sys.argv[1]
bad = 0
rows = []
for path in sorted(glob.glob(os.path.join(here, 'out', '*.json'))):
    name = os.path.basename(path)
    problems = []
    try:
        v = json.load(open(path))
    except Exception as e:
        print(f'FAIL {name}: does not parse: {e}'); bad += 1; continue
    sid = v.get('series_id')
    ctx_path = os.path.join(outdir, 'context', f'{sid}.json')
    if name != f'{sid}.json':
        problems.append(f'series_id {sid!r} is not the file name')
    if not os.path.exists(ctx_path):
        print(f'FAIL {name}: no context for {sid!r} in {outdir}/context'); bad += 1; continue
    asks = json.load(open(ctx_path))['asks']
    lists = v.get('lists') or []
    if [l.get('episode') for l in lists] != [a['episode'] for a in asks]:
        problems.append(f'episodes {[l.get("episode") for l in lists]} are not the asks {[a["episode"] for a in asks]}')
    else:
        for l, a in zip(lists, asks):
            ep = l['episode']
            if l.get('sentence') != a['stored']['sentence']:
                problems.append(f'ep {ep}: sentence is not the stored one')
            if l.get('question') != a['question']:
                problems.append(f'ep {ep}: question is not the ask')
            ans = l.get('answer')
            if ans == 'settled':
                src = l.get('sources') or []
                if len([s for s in src if s.get('url') and s.get('quote')]) < 2:
                    problems.append(f'ep {ep}: settled on fewer than two sources with a URL and a quote (R3)')
                if len({s.get('lineage') for s in src if s.get('lineage')}) < 2 and l.get('confidence') == 'high':
                    problems.append(f'ep {ep}: confidence high on one lineage')
                if l.get('confidence') not in ('high', 'medium'):
                    problems.append(f'ep {ep}: confidence {l.get("confidence")!r}')
                if not l.get('sentence_after') or not l.get('reading'):
                    problems.append(f'ep {ep}: settled with no sentence_after or no reading')
                delta = 'same' if l.get('sentence_after') == l.get('sentence') else f'-> "{l.get("sentence_after")}"'
            elif ans == 'could_not_settle':
                if l.get('reading') or l.get('sentence_after'):
                    problems.append(f'ep {ep}: could_not_settle carries a reading or a sentence_after')
                if not l.get('for_sean'):
                    problems.append(f'ep {ep}: could_not_settle with no for_sean')
                delta = 'could not settle'
            else:
                problems.append(f'ep {ep}: answer {ans!r}'); delta = '?'
            for r in l.get('repairs') or []:
                if r.get('field') not in ('chapters_adapted', 'start_chapter', 'end_chapter') or 'old' not in r or 'new' not in r or len(r.get('sources') or []) < 2:
                    problems.append(f'ep {ep}: a repair of ep {r.get("episode")} lacks its field, old, new or two sources')
            rows.append(f'  {sid} ep {ep} — stored: "{l.get("sentence")}" {delta} [{l.get("confidence") or "-"}; repairs {len(l.get("repairs") or [])}]')
    if not problems:
        work = os.path.join(outdir, 'validate', sid)
        os.makedirs(work, exist_ok=True)
        p = subprocess.run([sys.executable, '-I', os.path.join(here, 'hold.py'), path, ctx_path, work], capture_output=True, text=True)
        if p.returncode != 0 or 'FAIL' in p.stdout:
            problems.append('the reading check: ' + ' | '.join(x for x in p.stdout.splitlines() if x.startswith('FAIL') or 'failed' in x)[:600])
    if problems:
        bad += 1
        print(f'FAIL {name}: ' + '; '.join(problems))
    else:
        print(f'ok   {name}: {len(lists)} asks')
print('\nBaseline (stored first, then the delta):')
print('\n'.join(rows))
print(f'\n{bad} failing')
sys.exit(1 if bad else 0)
