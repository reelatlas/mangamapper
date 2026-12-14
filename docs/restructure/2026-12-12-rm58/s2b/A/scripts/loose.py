import json, sys, collections
anch = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
loose = {json.loads(l)['id'] for l in open(sys.argv[2]) if l.strip()}
on = [a for a in anch if a['series_id'] in loose]
print('loose series', len(loose), 'anchors on them', len(on), 'with a continue point', sum(1 for a in on if a['continue_chapter'] is not None))
print(collections.Counter((a['continue_kind'], a['continue_source']) for a in on))
