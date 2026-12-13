# Which curated (manual) anchors would drop an afg row at ep<=31 under the curated-consistency filter (anchors.ts:385-389):
# a derived row at episode a < c.episode is kept only if a.chapter <= c.chapter.
import json, sys
rows=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{')]
cur=[r for r in rows if r['source'] in ('manual','wiki')]
low=[r for r in cur if r['chapter'] is not None and float(r['chapter'])<281]
for r in sorted(low,key=lambda r:r['episode']): print('curated below 281:', r['episode'], r['chapter'], r['start_chapter'], r['created_at'], (r['note'] or '')[:160])
# non-monotone curated: later ep with chapter lower than an earlier ep's chapter
